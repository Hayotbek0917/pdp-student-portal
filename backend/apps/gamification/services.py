from django.conf import settings
from django.db import IntegrityError, transaction
from django.db.models import F
from django.utils import timezone

from apps.academics.services import add_study_activity_minutes
from apps.communication.services import push_user_notification
from apps.core.exceptions import DomainError, InsufficientBalanceError, OutOfStockError
from apps.core.validators import normalize_uz_phone
from apps.gamification.models import (
    CoinTransaction,
    MiniGame,
    MiniGameProgress,
    ShopOrder,
    ShopProduct,
)
from apps.users.models import StudentProfile, User

MINI_GAME_COOLDOWN_SECONDS = 30


@transaction.atomic
def play_mini_game(*, user: User, game_id: int) -> dict:
    game = MiniGame.objects.filter(id=game_id, is_active=True).first()
    if not game:
        raise DomainError("Mini-o'yin topilmadi.", code="game_not_found", status_code=404)

    try:
        progress_obj, _ = MiniGameProgress.objects.select_for_update().get_or_create(
            student=user,
            game=game,
        )
    except IntegrityError:
        progress_obj = MiniGameProgress.objects.select_for_update().get(student=user, game=game)

    now = timezone.now()
    if (
        progress_obj.plays_count > 0
        and (now - progress_obj.updated_at).total_seconds() < MINI_GAME_COOLDOWN_SECONDS
    ):
        raise DomainError(
            "O'yinlar orasida kamida 30 soniya kuting.",
            code="game_cooldown",
            status_code=429,
        )

    today_start = timezone.localtime(now).replace(hour=0, minute=0, second=0, microsecond=0)
    daily_plays = CoinTransaction.objects.filter(
        student=user,
        source=CoinTransaction.Source.GAME,
        created_at__gte=today_start,
    ).count()
    daily_limit = getattr(settings, "MINIGAME_DAILY_PLAY_LIMIT", 10)
    if daily_plays >= daily_limit:
        raise DomainError(
            f"Kunlik mini-o'yin limiti tugadi ({daily_limit} ta).",
            code="game_daily_limit_reached",
            status_code=429,
        )

    profile, _ = StudentProfile.objects.select_for_update().get_or_create(user=user)
    profile.coins = F("coins") + game.reward_coins
    profile.points = F("points") + (game.reward_coins * 2)
    profile.save(update_fields=["coins", "points", "updated_at"])
    profile.refresh_from_db(fields=["coins", "points"])

    tx = CoinTransaction.objects.create(
        student=user,
        amount=game.reward_coins,
        balance_after=profile.coins,
        source=CoinTransaction.Source.GAME,
        reason=f"{game.title} o'yini mukofoti",
    )

    progress_obj.plays_count += 1
    progress_obj.progress = round(min(1.0, progress_obj.progress + 0.08), 2)
    progress_obj.save(update_fields=["plays_count", "progress", "updated_at"])
    add_study_activity_minutes(user=user, minutes=2)

    transaction.on_commit(
        lambda: push_user_notification(
            user_id=str(user.id),
            title="Tangalar qo'shildi!",
            description=f"{game.title} o'yinidan +{game.reward_coins} tanga oldingiz.",
            notif_type="success",
        )
    )
    return {
        "game_id": game.id,
        "earned_coins": game.reward_coins,
        "new_coin_balance": profile.coins,
        "new_points": profile.points,
        "progress": progress_obj.progress,
        "transaction_id": str(tx.id),
    }


@transaction.atomic
def place_shop_order(
    *,
    user: User,
    product_id: int,
    size: str,
    branch_name: str,
    phone: str,
    comment: str = "",
) -> ShopOrder:
    product = ShopProduct.objects.select_for_update().filter(id=product_id, is_active=True).first()
    if not product:
        raise DomainError("Mahsulot topilmadi.", code="product_not_found", status_code=404)

    if product.stock < 1:
        raise OutOfStockError("Ushbu mahsulot hozirda omborda qolmagan.")

    allowed_sizes = [str(s).strip() for s in (product.available_sizes or []) if str(s).strip()]
    normalized_size = (size or "").strip()
    if allowed_sizes:
        if normalized_size not in allowed_sizes:
            raise DomainError(
                f"Noto'g'ri o'lcham tanlandi. Mavjud: {', '.join(allowed_sizes)}.",
                code="invalid_size",
            )
    elif not normalized_size:
        normalized_size = "Standard"

    profile, _ = StudentProfile.objects.select_for_update().get_or_create(user=user)
    if profile.coins < product.price_coins:
        raise InsufficientBalanceError(
            f"Yetarli tanga mavjud emas. Kerak: {product.price_coins}, sizda: {profile.coins}."
        )

    normalized_phone = normalize_uz_phone(phone)

    profile.coins = F("coins") - product.price_coins
    profile.save(update_fields=["coins", "updated_at"])
    profile.refresh_from_db(fields=["coins"])

    product.stock = F("stock") - 1
    product.save(update_fields=["stock", "updated_at"])

    CoinTransaction.objects.create(
        student=user,
        amount=-product.price_coins,
        balance_after=profile.coins,
        source=CoinTransaction.Source.SHOP,
        reason=f"Do'kon xaridi: {product.title}",
    )

    order = ShopOrder.objects.create(
        student=user,
        product=product,
        size=normalized_size,
        branch_name=branch_name.strip(),
        phone=normalized_phone,
        comment=comment.strip(),
        total_coins=product.price_coins,
        status=ShopOrder.Status.CONFIRMED,
    )

    transaction.on_commit(
        lambda: push_user_notification(
            user_id=str(user.id),
            title="Buyurtma tasdiqlandi",
            description=f"{product.title} ({order.size}) buyurtmangiz qabul qilindi. Olib ketish: {order.branch_name}.",
            notif_type="success",
        )
    )
    return order
