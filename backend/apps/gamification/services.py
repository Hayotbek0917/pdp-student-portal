from django.db import transaction
from django.db.models import F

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


@transaction.atomic
def play_mini_game(*, user: User, game_id: int) -> dict:
    game = MiniGame.objects.filter(id=game_id, is_active=True).first()
    if not game:
        raise DomainError("Mini-o'yin topilmadi.", code="game_not_found", status_code=404)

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

    progress_obj, _ = MiniGameProgress.objects.select_for_update().get_or_create(
        student=user,
        game=game,
    )
    progress_obj.plays_count += 1
    progress_obj.progress = round(min(1.0, progress_obj.progress + 0.08), 2)
    progress_obj.save(update_fields=["plays_count", "progress", "updated_at"])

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
        size=size or "M",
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
