"""Serializers for Payment Overview, Top-Up, and Invoices."""

from decimal import Decimal

from django.utils import timezone
from rest_framework import serializers

from apps.finance.models import PaymentTransaction


class PaymentHistoryItemSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source="reference_code")
    uuid = serializers.UUIDField(source="id")
    date = serializers.SerializerMethodField()
    amount = serializers.SerializerMethodField()
    amount_uzs = serializers.DecimalField(max_digits=14, decimal_places=2)
    method = serializers.CharField(source="get_method_display")
    type = serializers.CharField(source="direction")

    class Meta:
        model = PaymentTransaction
        fields = ["uuid", "id", "date", "amount", "amount_uzs", "method", "status", "type", "description"]

    def get_date(self, obj: PaymentTransaction) -> str:
        dt = obj.paid_at or obj.created_at
        return timezone.localtime(dt).strftime("%d-%B, %Y")

    def get_amount(self, obj: PaymentTransaction) -> str:
        sign = "+" if obj.direction == PaymentTransaction.Direction.IN else "-"
        formatted = f"{int(obj.amount_uzs):,}"
        return f"{sign} {formatted} so'm"


class PaymentOverviewSerializer(serializers.Serializer):
    balance_uzs = serializers.IntegerField()
    last_30_days_in_uzs = serializers.IntegerField()
    stats = serializers.DictField()
    methods = serializers.ListField(child=serializers.DictField())
    history = PaymentHistoryItemSerializer(many=True)


class TopUpRequestSerializer(serializers.Serializer):
    amount_uzs = serializers.DecimalField(
        max_digits=14,
        decimal_places=2,
        min_value=Decimal("1000"),
        max_value=Decimal("100000000"),
    )
    method = serializers.ChoiceField(choices=["click", "payme", "uzum"])
    idempotency_key = serializers.CharField(max_length=128, required=False, allow_blank=True)


class PaymentWebhookSerializer(serializers.Serializer):
    reference_code = serializers.CharField(max_length=32)
    external_tx_id = serializers.CharField(max_length=128)
    amount_uzs = serializers.DecimalField(max_digits=14, decimal_places=2, min_value=Decimal("1000"))
    succeeded = serializers.BooleanField(default=True)
