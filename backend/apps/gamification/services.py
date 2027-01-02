from django.conf import settings
from django.db import IntegrityError, transaction
from django.db.models import F
from django.utils import timezone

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
TYPING_RACE_PLACE_REWARDS: dict[int, int] = {1: 3, 2: 2, 3: 1}
BUG_DETECTIVE_WIN_REWARD = 3
OPPONENT_COLORS = ["#a3e635", "#f472b6", "#38bdf8", "#fb923c"]


def _game_kind(game: MiniGame) -> str:
    title = (game.title or "").lower()
    if "typing" in title:
        return "typing_race"
    if "bug" in title or "detective" in title:
        return "bug_detective"
    return "generic"


def _resolve_game_outcome(
    game: MiniGame,
    *,
    place: int | None,
    won: bool | None,
    wpm: int | None,
    accuracy: int | None,
    fixed_count: int | None,
) -> tuple[int, int, str, str]:
    """Compute (earned_coins, earned_points, tx_reason, message). Never returns negative values."""
    kind = _game_kind(game)

    if kind == "typing_race":
        if place is None:
            raise DomainError("Typing Poyga uchun `place` (o'rin) yuborilishi shart.", code="missing_place")
        earned = TYPING_RACE_PLACE_REWARDS.get(place, 0)
        if earned > 0:
            stats = f" ({wpm} WPM, {accuracy}% aniqlik)" if wpm is not None and accuracy is not None else ""
            reason = f"Typing Poyga — {place}-o'rin (+{earned} tanga, +{earned} ball)"
            msg = f"{place}-o'rin uchun +{earned} tanga va +{earned} ball qo'shildi!{stats}"
            return earned, earned, reason, msg
        return 0, 0, "", f"{place}-o'rin: bu safar tanga/ball qo'shilmadi (ayrilmadi)."

    if kind == "bug_detective":
        if won is None:
            raise DomainError("Bug Detective uchun `won` natijasi yuborilishi shart.", code="missing_won")
        if won and (fixed_count is None or fixed_count > 0):
            earned = BUG_DETECTIVE_WIN_REWARD
            extra = f" ({fixed_count} ta xato tuzatildi)" if fixed_count else ""
            reason = f"Bug Detective — G'alaba (+{earned} tanga, +{earned} ball)"
            msg = f"Tabriklaymiz! +{earned} tanga va +{earned} ball qo'shildi!{extra}"
            return earned, earned, reason, msg
        return 0, 0, "", "Bu safar g'alaba qozonilmadi — tanga/ball ayrilmadi."

    # Generic mini-game fallback (for games other than Typing Race / Bug Detective)
    earned = max(0, int(game.reward_coins))
    return earned, earned, f"{game.title} o'yini mukofoti", f"{game.title} o'yinidan +{earned} tanga va +{earned} ball oldingiz."


