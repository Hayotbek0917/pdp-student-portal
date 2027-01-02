from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.exceptions import DomainError
from apps.core.permissions import IsStudent
from apps.finance.models import PaymentTransaction
from apps.finance.serializers import (
    PaymentHistoryItemSerializer,
    PaymentOverviewSerializer,
    PaymentWebhookSerializer,
    TopUpRequestSerializer,
)
from apps.finance.services import (
    confirm_top_up_webhook,
    create_top_up_intent,
    get_payment_overview,
    verify_webhook_signature,
)


class PaymentOverviewView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Payments & Billing"],
        summary="Get Wallet Balance & Payment History",
        description="Returns current UZS balance, 30-day incoming total, incoming/outgoing stats, available providers (`click`, `payme`, `uzum`), and transaction history.",
        responses={200: PaymentOverviewSerializer},
    )
    def get(self, request):
        data = get_payment_overview(request.user)
        return Response(PaymentOverviewSerializer(data).data)


class PaymentTopUpView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Payments & Billing"],
        summary="Create Top-Up Payment Intent",
        description=(
            "Creates a `PENDING` payment intent for Click, Payme, or Uzum. "
            "Student balance is credited ONLY after a signed gateway webhook confirms the payment."
        ),
        request=TopUpRequestSerializer,
        responses={201: PaymentHistoryItemSerializer},
    )
    def post(self, request):
        serializer = TopUpRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        tx = create_top_up_intent(
            user=request.user,
            amount_uzs=serializer.validated_data["amount_uzs"],
            method=serializer.validated_data["method"],
            idempotency_key=serializer.validated_data.get("idempotency_key")
            or request.headers.get("Idempotency-Key"),
        )
        return Response(PaymentHistoryItemSerializer(tx).data, status=status.HTTP_201_CREATED)


class PaymentWebhookView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    @extend_schema(
        tags=["Payments & Billing"],
        summary="Signed Payment Gateway Webhook",
        description="Verifies `X-Payment-Signature` (HMAC-SHA256) and idempotently confirms or cancels a pending top-up.",
        auth=[],
        request=PaymentWebhookSerializer,
        responses={200: PaymentHistoryItemSerializer},
    )
    def post(self, request, provider: str):
        signature = request.headers.get("X-Payment-Signature", "")
        if not verify_webhook_signature(raw_body=request.body, signature=signature):
            raise DomainError("Webhook imzosi noto'g'ri.", code="invalid_webhook_signature", status_code=403)

        serializer = PaymentWebhookSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        tx = confirm_top_up_webhook(
            provider=provider,
            reference_code=serializer.validated_data["reference_code"],
            external_tx_id=serializer.validated_data["external_tx_id"],
            amount_uzs=serializer.validated_data["amount_uzs"],
            succeeded=serializer.validated_data["succeeded"],
        )
        return Response(PaymentHistoryItemSerializer(tx).data)


class InvoiceDetailView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Payments & Billing"],
        summary="Get Invoice / Receipt Details",
        description="Returns structured receipt details for a student's payment transaction (Settings -> Billing invoice download).",
        responses={200: PaymentHistoryItemSerializer},
    )
    def get(self, request, transaction_id):
        tx = get_object_or_404(PaymentTransaction, id=transaction_id, student=request.user)
        return Response(PaymentHistoryItemSerializer(tx).data)
