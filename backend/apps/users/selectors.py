from django.db.models import Sum

from apps.core.exceptions import DomainError
from apps.users.constants import UserRole
from apps.users.models import Referral, StudentProfile, User, UserSession

REFERRAL_TIERS = [
    {"id": 1, "count": 1, "reward_amount": 100_000, "reward": "100 000"},
    {"id": 2, "count": 2, "reward_amount": 200_000, "reward": "200 000"},
    {"id": 3, "count": 3, "reward_amount": 300_000, "reward": "300 000"},
    {"id": 4, "count": 4, "reward_amount": 400_000, "reward": "400 000"},
    {"id": 5, "count": 5, "reward_amount": 500_000, "reward": "500 000"},
]


def get_student_profile(user: User) -> StudentProfile:
    qs = StudentProfile.objects.select_related(
        "user",
        "branch",
        "group",
        "group__course",
        "group__main_teacher",
        "group__support_teacher",
    )
    if user.role != UserRole.STUDENT:
        profile = qs.filter(user=user).first()
        if not profile:
            raise DomainError(
                "Bu bo'lim faqat o'quvchilar uchun.",
                code="student_profile_forbidden",
                status_code=403,
            )
        return profile
    profile, _ = qs.get_or_create(user=user)
    return profile


def get_user_sessions(user: User):
    return UserSession.objects.active().filter(user=user).order_by("-last_active")


def get_referral_overview(user: User) -> dict:
    referrals = list(Referral.objects.filter(inviter=user).order_by("-created_at"))
    joined_count = sum(1 for r in referrals if r.status == Referral.Status.JOINED)
    total_reward = (
        Referral.objects.filter(inviter=user, status=Referral.Status.JOINED).aggregate(
            total=Sum("reward_uzs")
        )["total"]
        or 0
    )
    profile = get_student_profile(user)
    tiers = [
        {**tier, "is_completed": joined_count >= tier["count"]}
        for tier in REFERRAL_TIERS
    ]
    return {
        "total_reward_uzs": int(total_reward),
        "joined_count": joined_count,
        "referral_code": profile.referral_code,
        "tiers": tiers,
        "invited_friends": referrals,
    }
