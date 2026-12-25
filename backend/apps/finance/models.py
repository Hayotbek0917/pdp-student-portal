"""Finance domain models: UZS balance transactions and invoices."""

import uuid

from django.conf import settings
from django.db import models
from django.db.models import Q

from apps.core.models import UUIDTimeStampedModel


class PaymentTransaction(UUIDTimeStampedModel):
    """Tracks student UZS top-ups and tuition/extra-lesson charges."""

    class Direction(models.TextChoices):
        IN = "in", "Kirim"
        OUT = "out", "Chiqim"

    class Method(models.TextChoices):
        CLICK = "click", "Click"
        PAYME = "payme", "Payme"
        UZUM = "uzum", "Uzum"
        COURSE_FEE = "course_fee", "Kurs to'lovi"
        EXTRA_LESSON = "extra_lesson", "Qo'shimcha dars"

    class Status(models.TextChoices):
        SUCCESS = "Muvaffaqiyatli", "Muvaffaqiyatli"
        PAID = "To'langan", "To'langan"
        PENDING = "Kutilmoqda", "Kutilmoqda"
        CANCELLED = "Bekor qilingan", "Bekor qilingan"

    reference_code = models.CharField(max_length=32, unique=True, blank=True)  # e.g. TRX-8821 / INV-2026-001
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="payment_transactions",
    )
    amount_uzs = models.DecimalField(max_digits=14, decimal_places=2)
    direction = models.CharField(max_length=8, choices=Direction.choices, default=Direction.IN)
    method = models.CharField(max_length=24, choices=Method.choices, default=Method.CLICK)
    status = models.CharField(max_length=24, choices=Status.choices, default=Status.SUCCESS)
    description = models.CharField(max_length=200, blank=True, default="")
    idempotency_key = models.CharField(max_length=128, unique=True, null=True, blank=True)
    external_tx_id = models.CharField(max_length=128, blank=True, default="", db_index=True)
    paid_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "finance_payment_transaction"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["student", "-created_at"]),
        ]
        constraints = [
            models.CheckConstraint(
                condition=Q(amount_uzs__gt=0),
                name="chk_payment_amount_positive",
            )
        ]

    def save(self, *args, **kwargs):
        if not self.reference_code:
            prefix = "TRX" if self.direction == self.Direction.IN else "INV"
            for _ in range(10):
                candidate = f"{prefix}-{uuid.uuid4().hex[:6].upper()}"
                if not PaymentTransaction.objects.filter(reference_code=candidate).exists():
                    self.reference_code = candidate
                    break
            else:
                self.reference_code = f"{prefix}-{uuid.uuid4().hex[:10].upper()}"
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.reference_code} ({self.amount_uzs} UZS)"
