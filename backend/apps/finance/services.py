"""Selectors and atomic services for student UZS wallet & payment history."""

from datetime import timedelta
from decimal import Decimal

from django.db import transaction
from django.db.models import Count, F, Q, Sum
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


MAX_TOP_UP_UZS = Decimal("100000000.00")
MAX_BALANCE_UZS = Decimal("999999999999.99")


def get_payment_overview(user: User) -> dict:
    profile = get_student_profile(user)
    base_qs = PaymentTransaction.objects.filter(student=user)
    thirty_days_ago = timezone.now() - timedelta(days=30)

    counts = base_qs.aggregate(
        incoming=Count("id", filter=Q(direction=PaymentTransaction.Direction.IN)),
        outgoing=Count("id", filter=Q(direction=PaymentTransaction.Direction.OUT)),
        total=Count("id"),
        last_30_in=Sum(
            "amount_uzs",
            filter=Q(
                direction=PaymentTransaction.Direction.IN,
                status__in=[PaymentTransaction.Status.SUCCESS, PaymentTransaction.Status.PAID],
                created_at__gte=thirty_days_ago,
            ),
        ),
    )
    txs = list(base_qs[:100])

    return {
        "balance_uzs": int(profile.balance_uzs),
        "last_30_days_in_uzs": int(counts["last_30_in"] or Decimal("0.00")),
        "stats": {
            "incoming": counts["incoming"],
            "outgoing": counts["outgoing"],
            "total": counts["total"],
        },
        "methods": PAYMENT_PROVIDERS,
        "history": txs,
    }


@transaction.atomic
def top_up_balance(*, user: User, amount_uzs: Decimal, method: str) -> PaymentTransaction:
    if amount_uzs < Decimal("1000"):
        raise DomainError("Minimal to'ldirish summasi 1 000 so'm.", code="min_amount")
    if amount_uzs > MAX_TOP_UP_UZS:
        raise DomainError("Bir martalik maksimal to'ldirish summasi 100 000 000 so'm.", code="max_amount")
    if method not in {"click", "payme", "uzum"}:
        raise DomainError("Noto'g'ri to'lov tizimi tanlandi.", code="invalid_method")

    profile, _ = StudentProfile.objects.select_for_update().get_or_create(user=user)
    if profile.balance_uzs + amount_uzs > MAX_BALANCE_UZS:
        raise DomainError("Hisob balansi maksimal chegaradan oshib ketadi.", code="balance_limit_exceeded")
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
