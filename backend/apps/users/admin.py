from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from apps.users.models import (
    OTPVerification,
    ParentContact,
    Referral,
    StudentProfile,
    TeacherProfile,
    User,
    UserSession,
)


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ("phone", "full_name", "role", "is_active", "is_staff")
    list_filter = ("role", "is_active", "is_staff")
    search_fields = ("phone", "full_name", "email")
    ordering = ("-created_at",)
    fieldsets = (
        (None, {"fields": ("phone", "password")}),
        ("Personal", {"fields": ("full_name", "email", "avatar", "role")}),
        ("Permissions", {"fields": ("is_active", "is_staff", "is_superuser", "groups", "user_permissions")}),
    )
    add_fieldsets = (
        (None, {"classes": ("wide",), "fields": ("phone", "full_name", "role", "password1", "password2")}),
    )


@admin.register(StudentProfile)
class StudentProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "branch", "group", "coins", "points", "balance_uzs")
    list_filter = ("branch", "group", "level")
    search_fields = ("user__full_name", "user__phone", "referral_code")
    raw_id_fields = ("user",)


@admin.register(UserSession)
class UserSessionAdmin(admin.ModelAdmin):
    list_display = ("user", "device", "ip_address", "is_active", "last_active")
    list_filter = ("is_active",)
    search_fields = ("user__phone", "user__full_name", "device")
    readonly_fields = ("refresh_jti", "revoked_at")


@admin.register(OTPVerification)
class OTPVerificationAdmin(admin.ModelAdmin):
    list_display = ("phone", "purpose", "is_verified", "is_used", "attempts", "expires_at")
    list_filter = ("purpose", "is_verified", "is_used")
    search_fields = ("phone",)
    readonly_fields = ("code_hash", "reset_token")


@admin.register(Referral)
class ReferralAdmin(admin.ModelAdmin):
    list_display = ("inviter", "first_name", "last_name", "phone", "status", "reward_uzs")
    list_filter = ("status", "direction")
    search_fields = ("inviter__phone", "first_name", "last_name", "phone")


@admin.register(TeacherProfile)
class TeacherProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "branch", "role_title", "specialization", "is_available_for_booking")
    list_filter = ("branch", "is_available_for_booking")
    search_fields = ("user__full_name", "user__phone", "specialization")
    raw_id_fields = ("user",)


@admin.register(ParentContact)
class ParentContactAdmin(admin.ModelAdmin):
    list_display = ("student", "relation", "full_name", "phone", "is_primary")
    list_filter = ("relation", "is_primary")
    search_fields = ("student__full_name", "full_name", "phone")
    raw_id_fields = ("student",)
