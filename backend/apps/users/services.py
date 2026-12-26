import hashlib
import secrets
import uuid
from datetime import timedelta

from django.conf import settings
from django.contrib.auth import authenticate
from django.contrib.auth.models import update_last_login
from django.contrib.auth.password_validation import validate_password
from django.core.cache import cache
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import IntegrityError, transaction
from django.utils import timezone
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken, OutstandingToken
from rest_framework_simplejwt.tokens import RefreshToken

from apps.core.exceptions import (
    ConflictError,
    DomainError,
    OTPRateLimitError,
    OTPVerificationError,
)
from apps.core.sms import send_sms
from apps.core.validators import format_uz_phone, normalize_uz_phone
from apps.users.models import (
    OTPVerification,
    Referral,
    StudentProfile,
    TeacherProfile,
    User,
    UserSession,
)


def _hash_otp(phone: str, code: str) -> str:
    raw = f"{phone}:{code}:{settings.SECRET_KEY}".encode()
    return hashlib.sha256(raw).hexdigest()


def _parse_device_name(user_agent: str) -> str:
    ua = (user_agent or "").lower()
    browser = next(
        (label for token, label in (("edg", "Edge"), ("chrome", "Chrome"), ("safari", "Safari"), ("firefox", "Firefox")) if token in ua),
        "Browser",
    )
    os_name = next(
        (
            label
            for token, label in (
                ("iphone", "iPhone"),
                ("ios", "iPhone"),
                ("android", "Android"),
                ("mac", "macOS"),
                ("windows", "Windows"),
                ("linux", "Linux"),
            )
            if token in ua
        ),
        "Desktop",
    )
    return f"{browser} · {os_name}"


def mask_uz_phone(phone: str) -> str:
    parts = format_uz_phone(phone).split(" ")
    if len(parts) == 5:
        return f"{parts[0]} {parts[1]} ••• •• {parts[4]}"
    return phone


@transaction.atomic
def login_with_phone(
    *,
    phone: str,
    password: str,
    user_agent: str = "",
    ip_address: str | None = None,
) -> dict:
    normalized = normalize_uz_phone(phone)
    user = authenticate(phone=normalized, password=password)
    if user is None:
        raise DomainError(
            "Telefon raqam yoki parol noto'g'ri.",
            code="invalid_credentials",
            status_code=401,
        )
    if not user.is_active:
        raise DomainError(
            "Hisob faol emas. Administratorga murojaat qiling.",
            code="account_disabled",
            status_code=403,
        )

    session = UserSession.objects.create(
        user=user,
        device=_parse_device_name(user_agent),
        ip_address=ip_address,
        location="Toshkent, UZ",
        last_active=timezone.now(),
        is_active=True,
    )

    update_last_login(None, user)

    refresh = RefreshToken.for_user(user)
    refresh["session_id"] = str(session.id)
    refresh["role"] = user.role
    session.refresh_jti = str(refresh["jti"])
    session.save(update_fields=["refresh_jti"])

    return {
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "session_id": str(session.id),
        "user": user,
    }


def _blacklist_jtis(*, user: User, jtis: list[str] | None = None) -> None:
    qs = OutstandingToken.objects.filter(user=user)
    if jtis is not None:
        clean_jtis = [jti for jti in jtis if jti]
        if not clean_jtis:
            return
        qs = qs.filter(jti__in=clean_jtis)
    for outstanding in qs:
        BlacklistedToken.objects.get_or_create(token=outstanding)


@transaction.atomic
def refresh_session_token(*, raw_refresh: str) -> dict:
    try:
        token = RefreshToken(raw_refresh)
    except TokenError as exc:
        raise DomainError(
            "Yangilash tokeni yaroqsiz yoki muddati tugagan.",
            code="invalid_token",
            status_code=401,
        ) from exc

    user_id = token.get("user_id")
    if not User.objects.filter(pk=user_id, is_active=True).exists():
        raise DomainError(
            "Hisob faol emas.",
            code="account_disabled",
            status_code=401,
        )

    session = None
    session_id = token.get("session_id")
    if session_id:
        try:
            parsed_session_id = uuid.UUID(str(session_id))
        except (ValueError, TypeError) as exc:
            raise DomainError(
                "Sessiya identifikatori noto'g'ri.",
                code="invalid_session",
                status_code=401,
            ) from exc

        session = (
            UserSession.objects.select_for_update()
            .filter(id=parsed_session_id, user_id=user_id, is_active=True)
            .first()
        )
        if session is None:
            raise DomainError(
                "Sessiya yakunlangan. Qaytadan tizimga kiring.",
                code="session_revoked",
                status_code=401,
            )

    serializer = TokenRefreshSerializer(data={"refresh": raw_refresh})
    serializer.is_valid(raise_exception=True)
    data = dict(serializer.validated_data)

    if session is not None:
        if "refresh" in data:
            new_refresh = RefreshToken(data["refresh"])
            session.refresh_jti = str(new_refresh["jti"])
        session.last_active = timezone.now()
        session.save(update_fields=["refresh_jti", "last_active"])

    return data


