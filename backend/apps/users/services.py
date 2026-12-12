import hashlib
import secrets
import uuid
from datetime import timedelta

from django.conf import settings
from django.contrib.auth import authenticate
from django.db import IntegrityError, transaction
from django.utils import timezone
from rest_framework_simplejwt.token_blacklist.models import OutstandingToken
from rest_framework_simplejwt.tokens import RefreshToken

from apps.core.exceptions import (
    ConflictError,
    DomainError,
    OTPRateLimitError,
    OTPVerificationError,
)
from apps.core.sms import send_sms
from apps.core.validators import format_uz_phone, normalize_uz_phone
from apps.users.models import OTPVerification, Referral, StudentProfile, User, UserSession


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


@transaction.atomic
def logout_session(*, user: User, refresh_token: str | None = None, session_id: str | None = None) -> None:
    if refresh_token:
        try:
            token = RefreshToken(refresh_token)
            token_session_id = token.get("session_id")
            if token_session_id and not session_id:
                session_id = str(token_session_id)
            token.blacklist()
        except Exception:
            pass

    qs = UserSession.objects.active().filter(user=user)
    if session_id:
        qs = qs.filter(id=session_id)
    qs.update(is_active=False, revoked_at=timezone.now())


@transaction.atomic
def revoke_user_session(*, user: User, session_id: str, current_session_id: str | None = None) -> None:
    session = UserSession.objects.active().filter(id=session_id, user=user).first()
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
        OutstandingToken.objects.filter(user=user, jti=session.refresh_jti).delete()


@transaction.atomic
def revoke_all_sessions(*, user: User, exclude_session_id: str | None = None) -> int:
    qs = UserSession.objects.active().filter(user=user)
    if exclude_session_id:
        qs = qs.exclude(id=exclude_session_id)
    count = qs.update(is_active=False, revoked_at=timezone.now())
    if not exclude_session_id:
        for token in OutstandingToken.objects.filter(user=user):
            try:
                RefreshToken(token.token).blacklist()
            except Exception:
                pass
    return count


@transaction.atomic
def request_password_reset_otp(*, phone: str) -> dict:
    normalized = normalize_uz_phone(phone)
    cooldown = settings.OTP_RESEND_COOLDOWN_SECONDS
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

    return {
        "phone": normalized,
        "masked_phone": mask_uz_phone(normalized),
        "resend_after": cooldown,
        "expires_in": settings.OTP_TTL_SECONDS,
    }


@transaction.atomic
def verify_password_reset_otp(*, phone: str, code: str) -> dict:
    normalized = normalize_uz_phone(phone)
    now = timezone.now()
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
        raise OTPVerificationError("Tasdiqlash kodi muddati tugagan yoki topilmadi.")

    if otp.attempts >= settings.OTP_MAX_ATTEMPTS:
        raise OTPVerificationError("Urinishlar soni tugadi. Yangi kod so'rang.")

    if not secrets.compare_digest(otp.code_hash, _hash_otp(normalized, code.strip())):
        otp.attempts += 1
        otp.save(update_fields=["attempts"])
        remaining = max(0, settings.OTP_MAX_ATTEMPTS - otp.attempts)
        raise OTPVerificationError(
            "Tasdiqlash kodi noto'g'ri.",
            details={"attempts_remaining": remaining},
        )

    reset_token = uuid.uuid4()
    otp.is_verified = True
    otp.reset_token = reset_token
    otp.save(update_fields=["is_verified", "reset_token"])
    return {"reset_token": str(reset_token)}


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

    user = User.objects.filter(phone=normalized, is_active=True).first()
    if not user:
        raise DomainError("Foydalanuvchi topilmadi.", code="user_not_found", status_code=404)

    user.set_password(new_password)
    user.save(update_fields=["password"])
    otp.is_used = True
    otp.save(update_fields=["is_used"])

    # Invalidate existing sessions once credentials change.
    revoke_all_sessions(user=user)


@transaction.atomic
def change_password(*, user: User, current_password: str, new_password: str) -> None:
    if not user.check_password(current_password):
        raise DomainError("Joriy parol noto'g'ri.", code="invalid_current_password")
    user.set_password(new_password)
    user.save(update_fields=["password"])


@transaction.atomic
def update_personal_settings(*, user: User, data: dict) -> StudentProfile:
    profile, _ = StudentProfile.objects.select_for_update().get_or_create(user=user)
    if "full_name" in data:
        user.full_name = data["full_name"]
    if "phone" in data:
        normalized = normalize_uz_phone(data["phone"])
        if User.objects.filter(phone=normalized).exclude(pk=user.pk).exists():
            raise ConflictError("Bu telefon raqam allaqachon band.")
        user.phone = normalized
    user.save()

    for field in ("birth_date", "city", "location", "backup_email", "telegram", "bio", "skills"):
        if field in data:
            setattr(profile, field, data[field])
    if "telegram" in data and profile.telegram and not profile.telegram.startswith("@"):
        profile.telegram = f"@{profile.telegram}"
    profile.save()
    return profile


@transaction.atomic
def update_avatar(*, user: User, avatar_file) -> User:
    if user.avatar:
        user.avatar.delete(save=False)
    user.avatar = avatar_file
    user.save(update_fields=["avatar"])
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
