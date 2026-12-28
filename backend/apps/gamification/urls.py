from django.urls import path

from apps.gamification.views import (
    CertificateListView,
    CoinsOverviewView,
    LeaderboardView,
    PlayMiniGameView,
    ShopCatalogView,
    ShopOrderListCreateView,
    TypingRaceOpponentsView,
)

urlpatterns = [
    path("coins/", CoinsOverviewView.as_view(), name="coins-overview"),
    path("coins/games/<int:game_id>/play/", PlayMiniGameView.as_view(), name="play-mini-game"),
    path("coins/typing-race/opponents/", TypingRaceOpponentsView.as_view(), name="typing-race-opponents"),
    path("rating/", LeaderboardView.as_view(), name="leaderboard"),
    path("shop/products/", ShopCatalogView.as_view(), name="shop-products"),
    path("shop/orders/", ShopOrderListCreateView.as_view(), name="shop-orders"),
    path("certificates/", CertificateListView.as_view(), name="certificates-list"),
]
