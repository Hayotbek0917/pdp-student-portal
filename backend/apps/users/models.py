import uuid
from decimal import Decimal

from django.contrib.auth.base_user import AbstractBaseUser, BaseUserManager
from django.contrib.auth.models import PermissionsMixin
from django.db import models
from django.db.models import Q
from django.utils import timezone

from apps.core.models import TimeStampedModel, UUIDTimeStampedModel
from apps.core.validators import normalize_uz_phone, validate_uz_phone
from apps.users.constants import UserRole


class UserManager(BaseUserManager):
    def create_user(self, phone: str, password: str | None = None, **extra_fields):
        if not phone:
            raise ValueError("Telefon raqam kiritilishi shart.")
        normalized_phone = normalize_uz_phone(phone)
        extra_fields.setdefault("role", UserRole.STUDENT)
        user = self.model(phone=normalized_phone, **extra_fields)
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save(using=self._db)
        return user

    def create_superuser(self, phone: str, password: str, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)
        extra_fields.setdefault("role", UserRole.DIRECTOR)
        return self.create_user(phone=phone, password=password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin, UUIDTimeStampedModel):
    phone = models.CharField(
        max_length=16,
        unique=True,
        validators=[validate_uz_phone],
        db_index=True,
    )
    email = models.EmailField(blank=True, default="")
    full_name = models.CharField(max_length=150)
    role = models.CharField(
        max_length=24,
        choices=UserRole.choices,
        default=UserRole.STUDENT,
        db_index=True,
    )
    avatar = models.ImageField(upload_to="avatars/", blank=True, null=True)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)

    USERNAME_FIELD = "phone"
    REQUIRED_FIELDS = ["full_name"]

    objects = UserManager()

    class Meta:
        db_table = "users_user"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["role", "is_active"]),
        ]

    def __str__(self) -> str:
        return f"{self.full_name} ({self.phone})"

    @property
    def initials(self) -> str:
        parts = [p for p in self.full_name.strip().split() if p]
        if not parts:
            return "ST"
        if len(parts) == 1:
            return parts[0][:2].upper()
        return f"{parts[0][0]}{parts[1][0]}".upper()


class StudentProfile(TimeStampedModel):
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="student_profile",
    )
    branch = models.ForeignKey(
        "academics.Branch",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="students",
    )
    group = models.ForeignKey(
        "academics.Group",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="students",
    )
    role_title = models.CharField(max_length=100, default="Frontend · Junior")
    bio = models.TextField(blank=True, default="")
    city = models.CharField(max_length=100, blank=True, default="Toshkent")
    location = models.CharField(max_length=150, blank=True, default="Toshkent, Chilonzor")
    birth_date = models.DateField(null=True, blank=True)
    backup_email = models.EmailField(blank=True, default="")
    telegram = models.CharField(max_length=64, blank=True, default="")
    joined_date = models.DateField(default=timezone.localdate)
    skills = models.JSONField(default=list, blank=True)

    coins = models.PositiveIntegerField(default=0)
    points = models.PositiveIntegerField(default=0, db_index=True)
    level = models.PositiveSmallIntegerField(default=1)
    streak_days = models.PositiveIntegerField(default=0)
    rating_delta = models.IntegerField(default=0)
    rank_label = models.CharField(max_length=50, default="Junior")
    active_days_count = models.PositiveIntegerField(default=0)
    completed_courses_count = models.PositiveIntegerField(default=0)

    balance_uzs = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        default=Decimal("0.00"),
    )
    upcoming_exam_date = models.DateField(null=True, blank=True)
    referral_code = models.CharField(max_length=16, unique=True, blank=True)

    class Meta:
        db_table = "users_student_profile"
        indexes = [
            models.Index(fields=["-points"]),
            models.Index(fields=["branch", "-points"]),
            models.Index(fields=["group", "-points"]),
        ]
        constraints = [
            models.CheckConstraint(
                condition=Q(balance_uzs__gte=0),
                name="chk_student_balance_non_negative",
            )
        ]

    def save(self, *args, **kwargs):
        if not self.referral_code:
            for _ in range(10):
                candidate = f"PDP-{uuid.uuid4().hex[:6].upper()}"
                if not StudentProfile.objects.filter(referral_code=candidate).exists():
                    self.referral_code = candidate
                    break
            else:
                self.referral_code = f"PDP-{uuid.uuid4().hex[:10].upper()}"
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"Profile<{self.user.full_name}>"


