from django.contrib import admin

from apps.gamification.models import (
    Certificate,
    CoinTransaction,
    MiniGame,
    MiniGameProgress,
    ShopCategory,
    ShopOrder,
    ShopProduct,
)


@admin.register(MiniGame)
class MiniGameAdmin(admin.ModelAdmin):
    list_display = ("title", "reward_coins", "difficulty", "is_active")
    list_filter = ("difficulty", "is_active")


@admin.register(MiniGameProgress)
class MiniGameProgressAdmin(admin.ModelAdmin):
    list_display = ("student", "game", "progress", "plays_count")
    raw_id_fields = ("student",)


@admin.register(CoinTransaction)
class CoinTransactionAdmin(admin.ModelAdmin):
    list_display = ("student", "amount", "balance_after", "source", "created_at")
    list_filter = ("source",)
    search_fields = ("student__phone", "reason")
    readonly_fields = ("student", "amount", "balance_after", "source", "reason")


@admin.register(ShopCategory)
class ShopCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(ShopProduct)
class ShopProductAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "price_coins", "stock", "is_active")
    list_filter = ("category", "is_active")
    search_fields = ("title",)


@admin.register(ShopOrder)
class ShopOrderAdmin(admin.ModelAdmin):
    list_display = ("student", "product", "size", "branch_name", "total_coins", "status", "created_at")
    list_filter = ("status", "branch_name")
    raw_id_fields = ("student",)


@admin.register(Certificate)
class CertificateAdmin(admin.ModelAdmin):
    list_display = ("student", "title", "progress", "issued_at")
    search_fields = ("student__full_name", "title")
    raw_id_fields = ("student",)
