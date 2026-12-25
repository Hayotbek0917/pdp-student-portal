"""Selectors and atomic services for student UZS wallet & payment history."""

import hashlib
import hmac
from datetime import timedelta
from decimal import Decimal

from django.conf import settings
from django.db import IntegrityError, transaction
from django.db.models import Count, F, Q, Sum
from django.db.models.functions import Coalesce
from django.utils import timezone

from apps.communication.services import push_user_notification
from apps.core.exceptions import ConflictError, DomainError
from apps.finance.models import PaymentTransaction
from apps.users.models import StudentProfile, User
from apps.users.selectors import get_student_profile

PAYMENT_PROVIDERS = [
    {"key": "click", "name": "Click"},
    {"key": "payme", "name": "Payme"},
    {"key": "uzum", "name": "Uzum"},
]

COMPLETED_STATUSES = [PaymentTransaction.Status.SUCCESS, PaymentTransaction.Status.PAID]
MAX_TOP_UP_UZS = Decimal("100000000.00")
MAX_BALANCE_UZS = Decimal("999999999999.99")


def get_payment_overview(user: User) -> dict:
    profile = get_student_profile(user)
    base_qs = PaymentTransaction.objects.filter(student=user)
    thirty_days_ago = timezone.now() - timedelta(days=30)

    counts = base_qs.annotate(effective_at=Coalesce("paid_at", "created_at")).aggregate(
        incoming=Count(
            "id",
            filter=Q(direction=PaymentTransaction.Direction.IN, status__in=COMPLETED_STATUSES),
        ),
        outgoing=Count(
            "id",
            filter=Q(direction=PaymentTransaction.Direction.OUT, status__in=COMPLETED_STATUSES),
        ),
        total=Count("id", filter=Q(status__in=COMPLETED_STATUSES)),
        last_30_in=Sum(
            "amount_uzs",
            filter=Q(
                direction=PaymentTransaction.Direction.IN,
                status__in=COMPLETED_STATUSES,
                effective_at__gte=thirty_days_ago,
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
def create_top_up_intent(
    *,
    user: User,
    amount_uzs: Decimal,
    method: str,
    idempotency_key: str | None = None,
) -> PaymentTransaction:
    """Create a PENDING top-up intent. Balance is only credited upon verified gateway webhook."""
    if amount_uzs < Decimal("1000"):
        raise DomainError("Minimal to'ldirish summasi 1 000 so'm.", code="min_amount")
    if amount_uzs > MAX_TOP_UP_UZS:
        raise DomainError("Bir martalik maksimal to'ldirish summasi 100 000 000 so'm.", code="max_amount")
    if method not in {"click", "payme", "uzum"}:
        raise DomainError("Noto'g'ri to'lov tizimi tanlandi.", code="invalid_method")

    clean_key = (idempotency_key or "").strip() or None
    if clean_key:
        existing = PaymentTransaction.objects.filter(idempotency_key=clean_key, student=user).first()
        if existing:
            return existing

    try:
        tx = PaymentTransaction.objects.create(
            student=user,
            amount_uzs=amount_uzs,
            direction=PaymentTransaction.Direction.IN,
            method=method,
            status=PaymentTransaction.Status.PENDING,
            idempotency_key=clean_key,
            description=f"{method.capitalize()} orqali to'lov kutilmoqda",
        )
    except IntegrityError as exc:
        if clean_key:
            existing = PaymentTransaction.objects.filter(idempotency_key=clean_key, student=user).first()
            if existing:
                return existing
        raise ConflictError("Takroriy to'lov so'rovi.") from exc

    return tx


def verify_webhook_signature(*, raw_body: bytes, signature: str) -> bool:
    secret = getattr(settings, "PAYMENT_WEBHOOK_SECRET", "")
    if not secret or not signature:
        return False
    expected = hmac.new(secret.encode("utf-8"), raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, signature.strip().lower())


@transaction.atomic
def confirm_top_up_webhook(
    *,
    provider: str,
    reference_code: str,
    external_tx_id: str,
    amount_uzs: Decimal,
    succeeded: bool,
) -> PaymentTransaction:
    """Idempotently confirm or cancel a pending top-up transaction from a signed gateway webhook."""
    if provider not in {"click", "payme", "uzum"}:
        raise DomainError("Noto'g'ri to'lov provayderi.", code="invalid_provider", status_code=400)

    tx = (
        PaymentTransaction.objects.select_for_update()
        .filter(reference_code=reference_code, method=provider, direction=PaymentTransaction.Direction.IN)
        .first()
    )
    if not tx:
        raise DomainError("Tranzaksiya topilmadi.", code="transaction_not_found", status_code=404)

    if tx.status != PaymentTransaction.Status.PENDING:
        return tx  # Idempotent replay

    if tx.amount_uzs != amount_uzs:
        raise DomainError("To'lov summasi mos kelmadi.", code="amount_mismatch", status_code=400)

    tx.external_tx_id = external_tx_id.strip()
    if not succeeded:
        tx.status = PaymentTransaction.Status.CANCELLED
        tx.description = f"{provider.capitalize()} to'lovi bekor qilindi"
        tx.save(update_fields=["status", "external_tx_id", "description", "updated_at"])
        return tx

    profile, _ = StudentProfile.objects.select_for_update().get_or_create(user_id=tx.student_id)
    if profile.balance_uzs + tx.amount_uzs > MAX_BALANCE_UZS:
        raise DomainError("Hisob balansi maksimal chegaradan oshib ketadi.", code="balance_limit_exceeded")

    profile.balance_uzs = F("balance_uzs") + tx.amount_uzs
    profile.save(update_fields=["balance_uzs", "updated_at"])

    tx.status = PaymentTransaction.Status.SUCCESS
    tx.paid_at = timezone.now()
    tx.description = f"{provider.capitalize()} orqali balans to'ldirildi"
    tx.save(update_fields=["status", "external_tx_id", "paid_at", "description", "updated_at"])

    formatted_amount = f"{int(tx.amount_uzs):,}".replace(",", " ")
    student_id = str(tx.student_id)
    transaction.on_commit(
        lambda: push_user_notification(
            user_id=student_id,
            title="Balans to'ldirildi",
            description=f"Hisobingizga {provider.capitalize()} orqali +{formatted_amount} so'm tushdi.",
            notif_type="success",
        )
    )
    return tx