@transaction.atomic
def play_mini_game(
    *,
    user: User,
    game_id: int,
    place: int | None = None,
    won: bool | None = None,
    wpm: int | None = None,
    accuracy: int | None = None,
    score: int | None = None,
    fixed_count: int | None = None,
    level: str = "",
) -> dict:
    _ = (score, level)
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

    earned_coins, earned_points, tx_reason, message = _resolve_game_outcome(
        game,
        place=place,
        won=won,
        wpm=wpm,
        accuracy=accuracy,
        fixed_count=fixed_count,
    )

    profile, _ = StudentProfile.objects.select_for_update().get_or_create(user=user)

    # Loss / non-podium finish: NEVER subtract coins, skip cooldown so user can replay right away.
    if earned_coins == 0:
        progress_obj.plays_count += 1
        progress_obj.save(update_fields=["plays_count", "updated_at"])
        return {
            "game_id": game.id,
            "earned_coins": 0,
            "new_coin_balance": profile.coins,
            "new_points": profile.points,
            "progress": progress_obj.progress,
            "transaction_id": None,
            "place": place,
            "won": won,
            "message": message,
        }

    now = timezone.now()
    if (
        progress_obj.plays_count > 0
        and (now - progress_obj.updated_at).total_seconds() < MINI_GAME_COOLDOWN_SECONDS
    ):
        # Enforce cooldown only when THIS game already granted coins within the cooldown window
        reason_prefix = (
            "Typing Poyga"
            if _game_kind(game) == "typing_race"
            else "Bug Detective"
            if _game_kind(game) == "bug_detective"
            else game.title
        )
        recent_reward = CoinTransaction.objects.filter(
            student=user,
            source=CoinTransaction.Source.GAME,
            reason__startswith=reason_prefix,
            created_at__gte=now - timezone.timedelta(seconds=MINI_GAME_COOLDOWN_SECONDS),
        ).exists()
        if recent_reward:
            raise DomainError(
                "Mukofot olish orasida kamida 30 soniya kuting.",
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
            f"Kunlik mini-o'yin mukofoti limiti tugadi ({daily_limit} ta).",
            code="game_daily_limit_reached",
            status_code=429,
        )

    profile.coins = F("coins") + earned_coins
    profile.points = F("points") + earned_points
    profile.save(update_fields=["coins", "points", "updated_at"])
    profile.refresh_from_db(fields=["coins", "points"])

    tx = CoinTransaction.objects.create(
        student=user,
        amount=earned_coins,
        balance_after=profile.coins,
        source=CoinTransaction.Source.GAME,
        reason=tx_reason,
    )

    progress_obj.plays_count += 1
    progress_obj.progress = round(min(1.0, progress_obj.progress + 0.08), 2)
    progress_obj.save(update_fields=["plays_count", "progress", "updated_at"])

    transaction.on_commit(
        lambda: push_user_notification(
            user_id=str(user.id),
            title="Tangalar qo'shildi!",
            description=message,
            notif_type="success",
        )
    )
    return {
        "game_id": game.id,
        "earned_coins": earned_coins,
        "new_coin_balance": profile.coins,
        "new_points": profile.points,
        "progress": progress_obj.progress,
        "transaction_id": str(tx.id),
        "place": place,
        "won": won,
        "message": message,
    }


def get_typing_race_opponents(*, user: User) -> list[dict]:
    """Return up to 4 real classmate opponents for Typing Race competition."""
    from apps.users.constants import UserRole

    my_profile = StudentProfile.objects.filter(user=user).first()
    peers_qs = (
        StudentProfile.objects.select_related("user")
        .filter(user__role=UserRole.STUDENT, user__is_active=True)
        .exclude(user=user)
    )
    if my_profile and my_profile.group_id:
        group_peers = list(peers_qs.filter(group_id=my_profile.group_id).order_by("-points", "user__full_name")[:4])
    else:
        group_peers = []

    if len(group_peers) < 4:
        existing_ids = {p.user_id for p in group_peers}
        extra = list(
            peers_qs.exclude(user_id__in=existing_ids)
            .order_by("-points", "user__full_name")[: 4 - len(group_peers)]
        )
        group_peers.extend(extra)

    base_wpms = [52, 44, 36, 30]
    fallback_names = ["Turbo", "Zara", "Ali", "Bob"]
    opponents: list[dict] = []
    for idx in range(4):
        if idx < len(group_peers):
            peer = group_peers[idx]
            short_name = (peer.user.full_name or "").strip().split()[0] or fallback_names[idx]
            opponents.append(
                {
                    "id": str(peer.user_id),
                    "name": short_name,
                    "color": OPPONENT_COLORS[idx],
                    "wpm": base_wpms[idx],
                }
            )
        else:
            opponents.append(
                {
                    "id": f"bot-{idx + 1}",
                    "name": fallback_names[idx],
                    "color": OPPONENT_COLORS[idx],
                    "wpm": base_wpms[idx],
                }
            )
    return opponents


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