@transaction.atomic
def logout_session(*, user: User, refresh_token: str | None = None, session_id: str | None = None) -> None:
    target_session_ids: set[uuid.UUID] = set()

    if session_id:
        try:
            target_session_ids.add(uuid.UUID(str(session_id)))
        except (ValueError, TypeError):
            pass

    if refresh_token:
        try:
            token = RefreshToken(refresh_token)
            token_user_id = token.get("user_id")
            if str(token_user_id) != str(user.id):
                raise DomainError(
                    "Refresh token joriy foydalanuvchiga tegishli emas.",
                    code="invalid_token_owner",
                    status_code=403,
                )
            token_session_id = token.get("session_id")
            if token_session_id:
                try:
                    target_session_ids.add(uuid.UUID(str(token_session_id)))
                except (ValueError, TypeError):
                    pass
            token.blacklist()
        except TokenError:
            pass

    if not target_session_ids:
        return

    qs = UserSession.objects.active().filter(user=user, id__in=target_session_ids)
    jtis = list(qs.exclude(refresh_jti="").values_list("refresh_jti", flat=True))
    qs.update(is_active=False, revoked_at=timezone.now())
    _blacklist_jtis(user=user, jtis=jtis)


@transaction.atomic
def revoke_user_session(*, user: User, session_id: str, current_session_id: str | None = None) -> None:
    session = UserSession.objects.select_for_update().active().filter(id=session_id, user=user).first()
    if not session:
        raise DomainError("Sessiya topilmadi.", code="session_not_found", status_code=404)
    if current_session_id and str(session.id) == str(current_session_id):
        raise DomainError(
            "Joriy sessiyani bu yerdan yakunlab bo'lmaydi. Chiqish tugmasidan foydalaning.",
            code="cannot_revoke_current_session",
        )
    session.is_active = False
    session.revoked_at = timezone.now()
    session.save(update_fields=["is_active", "revoked_at"])

    if session.refresh_jti:
        _blacklist_jtis(user=user, jtis=[session.refresh_jti])


@transaction.atomic
def revoke_all_sessions(*, user: User, exclude_session_id: str | None = None) -> int:
    qs = UserSession.objects.select_for_update().active().filter(user=user)
    if exclude_session_id:
        try:
            parsed_exclude = uuid.UUID(str(exclude_session_id))
        except (ValueError, TypeError) as exc:
            raise DomainError("Sessiya identifikatori noto'g'ri.", code="invalid_session") from exc
        qs = qs.exclude(id=parsed_exclude)
    jtis = list(qs.exclude(refresh_jti="").values_list("refresh_jti", flat=True))
    count = qs.update(is_active=False, revoked_at=timezone.now())
    if exclude_session_id:
        _blacklist_jtis(user=user, jtis=jtis)
    else:
        _blacklist_jtis(user=user, jtis=None)
    return count


