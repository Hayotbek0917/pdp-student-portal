import re
import uuid
from pathlib import Path
from urllib.parse import urlparse

from django.core.exceptions import ValidationError
from django.utils.deconstruct import deconstructible

UZ_E164_REGEX = re.compile(r"^\+998\d{9}$")

MAX_AVATAR_BYTES = 5 * 1024 * 1024
MAX_HOMEWORK_FILE_BYTES = 20 * 1024 * 1024
MAX_CHAT_ATTACHMENT_BYTES = 5 * 1024 * 1024
MAX_MATERIAL_FILE_BYTES = 100 * 1024 * 1024
MAX_LESSON_VIDEO_BYTES = 2 * 1024 * 1024 * 1024

ALLOWED_VIDEO_EXTENSIONS = ["mp4", "mov", "mkv", "webm"]
ALLOWED_MATERIAL_EXTENSIONS = ["pdf", "doc", "docx", "ppt", "pptx", "xls", "xlsx", "txt", "zip", "mp4", "mov", "mkv", "webm", "jpg", "jpeg", "png"]
ALLOWED_CHAT_EXTENSIONS = ["jpg", "jpeg", "png", "webp", "gif", "pdf", "txt", "doc", "docx", "zip"]


def normalize_uz_phone(raw: str) -> str:
    digits = re.sub(r"\D", "", raw or "")
    if digits.startswith("998") and len(digits) == 12:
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
            if max_bytes >= 1024 * 1024:
                limit_mb = max_bytes // (1024 * 1024)
                msg = f"Fayl hajmi {limit_mb} MB dan oshmasligi kerak."
            else:
                limit_kb = max_bytes // 1024
                msg = f"Fayl hajmi {limit_kb} KB dan oshmasligi kerak."
            raise ValidationError(msg, code="file_too_large")

    return _validator


def validate_http_url(value: str) -> None:
    if not value:
        return
    parsed = urlparse(value)
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        raise ValidationError(
            "Faqat http:// yoki https:// havolalarga ruxsat beriladi.",
            code="invalid_url_scheme",
        )


def extract_youtube_id(url: str) -> str | None:
    """Extract 11-char YouTube video ID from common youtube/youtu.be URLs."""
    if not url:
        return None
    patterns = [
        r"(?:youtube\.com/watch\?v=|youtu\.be/|youtube\.com/embed/)([A-Za-z0-9_-]{11})",
    ]
    for pattern in patterns:
        match = re.search(pattern, url)
        if match:
            return match.group(1)
    return None


@deconstructible
class UUIDUploadPath:
    """Migration-serializable callable generating safe UUID-based media upload paths."""

    def __init__(self, subdir: str) -> None:
        self.subdir = subdir.strip("/")

    def __call__(self, instance, filename: str) -> str:
        ext = Path(filename or "").suffix.lower()
        return f"{self.subdir}/{uuid.uuid4().hex}{ext}"

    def __eq__(self, other: object) -> bool:
        return isinstance(other, UUIDUploadPath) and self.subdir == other.subdir


def upload_to_uuid(subdir: str) -> UUIDUploadPath:
    return UUIDUploadPath(subdir)
