"""Views for Coins, Mini-Games, Leaderboard, Shop, Orders, and Certificates."""

from drf_spectacular.utils import OpenApiParameter, OpenApiTypes, extend_schema
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.permissions import IsStudent
from apps.gamification import selectors, services
from apps.gamification.serializers import (
    CertificateSerializer,
    CoinsOverviewSerializer,
    CreateShopOrderSerializer,
    LeaderboardResponseSerializer,
    PlayGameRequestSerializer,
    PlayGameResponseSerializer,
    ShopCatalogResponseSerializer,
    ShopOrderSerializer,
    TypingRaceOpponentSerializer,
)


class CoinsOverviewView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Coins & Mini-Games"],
        summary="Get Coin Wallet, Daily Earned & Mini-Games",
        description="Returns current coin/point balances, today's earned coins, mini-games list with progress, and recent coin ledger entries.",
        responses={200: CoinsOverviewSerializer},
    )
    def get(self, request):
        data = selectors.get_coins_and_games_overview(request.user)
        return Response(CoinsOverviewSerializer(data).data)


class PlayMiniGameView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Coins & Mini-Games"],
        summary="Complete a Mini-Game & Claim Coins",
        description=(
            "Atomically credits mini-game reward coins/points, logs a `CoinTransaction`, and pushes a real-time notification. "
            "Typing Race: 1st=+3, 2nd=+2, 3rd=+1, 4+=0. Bug Detective: won=+3, lost=0. Never subtracts coins on loss."
        ),
        request=PlayGameRequestSerializer,
        responses={200: PlayGameResponseSerializer},
    )
    def post(self, request, game_id: int):
        req_serializer = PlayGameRequestSerializer(data=request.data or {})
        req_serializer.is_valid(raise_exception=True)
        vd = req_serializer.validated_data
        data = services.play_mini_game(
            user=request.user,
            game_id=game_id,
            place=vd.get("place"),
            won=vd.get("won"),
            wpm=vd.get("wpm"),
            accuracy=vd.get("accuracy"),
            score=vd.get("score"),
            fixed_count=vd.get("fixed_count"),
            level=vd.get("level", ""),
        )
        return Response(PlayGameResponseSerializer(data).data)


class TypingRaceOpponentsView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Coins & Mini-Games"],
        summary="Get Classmate Opponents for Typing Race",
        description="Returns up to 4 peer students from the same group (or fallback racers) for Typing Race competition.",
        responses={200: TypingRaceOpponentSerializer(many=True)},
    )
    def get(self, request):
        opponents = services.get_typing_race_opponents(user=request.user)
        return Response(TypingRaceOpponentSerializer(opponents, many=True).data)


class LeaderboardView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Leaderboard"],
        summary="Get Student Leaderboard (Group / Branch / All Branches)",
        description="Computes rankings using PostgreSQL `DenseRank()` window functions across `my` (group), `all` (branch), or `filial` (all branches).",
        parameters=[
            OpenApiParameter(
                "scope",
                OpenApiTypes.STR,
                enum=["my", "all", "filial"],
                description="Leaderboard scope: `my` (Guruh Bo'yicha), `all` (Fillial Bo'yicha), `filial` (Barcha Filliallar).",
            )
        ],
        responses={200: LeaderboardResponseSerializer},
    )
    def get(self, request):
        scope = request.GET.get("scope", "all")
        if scope not in {"my", "all", "filial"}:
            scope = "all"
        data = selectors.get_leaderboard(request.user, scope=scope)
        return Response(LeaderboardResponseSerializer(data).data)


class ShopCatalogView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Shop & Orders"],
        summary="Browse PDP Coin Shop Catalog",
        description="Returns available merch categories, student's coin balance, and filtered products.",
        parameters=[
            OpenApiParameter("category", OpenApiTypes.STR, description="Category name (e.g. `Kiyimlar`, `Barchasi`)"),
            OpenApiParameter("search", OpenApiTypes.STR, description="Search products by title or description"),
        ],
        responses={200: ShopCatalogResponseSerializer},
    )
    def get(self, request):
        data = selectors.get_shop_catalog(
            request.user,
            category=request.GET.get("category"),
            search=request.GET.get("search"),
        )
        return Response(ShopCatalogResponseSerializer(data).data)


class ShopOrderListCreateView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Shop & Orders"],
        summary="List Student's Shop Orders",
        description="Returns past and active PDP merch orders placed by the student.",
        responses={200: ShopOrderSerializer(many=True)},
    )
    def get(self, request):
        orders = selectors.get_student_orders(request.user)
        return Response(ShopOrderSerializer(orders, many=True).data)

    @extend_schema(
        tags=["Shop & Orders"],
        summary="Purchase Merch Item with PDP Coins",
        description="Atomically checks stock and coin balance, deducts coins, decrements stock, and creates an order.",
        request=CreateShopOrderSerializer,
        responses={201: ShopOrderSerializer},
    )
    def post(self, request):
        serializer = CreateShopOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = services.place_shop_order(
            user=request.user,
            product_id=serializer.validated_data["product_id"],
            size=serializer.validated_data["size"],
            branch_name=serializer.validated_data["branch"],
            phone=serializer.validated_data["phone"],
            comment=serializer.validated_data.get("comment", ""),
        )
        return Response(ShopOrderSerializer(order).data, status=status.HTTP_201_CREATED)


class CertificateListView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Profile & Settings"],
        summary="List Student Certificates",
        description="Returns locked and unlocked course certificates (`progress == 100` indicates unlocked).",
        responses={200: CertificateSerializer(many=True)},
    )
    def get(self, request):
        certs = selectors.get_student_certificates(request.user)
        return Response(CertificateSerializer(certs, many=True).data)