def request_password_reset_otp(*, phone: str) -> dict:
    normalized = normalize_uz_phone(phone)
    cooldown = settings.OTP_RESEND_COOLDOWN_SECONDS
    lock_key = f"otp_request_lock:{normalized}"
    if not cache.add(lock_key, "1", timeout=5):
        raise OTPRateLimitError(
            "So'rov qayta ishlanmoqda. Birozdan so'ng urinib ko'ring.",
            details={"resend_after": 5},
        )

    try:
        with transaction.atomic():
            now = timezone.now()
            latest = (
                OTPVerification.objects.select_for_update()
                .filter(phone=normalized, purpose=OTPVerification.Purpose.PASSWORD_RESET)
                .order_by("-created_at")
                .first()
            )
            if latest and (now - latest.last_sent_at).total_seconds() < cooldown:
                wait_seconds = int(cooldown - (now - latest.last_sent_at).total_seconds()) + 1
                raise OTPRateLimitError(
                    f"Kod qayta yuborish uchun {wait_seconds} soniya kuting.",
                    details={"resend_after": wait_seconds},
                )

            code = "".join(str(secrets.randbelow(10)) for _ in range(settings.OTP_CODE_LENGTH))
            OTPVerification.objects.create(
                phone=normalized,
                purpose=OTPVerification.Purpose.PASSWORD_RESET,
                code_hash=_hash_otp(normalized, code),
                expires_at=now + timedelta(seconds=settings.OTP_TTL_SECONDS),
                last_sent_at=now,
            )

            transaction.on_commit(
                lambda: send_sms(normalized, f"PDP Student Portal tasdiqlash kodi: {code}")
            )
    finally:
        cache.delete(lock_key)

    return {
        "phone": normalized,
        "masked_phone": mask_uz_phone(normalized),
        "resend_after": cooldown,
        "expires_in": settings.OTP_TTL_SECONDS,
    }


def verify_password_reset_otp(*, phone: str, code: str) -> dict:
    """Verify OTP while ensuring failed attempt increments commit instead of rolling back."""
    normalized = normalize_uz_phone(phone)
    now = timezone.now()
    error_message: str | None = None
    error_details: dict | None = None
    reset_token_str: str | None = None

    with transaction.atomic():
        otp = (
            OTPVerification.objects.select_for_update()
            .filter(
                phone=normalized,
                purpose=OTPVerification.Purpose.PASSWORD_RESET,
                is_used=False,
            )
            .order_by("-created_at")
            .first()
        )
        if not otp or otp.expires_at < now:
            error_message = "Tasdiqlash kodi muddati tugagan yoki topilmadi."
        elif otp.attempts >= settings.OTP_MAX_ATTEMPTS:
            error_message = "Urinishlar soni tugadi. Yangi kod so'rang."
        elif not secrets.compare_digest(otp.code_hash, _hash_otp(normalized, code.strip())):
            otp.attempts += 1
            otp.save(update_fields=["attempts"])
            remaining = max(0, settings.OTP_MAX_ATTEMPTS - otp.attempts)
            error_message = "Tasdiqlash kodi noto'g'ri."
            error_details = {"attempts_remaining": remaining}
        else:
            reset_token = uuid.uuid4()
            otp.is_verified = True
            otp.reset_token = reset_token
            otp.save(update_fields=["is_verified", "reset_token"])
            reset_token_str = str(reset_token)

    if error_message is not None:
        raise OTPVerificationError(error_message, details=error_details)

    return {"reset_token": reset_token_str}


def _validate_user_password(new_password: str, user: User) -> None:
    try:
        validate_password(new_password, user=user)
    except DjangoValidationError as exc:
        raise DomainError(" ".join(exc.messages), code="weak_password") from exc


@transaction.atomic
def reset_password_with_token(*, phone: str, reset_token: uuid.UUID, new_password: str) -> None:
    normalized = normalize_uz_phone(phone)
    now = timezone.now()
    otp = (
        OTPVerification.objects.select_for_update()
        .filter(
            phone=normalized,
            reset_token=reset_token,
            is_verified=True,
            is_used=False,
        )
        .first()
    )
    if not otp or otp.expires_at + timedelta(minutes=10) < now:
        raise OTPVerificationError("Parolni tiklash tokeni yaroqsiz yoki muddati tugagan.")

    user = User.objects.select_for_update().filter(phone=normalized, is_active=True).first()
    if not user:
        raise DomainError("Foydalanuvchi topilmadi.", code="user_not_found", status_code=404)

    _validate_user_password(new_password, user)
    user.set_password(new_password)
    user.save(update_fields=["password"])
    otp.is_used = True
    otp.save(update_fields=["is_used"])

    # Invalidate existing sessions once credentials change.
    revoke_all_sessions(user=user)


@transaction.atomic
def change_password(
    *,
    user: User,
    current_password: str,
    new_password: str,
    current_session_id: str | None = None,
) -> None:
    if not user.check_password(current_password):
        raise DomainError("Joriy parol noto'g'ri.", code="invalid_current_password")
    _validate_user_password(new_password, user)
    user.set_password(new_password)
    user.save(update_fields=["password"])
    revoke_all_sessions(user=user, exclude_session_id=current_session_id)


