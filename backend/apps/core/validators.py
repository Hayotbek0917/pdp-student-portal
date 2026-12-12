import re

from django.core.exceptions import ValidationError

UZ_E164_REGEX = re.compile(r"^\+998\d{9}$")

MAX_AVATAR_BYTES = 5 * 1024 * 1024
MAX_HOMEWORK_FILE_BYTES = 20 * 1024 * 1024


def normalize_uz_phone(raw: str) -> str:
    digits = re.sub(r"\D", "", raw or "")
    if digits.startswith("998") and len(digits) >= 12:
        nine = digits[3:12]
    elif len(digits) == 9:
        nine = digits
    else:
        raise ValidationError(
            "Telefon raqam 9 ta raqamdan iborat bo'lishi kerak (+998 XX XXX XX XX).",
            code="invalid_phone",
        )
    normalized = f"+998{nine}"
    if not UZ_E164_REGEX.match(normalized):
        raise ValidationError("Noto'g'ri O'zbekiston telefon raqami.", code="invalid_phone")
    return normalized


def validate_uz_phone(value: str) -> None:
    if not UZ_E164_REGEX.match(value or ""):
        raise ValidationError(
            "Telefon raqam +998XXXXXXXXX formatida bo'lishi shart.",
            code="invalid_phone",
        )


def format_uz_phone(phone: str) -> str:
    digits = re.sub(r"\D", "", phone or "")
    if digits.startswith("998") and len(digits) == 12:
        d = digits[3:]
        return f"+998 {d[0:2]} {d[2:5]} {d[5:7]} {d[7:9]}"
    return phone


def validate_file_size(max_bytes: int):
    def _validator(file_obj) -> None:
        if file_obj and file_obj.size > max_bytes:
            limit_mb = max_bytes // (1024 * 1024)
            raise ValidationError(
                f"Fayl hajmi {limit_mb} MB dan oshmasligi kerak.",
                code="file_too_large",
            )

    return _validator
