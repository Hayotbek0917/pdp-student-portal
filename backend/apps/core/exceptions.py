"""Domain exceptions and uniform DRF error envelope handler."""

from typing import Any

from django.core.exceptions import ValidationError as DjangoValidationError
from django.http import Http404
from rest_framework import status
from rest_framework.exceptions import APIException
from rest_framework.exceptions import ValidationError as DRFValidationError
from rest_framework.response import Response
from rest_framework.views import exception_handler


class DomainError(APIException):
    """Base business-rule exception raised from the service layer."""

    status_code = status.HTTP_400_BAD_REQUEST
    default_code = "domain_error"
    default_detail = "Amalni bajarib bo'lmadi."

    def __init__(
        self,
        message: str | None = None,
        *,
        code: str | None = None,
        status_code: int | None = None,
        details: Any = None,
    ) -> None:
        self.status_code = status_code or self.status_code
        self.error_code = code or self.default_code
        self.details = details
        super().__init__(detail=message or self.default_detail, code=self.error_code)


class ConflictError(DomainError):
    status_code = status.HTTP_409_CONFLICT
    default_code = "conflict"
    default_detail = "Resurs holati bilan ziddiyat yuz berdi."


class InsufficientBalanceError(DomainError):
    status_code = status.HTTP_400_BAD_REQUEST
    default_code = "insufficient_balance"
    default_detail = "Balansda yetarli mablag' yoki tanga mavjud emas."


class OutOfStockError(DomainError):
    status_code = status.HTTP_400_BAD_REQUEST
    default_code = "out_of_stock"
    default_detail = "Mahsulot omborda tugagan."


class BookingConflictError(ConflictError):
    default_code = "booking_slot_taken"
    default_detail = "Tanlangan vaqt oralig'i allaqachon band qilingan."


class OTPRateLimitError(DomainError):
    status_code = status.HTTP_429_TOO_MANY_REQUESTS
    default_code = "otp_cooldown"
    default_detail = "Kod qayta yuborish uchun biroz kuting."


class OTPVerificationError(DomainError):
    status_code = status.HTTP_400_BAD_REQUEST
    default_code = "otp_invalid"
    default_detail = "Tasdiqlash kodi noto'g'ri yoki muddati tugagan."


def _extract_error_message(data: Any) -> str:
    if isinstance(data, dict):
        if "detail" in data:
            return str(data["detail"])
        for val in data.values():
            return _extract_error_message(val)
    if isinstance(data, list) and data:
        return _extract_error_message(data[0])
    return str(data)


def custom_exception_handler(exc: Exception, context: dict[str, Any]) -> Response | None:
    """Wrap all DRF and domain errors into `{success: false, error: {code, message, details}}`."""
    if isinstance(exc, DjangoValidationError):
        detail = exc.message_dict if hasattr(exc, "message_dict") else exc.messages
        exc = DRFValidationError(detail=detail)
    elif isinstance(exc, Http404):
        exc = DomainError("So'ralgan ma'lumot topilmadi.", code="not_found", status_code=404)

    response = exception_handler(exc, context)
    if response is None:
        return None

    if isinstance(exc, DomainError):
        payload = {
            "success": False,
            "error": {
                "code": exc.error_code,
                "message": str(exc.detail),
                "details": exc.details,
            },
        }
    else:
        default_code = getattr(exc, "default_code", "api_error")
        if isinstance(exc, DRFValidationError):
            default_code = "validation_error"
        payload = {
            "success": False,
            "error": {
                "code": str(default_code),
                "message": _extract_error_message(response.data),
                "details": response.data if isinstance(response.data, (dict, list)) else None,
            },
        }

    response.data = payload
    return response