def _apply_user_identity_updates(locked_user: User, data: dict) -> list[str]:
    update_fields: list[str] = []
    if "full_name" in data:
        locked_user.full_name = data["full_name"].strip()
        update_fields.append("full_name")
    if "email" in data:
        locked_user.email = data["email"].strip()
        update_fields.append("email")
    if "phone" in data:
        normalized = normalize_uz_phone(data["phone"])
        if normalized != locked_user.phone:
            current_password = data.get("current_password") or ""
            if not current_password or not locked_user.check_password(current_password):
                raise DomainError(
                    "Telefon raqamni o'zgartirish uchun joriy parolni kiritish shart.",
                    code="password_required_for_phone_change",
                    status_code=400,
                )
            if User.objects.filter(phone=normalized).exclude(pk=locked_user.pk).exists():
                raise ConflictError("Bu telefon raqam allaqachon band.")
            locked_user.phone = normalized
            update_fields.append("phone")
    return update_fields


@transaction.atomic
def update_personal_settings(*, user: User, data: dict) -> StudentProfile:
    locked_user = User.objects.select_for_update().get(pk=user.pk)
    profile, _ = StudentProfile.objects.select_for_update().get_or_create(user=locked_user)
    user_fields = _apply_user_identity_updates(locked_user, data)
    if user_fields:
        try:
            locked_user.save(update_fields=[*user_fields, "updated_at"])
        except IntegrityError as exc:
            raise ConflictError("Bu telefon raqam allaqachon band.") from exc

    profile_fields: list[str] = []
    for field in ("birth_date", "city", "location", "backup_email", "telegram", "bio", "skills"):
        if field in data:
            val = data[field]
            if field == "telegram" and val and not str(val).startswith("@"):
                val = f"@{val}"
            setattr(profile, field, val)
            profile_fields.append(field)
    if profile_fields:
        profile.save(update_fields=[*profile_fields, "updated_at"])
    return profile


@transaction.atomic
def update_teacher_profile(*, user: User, data: dict) -> TeacherProfile:
    locked_user = User.objects.select_for_update().get(pk=user.pk)
    profile, _ = TeacherProfile.objects.select_for_update().get_or_create(user=locked_user)
    user_fields = _apply_user_identity_updates(locked_user, data)
    if user_fields:
        try:
            locked_user.save(update_fields=[*user_fields, "updated_at"])
        except IntegrityError as exc:
            raise ConflictError("Bu telefon raqam allaqachon band.") from exc

    profile_fields: list[str] = []
    for field in ("role_title", "specialization", "city", "bio", "telegram", "is_available_for_booking"):
        if field in data:
            val = data[field]
            if field == "telegram" and val and not str(val).startswith("@"):
                val = f"@{val}"
            setattr(profile, field, val)
            profile_fields.append(field)
    if profile_fields:
        profile.save(update_fields=[*profile_fields, "updated_at"])
    return profile


@transaction.atomic
def update_avatar(*, user: User, avatar_file) -> User:
    old_name = user.avatar.name if user.avatar else None
    old_storage = user.avatar.storage if user.avatar else None
    user.avatar = avatar_file
    user.save(update_fields=["avatar"])
    if old_name and old_storage and old_name != user.avatar.name:
        transaction.on_commit(lambda: old_storage.delete(old_name))
    return user


@transaction.atomic
def delete_avatar(*, user: User) -> User:
    old_name = user.avatar.name if user.avatar else None
    old_storage = user.avatar.storage if user.avatar else None
    if old_name:
        user.avatar = None
        user.save(update_fields=["avatar"])
        if old_storage:
            transaction.on_commit(lambda: old_storage.delete(old_name))
    return user


@transaction.atomic
def create_referral(*, inviter: User, first_name: str, last_name: str, phone: str, direction: str) -> Referral:
    normalized = normalize_uz_phone(phone)
    if normalized == inviter.phone:
        raise DomainError("O'zingizni taklif qila olmaysiz.", code="self_referral")

    try:
        return Referral.objects.create(
            inviter=inviter,
            first_name=first_name.strip(),
            last_name=last_name.strip(),
            phone=normalized,
            direction=direction.strip() or "Frontend",
        )
    except IntegrityError as exc:
        raise ConflictError("Bu telefon raqamga taklif allaqachon yuborilgan.") from exc
