"""Selectors and atomic services for student UZS wallet & payment history."""

from datetime import timedelta
from decimal import Decimal

from django.db import transaction
from django.db.models import F, Sum
from django.utils import timezone

from apps.communication.services import push_user_notification
from apps.core.exceptions import DomainError
from apps.finance.models import PaymentTransaction
from apps.users.models import StudentProfile, User
from apps.users.selectors import get_student_profile

PAYMENT_PROVIDERS = [
    {"key": "click", "name": "Click"},
    {"key": "payme", "name": "Payme"},
    {"key": "uzum", "name": "Uzum"},
]


def get_payment_overview(user: User) -> dict:
    profile = get_student_profile(user)
    txs = list(PaymentTransaction.objects.filter(student=user))
    thirty_days_ago = timezone.now() - timedelta(days=30)

    last_30_in = (
        PaymentTransaction.objects.filter(
            student=user,
            direction=PaymentTransaction.Direction.IN,
            status__in=[PaymentTransaction.Status.SUCCESS, PaymentTransaction.Status.PAID],
            created_at__gte=thirty_days_ago,
        ).aggregate(total=Sum("amount_uzs"))["total"]
        or Decimal("0.00")
    )

    incoming_count = sum(1 for t in txs if t.direction == PaymentTransaction.Direction.IN)
    outgoing_count = sum(1 for t in txs if t.direction == PaymentTransaction.Direction.OUT)

    return {
        "balance_uzs": int(profile.balance_uzs),
        "last_30_days_in_uzs": int(last_30_in),
        "stats": {
            "incoming": incoming_count,
            "outgoing": outgoing_count,
            "total": len(txs),
        },
        "methods": PAYMENT_PROVIDERS,
        "history": txs,
    }


@transaction.atomic
def top_up_balance(*, user: User, amount_uzs: Decimal, method: str) -> PaymentTransaction:
    if amount_uzs < Decimal("1000"):
        raise DomainError("Minimal to'ldirish summasi 1 000 so'm.", code="min_amount")
    if method not in {"click", "payme", "uzum"}:
        raise DomainError("Noto'g'ri to'lov tizimi tanlandi.", code="invalid_method")

    profile, _ = StudentProfile.objects.select_for_update().get_or_create(user=user)
    profile.balance_uzs = F("balance_uzs") + amount_uzs
    profile.save(update_fields=["balance_uzs", "updated_at"])

    tx = PaymentTransaction.objects.create(
        student=user,
        amount_uzs=amount_uzs,
        direction=PaymentTransaction.Direction.IN,
        method=method,
        status=PaymentTransaction.Status.SUCCESS,
        description=f"{method.capitalize()} orqali balans to'ldirildi",
        paid_at=timezone.now(),
    )

    formatted_amount = f"{int(amount_uzs):,}".replace(",", " ")
    transaction.on_commit(
        lambda: push_user_notification(
            user_id=str(user.id),
            title="Balans to'ldirildi",
            description=f"Hisobingizga {method.capitalize()} orqali +{formatted_amount} so'm tushdi.",
            notif_type="success",
        )
    )
    return tx
