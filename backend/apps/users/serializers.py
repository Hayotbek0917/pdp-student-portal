"""Serializers for Auth, Sessions, Profile, Settings, and Referrals."""

from django.conf import settings
from django.core.validators import FileExtensionValidator
from django.utils import timezone
from rest_framework import serializers

from apps.core.validators import (
    MAX_AVATAR_BYTES,
    format_uz_phone,
    normalize_uz_phone,
    validate_file_size,
)
from apps.users.models import Referral, StudentProfile, TeacherProfile, User, UserSession


class UserSummarySerializer(serializers.ModelSerializer):
    avatar_url = serializers.SerializerMethodField()
    initials = serializers.ReadOnlyField()
    formatted_phone = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "phone", "formatted_phone", "email", "full_name", "role", "avatar_url", "initials"]

    def get_avatar_url(self, obj: User) -> str | None:
        if not obj.avatar:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.avatar.url) if request else obj.avatar.url

    def get_formatted_phone(self, obj: User) -> str:
        return format_uz_phone(obj.phone)


class LoginSerializer(serializers.Serializer):
    phone = serializers.CharField(help_text="O'zbekiston telefon raqami (`+998901234567` yoki `901234567`).")
    password = serializers.CharField(min_length=8, write_only=True)

    def validate_phone(self, value: str) -> str:
        return normalize_uz_phone(value)


class LoginResponseSerializer(serializers.Serializer):
    access = serializers.CharField()
    refresh = serializers.CharField()
    session_id = serializers.UUIDField()
    user = UserSummarySerializer()


class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField(required=False, allow_blank=True)


class ForgotPasswordSerializer(serializers.Serializer):
    phone = serializers.CharField(help_text="Parolni tiklash uchun telefon raqam (`+998XXXXXXXXX`).")

    def validate_phone(self, value: str) -> str:
        return normalize_uz_phone(value)


class ForgotPasswordResponseSerializer(serializers.Serializer):
    phone = serializers.CharField()
    masked_phone = serializers.CharField()
    resend_after = serializers.IntegerField()
    expires_in = serializers.IntegerField()


class VerifyOTPSerializer(serializers.Serializer):
    phone = serializers.CharField()
    code = serializers.CharField(help_text="SMS tasdiqlash kodi.")

    def validate_phone(self, value: str) -> str:
        return normalize_uz_phone(value)

    def validate_code(self, value: str) -> str:
        expected_len = settings.OTP_CODE_LENGTH
        clean = (value or "").strip()
        if not clean.isdigit() or len(clean) != expected_len:
            raise serializers.ValidationError(f"Kod {expected_len} xonali raqamdan iborat bo'lishi kerak.")
        return clean


class VerifyOTPResponseSerializer(serializers.Serializer):
    reset_token = serializers.UUIDField()


class ResetPasswordSerializer(serializers.Serializer):
    phone = serializers.CharField()
    reset_token = serializers.UUIDField()
    new_password = serializers.CharField(min_length=8, write_only=True)
    confirm_password = serializers.CharField(min_length=8, write_only=True)

    def validate_phone(self, value: str) -> str:
        return normalize_uz_phone(value)

    def validate(self, attrs):
        if attrs["new_password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({"confirm_password": "Parollar mos kelmadi."})
        return attrs


class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(min_length=8, write_only=True)
    confirm_password = serializers.CharField(min_length=8, write_only=True)

    def validate(self, attrs):
        if attrs["new_password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({"confirm_password": "Yangi parollar mos kelmadi."})
        return attrs


class RefreshTokenInputSerializer(serializers.Serializer):
    refresh = serializers.CharField()


class UserSessionSerializer(serializers.ModelSerializer):
    is_current = serializers.SerializerMethodField()

    class Meta:
        model = UserSession
        fields = ["id", "device", "location", "ip_address", "last_active", "is_current"]

    def get_is_current(self, obj: UserSession) -> bool:
        current_id = self.context.get("current_session_id")
        return bool(current_id and str(obj.id) == str(current_id))


class StudentProfileSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source="user.full_name")
    phone = serializers.SerializerMethodField()
    email = serializers.EmailField(source="user.email")
    avatar_url = serializers.SerializerMethodField()
    branch_name = serializers.CharField(source="branch.name", default=None)
    group_name = serializers.CharField(source="group.name", default=None)
    stats = serializers.SerializerMethodField()
    teachers = serializers.SerializerMethodField()

    class Meta:
        model = StudentProfile
        fields = [
            "name",
            "role_title",
            "email",
            "phone",
            "avatar_url",
            "location",
            "city",
            "birth_date",
            "backup_email",
            "telegram",
            "joined_date",
            "bio",
            "skills",
            "branch_name",
            "group_name",
            "coins",
            "points",
            "level",
            "streak_days",
            "balance_uzs",
            "upcoming_exam_date",
            "referral_code",
            "stats",
            "teachers",
        ]

    def get_phone(self, obj: StudentProfile) -> str:
        return format_uz_phone(obj.user.phone)

    def get_avatar_url(self, obj: StudentProfile) -> str | None:
        if not obj.user.avatar:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.user.avatar.url) if request else obj.user.avatar.url

    def get_stats(self, obj: StudentProfile) -> dict:
        from apps.gamification.selectors import get_student_rank

        rank = get_student_rank(obj)
        certs = obj.user.certificates.filter(progress=100).count()
        return {
            "rank": rank,
            "points": obj.points,
            "courses": obj.completed_courses_count,
            "certificates": certs,
        }

    def get_teachers(self, obj: StudentProfile) -> list[dict]:
        teachers = []
        if obj.group:
            if obj.group.main_teacher:
                teachers.append(
                    {
                        "id": str(obj.group.main_teacher.id),
                        "full_name": obj.group.main_teacher.full_name,
                        "role": "Main Teacher",
                    }
                )
            if obj.group.support_teacher:
                teachers.append(
                    {
                        "id": str(obj.group.support_teacher.id),
                        "full_name": obj.group.support_teacher.full_name,
                        "role": "Support Teacher",
                    }
                )
        return teachers


class PersonalSettingsSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150, required=False)
    birth_date = serializers.DateField(required=False, allow_null=True)
    city = serializers.CharField(max_length=100, required=False, allow_blank=True)
    location = serializers.CharField(max_length=150, required=False, allow_blank=True)
    phone = serializers.CharField(required=False)
    current_password = serializers.CharField(required=False, write_only=True, allow_blank=True)
    email = serializers.EmailField(required=False, allow_blank=True)
    backup_email = serializers.EmailField(required=False, allow_blank=True)
    telegram = serializers.CharField(max_length=64, required=False, allow_blank=True)
    bio = serializers.CharField(required=False, allow_blank=True)
    skills = serializers.ListField(child=serializers.CharField(max_length=40), required=False)


class TeacherProfileSerializer(serializers.ModelSerializer):
    id = serializers.UUIDField(source="user.id", read_only=True)
    full_name = serializers.CharField(source="user.full_name", read_only=True)
    phone = serializers.SerializerMethodField()
    email = serializers.EmailField(source="user.email", read_only=True)
    role = serializers.CharField(source="user.role", read_only=True)
    avatar_url = serializers.SerializerMethodField()
    initials = serializers.CharField(source="user.initials", read_only=True)
    branch_name = serializers.CharField(source="branch.name", default=None, read_only=True)

    class Meta:
        model = TeacherProfile
        fields = [
            "id",
            "full_name",
            "phone",
            "email",
            "role",
            "avatar_url",
            "initials",
            "branch_name",
            "role_title",
            "specialization",
            "city",
            "bio",
            "telegram",
            "is_available_for_booking",
        ]

    def get_phone(self, obj: TeacherProfile) -> str:
        return format_uz_phone(obj.user.phone)

    def get_avatar_url(self, obj: TeacherProfile) -> str | None:
        if not obj.user.avatar:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.user.avatar.url) if request else obj.user.avatar.url


class TeacherProfileUpdateSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150, required=False)
    role_title = serializers.CharField(max_length=120, required=False, allow_blank=True)
    specialization = serializers.CharField(max_length=150, required=False, allow_blank=True)
    city = serializers.CharField(max_length=100, required=False, allow_blank=True)
    phone = serializers.CharField(required=False)
    current_password = serializers.CharField(required=False, write_only=True, allow_blank=True)
    email = serializers.EmailField(required=False, allow_blank=True)
    telegram = serializers.CharField(max_length=64, required=False, allow_blank=True)
    bio = serializers.CharField(required=False, allow_blank=True)
    is_available_for_booking = serializers.BooleanField(required=False)


class AvatarUploadSerializer(serializers.Serializer):
    avatar = serializers.ImageField(
        validators=[
            FileExtensionValidator(allowed_extensions=["jpg", "jpeg", "png", "webp"]),
            validate_file_size(MAX_AVATAR_BYTES),
        ]
    )


class ReferralTierSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    count = serializers.IntegerField()
    reward_amount = serializers.IntegerField()
    reward = serializers.CharField()
    is_completed = serializers.BooleanField()


class ReferralSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source="full_name", read_only=True)
    role = serializers.CharField(source="direction", read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    reward = serializers.SerializerMethodField()
    date = serializers.SerializerMethodField()
    status_color = serializers.SerializerMethodField()

    class Meta:
        model = Referral
        fields = ["id", "name", "role", "phone", "status", "status_display", "reward", "date", "status_color"]

    def get_reward(self, obj: Referral) -> str:
        if obj.status == Referral.Status.JOINED and obj.reward_uzs > 0:
            formatted = f"{int(obj.reward_uzs):,}".replace(",", " ")
            return f"+ {formatted} so'm"
        return "Kutilmoqda"

    def get_date(self, obj: Referral) -> str:
        return timezone.localtime(obj.created_at).strftime("%d-%b, %Y")

    def get_status_color(self, obj: Referral) -> str:
        return "green" if obj.status == Referral.Status.JOINED else "amber"


class CreateReferralSerializer(serializers.Serializer):
    first_name = serializers.CharField(max_length=80)
    last_name = serializers.CharField(max_length=80)
    phone = serializers.CharField()
    direction = serializers.CharField(max_length=100, required=False, default="Frontend")

    def validate_phone(self, value: str) -> str:
        return normalize_uz_phone(value)


class ReferralOverviewSerializer(serializers.Serializer):
    total_reward_uzs = serializers.IntegerField()
    joined_count = serializers.IntegerField()
    referral_code = serializers.CharField()
    tiers = ReferralTierSerializer(many=True)
    invited_friends = ReferralSerializer(many=True)