class UserSessionQuerySet(models.QuerySet):
    def active(self):
        return self.filter(is_active=True)


class UserSession(UUIDTimeStampedModel):
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="sessions",
    )
    refresh_jti = models.CharField(max_length=64, blank=True, default="", db_index=True)
    device = models.CharField(max_length=150, default="Web Browser")
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    location = models.CharField(max_length=120, default="Toshkent, UZ")
    last_active = models.DateTimeField(default=timezone.now)
    is_active = models.BooleanField(default=True, db_index=True)
    revoked_at = models.DateTimeField(null=True, blank=True)

    objects = UserSessionQuerySet.as_manager()

    class Meta:
        db_table = "users_session"
        ordering = ["-last_active"]
        indexes = [
            models.Index(fields=["user", "is_active"]),
        ]

    def __str__(self) -> str:
        return f"{self.user.phone} — {self.device}"


class OTPVerification(UUIDTimeStampedModel):
    class Purpose(models.TextChoices):
        PASSWORD_RESET = "password_reset", "Password Reset"

    phone = models.CharField(max_length=16, validators=[validate_uz_phone], db_index=True)
    purpose = models.CharField(max_length=24, choices=Purpose.choices, default=Purpose.PASSWORD_RESET)
    code_hash = models.CharField(max_length=128)
    reset_token = models.UUIDField(null=True, blank=True, unique=True)
    attempts = models.PositiveSmallIntegerField(default=0)
    is_verified = models.BooleanField(default=False)
    is_used = models.BooleanField(default=False)
    expires_at = models.DateTimeField()
    last_sent_at = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = "users_otp_verification"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["phone", "purpose", "-created_at"]),
        ]


class Referral(TimeStampedModel):
    class Status(models.TextChoices):
        CONTACTING = "contacting", "Admin bilan bog'lanmoqda"
        JOINED = "joined", "Qo'shildi"
        CANCELLED = "cancelled", "Bekor qilindi"

    inviter = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="sent_referrals",
    )
    first_name = models.CharField(max_length=80)
    last_name = models.CharField(max_length=80)
    phone = models.CharField(max_length=16, validators=[validate_uz_phone])
    direction = models.CharField(max_length=100, blank=True, default="Frontend")
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.CONTACTING,
        db_index=True,
    )
    reward_uzs = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal("0.00"))

    class Meta:
        db_table = "users_referral"
        ordering = ["-created_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["inviter", "phone"],
                name="uniq_inviter_phone_referral",
            )
        ]

    @property
    def full_name(self) -> str:
        return f"{self.first_name} {self.last_name}".strip()


class TeacherProfile(TimeStampedModel):
    """Profile details for Main Teachers and Support Teachers."""

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="teacher_profile",
    )
    branch = models.ForeignKey(
        "academics.Branch",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="teachers",
    )
    role_title = models.CharField(max_length=120, default="Senior Mentor")
    specialization = models.CharField(max_length=150, blank=True, default="")
    city = models.CharField(max_length=100, blank=True, default="Toshkent, Chilonzor")
    bio = models.TextField(blank=True, default="")
    telegram = models.CharField(max_length=64, blank=True, default="")
    is_available_for_booking = models.BooleanField(default=True)

    class Meta:
        db_table = "users_teacher_profile"

    def __str__(self) -> str:
        return f"TeacherProfile<{self.user.full_name}>"


class ParentContact(TimeStampedModel):
    """Parent / guardian contact used by teachers for attendance & behavior notifications."""

    class Relation(models.TextChoices):
        FATHER = "father", "Otasi"
        MOTHER = "mother", "Onasi"
        GUARDIAN = "guardian", "Vasiy"

    student = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="parent_contacts",
    )
    relation = models.CharField(max_length=16, choices=Relation.choices, default=Relation.FATHER)
    full_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=16, validators=[validate_uz_phone])
    is_primary = models.BooleanField(default=False)

    class Meta:
        db_table = "users_parent_contact"
        ordering = ["-is_primary", "relation", "id"]
        constraints = [
            models.UniqueConstraint(
                fields=["student", "relation", "phone"],
                name="uniq_student_parent_contact",
            )
        ]

    def __str__(self) -> str:
        return f"{self.full_name} ({self.get_relation_display()}) — {self.student.full_name}"
