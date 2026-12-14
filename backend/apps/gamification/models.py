"""Gamification domain models: Coins, Mini-Games, Shop, Orders, and Certificates."""

from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.db.models import Q

from apps.core.models import TimeStampedModel, UUIDTimeStampedModel


class MiniGame(TimeStampedModel):
    """Mini-game available on CoinPage & Dashboard MiniGamesList."""

    title = models.CharField(max_length=120)
    description = models.TextField(blank=True, default="")
    icon = models.CharField(max_length=40, default="Gamepad2")
    reward_coins = models.PositiveIntegerField(default=50)
    difficulty = models.CharField(max_length=32, default="O'rta")
    image_url = models.URLField(blank=True, default="")
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "gamification_mini_game"
        ordering = ["id"]

    def __str__(self) -> str:
        return self.title


class MiniGameProgress(TimeStampedModel):
    """Per-student progress (0.0..1.0) in a mini-game."""

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="mini_game_progress",
    )
    game = models.ForeignKey(MiniGame, on_delete=models.CASCADE, related_name="student_progress")
    progress = models.FloatField(
        default=0.0,
        validators=[MinValueValidator(0.0), MaxValueValidator(1.0)],
    )
    plays_count = models.PositiveIntegerField(default=0)

    class Meta:
        db_table = "gamification_mini_game_progress"
        unique_together = [("student", "game")]


class CoinTransaction(UUIDTimeStampedModel):
    """Immutable coin wallet ledger for auditing every earn and spend."""

    class Source(models.TextChoices):
        GAME = "game", "Mini-o'yin"
        HOMEWORK = "homework", "Uyga vazifa"
        SHOP = "shop", "Do'kon xaridi"
        BONUS = "bonus", "Bonus"
        REFERRAL = "referral", "Taklif bonusi"

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="coin_transactions",
    )
    amount = models.IntegerField(help_text="Positive for credit, negative for debit.")
    balance_after = models.PositiveIntegerField()
    source = models.CharField(max_length=24, choices=Source.choices, default=Source.BONUS)
    reason = models.CharField(max_length=200)

    class Meta:
        db_table = "gamification_coin_transaction"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["student", "-created_at"]),
        ]


class ShopCategory(TimeStampedModel):
    """Product category on ShopPage (e.g. Kiyimlar, Aksessuarlar, Texnika)."""

    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(unique=True)

    class Meta:
        db_table = "gamification_shop_category"
        verbose_name_plural = "Shop Categories"
        ordering = ["id"]

    def __str__(self) -> str:
        return self.name


class ShopProduct(TimeStampedModel):
    """Merch item purchasable with PDP Coins on ShopPage / ItemDetailModal."""

    title = models.CharField(max_length=150)
    category = models.ForeignKey(ShopCategory, on_delete=models.PROTECT, related_name="products")
    price_coins = models.PositiveIntegerField()
    image_url = models.URLField(blank=True, default="")
    description = models.TextField(blank=True, default="")
    available_sizes = models.JSONField(default=list, blank=True)
    stock = models.PositiveIntegerField(default=20)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "gamification_shop_product"
        ordering = ["id"]

    def __str__(self) -> str:
        return f"{self.title} ({self.price_coins} coins)"


class ShopOrder(UUIDTimeStampedModel):
    """Coin-based merch order matching ItemDetailModal checkout fields."""

    class Status(models.TextChoices):
        CONFIRMED = "confirmed", "Tasdiqlangan"
        READY = "ready", "Olib ketishga tayyor"
        DELIVERED = "delivered", "Topshirildi"
        CANCELLED = "cancelled", "Bekor qilingan"

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="shop_orders",
    )
    product = models.ForeignKey(ShopProduct, on_delete=models.PROTECT, related_name="orders")
    size = models.CharField(max_length=16, blank=True, default="M")
    branch_name = models.CharField(max_length=160)
    phone = models.CharField(max_length=32)
    comment = models.TextField(blank=True, default="")
    total_coins = models.PositiveIntegerField()
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.CONFIRMED)

    class Meta:
        db_table = "gamification_shop_order"
        ordering = ["-created_at"]


class Certificate(TimeStampedModel):
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="certificates",
    )
    title = models.CharField(max_length=160)
    progress = models.PositiveSmallIntegerField(
        default=0,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
    )
    certificate_url = models.URLField(blank=True, default="")
    issued_at = models.DateField(null=True, blank=True)

    class Meta:
        db_table = "gamification_certificate"
        ordering = ["-progress", "id"]
        constraints = [
            models.CheckConstraint(
                condition=Q(progress__gte=0, progress__lte=100),
                name="chk_certificate_progress_range",
            )
        ]
