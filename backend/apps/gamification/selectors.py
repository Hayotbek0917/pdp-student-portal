"""Read selectors for Coins, Mini-Games, Leaderboard (PostgreSQL Window functions), and Shop."""

from datetime import timedelta

from django.db.models import Count, F, Q, Sum, Window
from django.db.models.functions import DenseRank
from django.utils import timezone

from apps.gamification.models import (
    Certificate,
    CoinTransaction,
    MiniGame,
    MiniGameProgress,
    ShopCategory,
    ShopOrder,
    ShopProduct,
)
from apps.users.constants import UserRole
from apps.users.models import StudentProfile, User
from apps.users.selectors import get_student_profile


def get_student_rank(profile: StudentProfile) -> int:
    """Compute global rank using dense ranking consistent with `get_leaderboard`."""
    higher_tiers = (
        StudentProfile.objects.filter(
            user__is_active=True, user__role=UserRole.STUDENT, points__gt=profile.points
        )
        .aggregate(tiers=Count("points", distinct=True))["tiers"]
        or 0
    )
    return higher_tiers + 1


def get_coins_and_games_overview(user: User) -> dict:
    profile = get_student_profile(user)
    now = timezone.localtime(timezone.now())
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    week_start = today_start - timedelta(days=today_start.weekday())

    daily_earned = (
        CoinTransaction.objects.filter(student=user, amount__gt=0, created_at__gte=today_start)
        .aggregate(total=Sum("amount"))["total"]
        or 0
    )
    weekly_earned = (
        CoinTransaction.objects.filter(student=user, amount__gt=0, created_at__gte=week_start)
        .aggregate(total=Sum("amount"))["total"]
        or 0
    )

    games = list(MiniGame.objects.filter(is_active=True).order_by("id"))
    progress_map = {
        p.game_id: p.progress
        for p in MiniGameProgress.objects.filter(student=user, game__in=games)
    }

    def _reward_label(g: MiniGame) -> str:
        title_l = (g.title or "").lower()
        if "typing" in title_l:
            return "1: +3 · 2: +2 · 3: +1 tanga/ball"
        if "bug" in title_l or "detective" in title_l:
            return "+3 tanga · +3 ball"
        return f"+{g.reward_coins} tanga"

    game_rows = [
        {
            "id": g.id,
            "title": g.title,
            "description": g.description,
            "icon": g.icon,
            "reward": g.reward_coins,
            "reward_label": _reward_label(g),
            "difficulty": g.difficulty,
            "image_url": g.image_url or None,
            "progress": progress_map.get(g.id, 0.0),
        }
        for g in games
    ]
    recent_tx = list(CoinTransaction.objects.filter(student=user)[:15])
    return {
        "coins": profile.coins,
        "points": profile.points,
        "daily_earned": int(daily_earned),
        "weekly_earned": int(weekly_earned),
        "games": game_rows,
        "recent_transactions": recent_tx,
    }


def get_leaderboard(user: User, *, scope: str = "all") -> dict:
    """Compute leaderboard using PostgreSQL `DenseRank()` window function."""
    profile = get_student_profile(user)
    qs = StudentProfile.objects.select_related("user", "branch", "group").filter(
        user__is_active=True,
        user__role=UserRole.STUDENT,
    )

    if scope == "my":
        qs = qs.filter(group_id=profile.group_id) if profile.group_id else qs.none()
    elif scope == "all":
        qs = qs.filter(branch_id=profile.branch_id) if profile.branch_id else qs.none()
    # "filial" -> Barcha Filliallar (all branches)

    ranked_qs = qs.annotate(
        place=Window(expression=DenseRank(), order_by=F("points").desc())
    ).order_by("place", "user__full_name")

    top_rows = list(ranked_qs[:50])
    top_3 = [
        {
            "id": str(sp.user_id),
            "name": sp.user.full_name,
            "score": sp.points,
            "place": sp.place,
            "initials": sp.user.initials,
        }
        for sp in top_rows[:3]
    ]

    leaderboard = [
        {
            "id": str(sp.user_id),
            "name": sp.user.full_name,
            "role": sp.role_title.split("·")[0].strip(),
            "days": sp.active_days_count,
            "coins": sp.coins,
            "score": sp.points,
            "place": sp.place,
            "initials": sp.user.initials,
        }
        for sp in top_rows
    ]

    my_entry = next((sp for sp in top_rows if sp.user_id == user.id), None)
    if my_entry:
        my_place = my_entry.place
    elif qs.filter(pk=profile.pk).exists():
        higher_tiers = (
            qs.filter(points__gt=profile.points)
            .aggregate(tiers=Count("points", distinct=True))["tiers"]
            or 0
        )
        my_place = higher_tiers + 1
    else:
        my_place = 0

    third_points = top_rows[2].points if len(top_rows) >= 3 else profile.points
    distance_to_top3 = max(0, third_points - profile.points)
    progress_pct = round((profile.points / third_points) * 100) if third_points > 0 else 100
    progress_pct = min(100, progress_pct)

    return {
        "scope": scope,
        "top_3": top_3,
        "leaderboard": leaderboard,
        "my_rank": {
            "place": my_place,
            "name": user.full_name,
            "score": profile.points,
            "initials": user.initials,
            "distance_to_top3": distance_to_top3,
            "progress_to_top3_percent": progress_pct,
        },
    }


def get_shop_catalog(user: User, *, category: str | None = None, search: str | None = None) -> dict:
    profile = get_student_profile(user)
    categories = ["Barchasi"] + list(ShopCategory.objects.values_list("name", flat=True))
    qs = ShopProduct.objects.select_related("category").filter(is_active=True)

    if category and category != "Barchasi":
        qs = qs.filter(category__name__iexact=category)
    if search:
        qs = qs.filter(Q(title__icontains=search) | Q(description__icontains=search))

    products = [
        {
            "id": p.id,
            "title": p.title,
            "price": p.price_coins,
            "category": p.category.name,
            "image": p.image_url,
            "description": p.description,
            "available_sizes": list(p.available_sizes or []),
            "stock": p.stock,
        }
        for p in qs
    ]
    return {
        "user_coins": profile.coins,
        "categories": categories,
        "products": products,
    }


def get_student_orders(user: User):
    return ShopOrder.objects.select_related("product").filter(student=user)


def get_student_certificates(user: User):
    return Certificate.objects.filter(student=user)
