from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.finance.models import PaymentTransaction
from apps.finance.serializers import (
    PaymentHistoryItemSerializer,
    PaymentOverviewSerializer,
    TopUpRequestSerializer,
)
from apps.finance.services import get_payment_overview, top_up_balance


class PaymentOverviewView(APIView):
    permission_classes = [IsAuthenticated]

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
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Payments & Billing"],
        summary="Top Up Student UZS Balance",
        description="Processes a wallet top-up via Click, Payme, or Uzum atomically and emits a real-time notification.",
        request=TopUpRequestSerializer,
        responses={201: PaymentHistoryItemSerializer},
    )
    def post(self, request):
        serializer = TopUpRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        tx = top_up_balance(
            user=request.user,
            amount_uzs=serializer.validated_data["amount_uzs"],
            method=serializer.validated_data["method"],
        )
        return Response(PaymentHistoryItemSerializer(tx).data, status=status.HTTP_201_CREATED)


class InvoiceDetailView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Payments & Billing"],
        summary="Get Invoice / Receipt Details",
        description="Returns structured receipt details for a student's payment transaction (Settings -> Billing invoice download).",
        responses={200: PaymentHistoryItemSerializer},
    )
    def get(self, request, transaction_id):
        tx = get_object_or_404(PaymentTransaction, id=transaction_id, student=request.user)
        return Response(PaymentHistoryItemSerializer(tx).data)
