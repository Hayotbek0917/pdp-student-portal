"""Shared abstract models and localization helpers."""

import uuid

from django.db import models


class TimeStampedModel(models.Model):
    """Abstract base model with indexed creation and update timestamps."""

    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class UUIDTimeStampedModel(TimeStampedModel):
    """Abstract base model using UUID primary keys and timestamps."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    class Meta:
        abstract = True


def resolve_localized(obj: object, field_prefix: str, lang: str = "uz") -> str:
    """Resolve `<field_prefix>_<lang>` with deterministic fallback (`uz` -> `en` -> `ru`)."""
    normalized = "en" if lang == "eng" else lang
    order = [normalized, "uz", "en", "ru"]
    for code in dict.fromkeys(order):
        val = getattr(obj, f"{field_prefix}_{code}", None)
        if val:
            return str(val)
    return ""
