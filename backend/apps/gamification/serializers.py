from rest_framework import serializers

from apps.gamification.models import Certificate, CoinTransaction, ShopOrder


class MiniGameItemSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    title = serializers.CharField()
    description = serializers.CharField()
    icon = serializers.CharField()
    reward = serializers.IntegerField()
    reward_label = serializers.CharField()
    difficulty = serializers.CharField()
    image_url = serializers.URLField(allow_null=True)
    progress = serializers.FloatField()


class CoinTransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = CoinTransaction
        fields = ["id", "amount", "balance_after", "source", "reason", "created_at"]


class CoinsOverviewSerializer(serializers.Serializer):
    coins = serializers.IntegerField()
    points = serializers.IntegerField()
    daily_earned = serializers.IntegerField()
    weekly_earned = serializers.IntegerField()
    games = MiniGameItemSerializer(many=True)
    recent_transactions = CoinTransactionSerializer(many=True)


class PlayGameResponseSerializer(serializers.Serializer):
    game_id = serializers.IntegerField()
    earned_coins = serializers.IntegerField()
    new_coin_balance = serializers.IntegerField()
    new_points = serializers.IntegerField()
    progress = serializers.FloatField()
    transaction_id = serializers.UUIDField()


class LeaderboardTop3Serializer(serializers.Serializer):
    id = serializers.UUIDField()
    name = serializers.CharField()
    score = serializers.IntegerField()
    place = serializers.IntegerField()
    initials = serializers.CharField()


class LeaderboardRowSerializer(serializers.Serializer):
    id = serializers.UUIDField()
    name = serializers.CharField()
    role = serializers.CharField()
    days = serializers.IntegerField()
    score = serializers.IntegerField()
    place = serializers.IntegerField()
    initials = serializers.CharField()


class MyRankSerializer(serializers.Serializer):
    place = serializers.IntegerField()
    name = serializers.CharField()
    score = serializers.IntegerField()
    initials = serializers.CharField()
    distance_to_top3 = serializers.IntegerField()
    progress_to_top3_percent = serializers.IntegerField()


class LeaderboardResponseSerializer(serializers.Serializer):
    scope = serializers.CharField()
    top_3 = LeaderboardTop3Serializer(many=True)
    leaderboard = LeaderboardRowSerializer(many=True)
    my_rank = MyRankSerializer()


class ShopProductSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    title = serializers.CharField()
    price = serializers.IntegerField()
    category = serializers.CharField()
    image = serializers.URLField(allow_blank=True)
    description = serializers.CharField()
    available_sizes = serializers.ListField(child=serializers.CharField())
    stock = serializers.IntegerField()


class ShopCatalogResponseSerializer(serializers.Serializer):
    user_coins = serializers.IntegerField()
    categories = serializers.ListField(child=serializers.CharField())
    products = ShopProductSerializer(many=True)


class CreateShopOrderSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    size = serializers.CharField(max_length=16, default="M")
    branch = serializers.CharField(max_length=160)
    phone = serializers.CharField(max_length=32)
    comment = serializers.CharField(required=False, allow_blank=True, default="")


class ShopOrderSerializer(serializers.ModelSerializer):
    product_title = serializers.CharField(source="product.title", read_only=True)
    product_image = serializers.URLField(source="product.image_url", read_only=True)

    class Meta:
        model = ShopOrder
        fields = [
            "id",
            "product_id",
            "product_title",
            "product_image",
            "size",
            "branch_name",
            "phone",
            "comment",
            "total_coins",
            "status",
            "created_at",
        ]


class CertificateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Certificate
        fields = ["id", "title", "progress", "certificate_url", "issued_at"]
