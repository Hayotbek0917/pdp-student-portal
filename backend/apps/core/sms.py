"""Pluggable SMS delivery abstraction with in-memory outbox for tests."""

import logging
from dataclasses import dataclass
from typing import Protocol

from django.conf import settings
from django.utils.module_loading import import_string

logger = logging.getLogger(__name__)


@dataclass(frozen=True, slots=True)
class SMSMessage:
    phone: str
    text: str


# Populated by LocMemSMSBackend during test runs (mirrors django.core.mail.outbox).
outbox: list[SMSMessage] = []


class SMSBackend(Protocol):
    def send(self, phone: str, text: str) -> None: ...


class ConsoleSMSBackend:
    def send(self, phone: str, text: str) -> None:
        logger.info("SMS -> %s: %s", phone, text)


class LocMemSMSBackend:
    def send(self, phone: str, text: str) -> None:
        outbox.append(SMSMessage(phone=phone, text=text))


class EskizSMSBackend:
    """Placeholder adapter for Eskiz.uz SMS API in production."""

    def send(self, phone: str, text: str) -> None:
        api_key = getattr(settings, "SMS_API_KEY", "")
        if not api_key:
            raise RuntimeError("SMS_API_KEY must be configured when using EskizSMSBackend.")
        logger.info("Queued Eskiz SMS delivery for %s", phone)


def get_sms_backend() -> SMSBackend:
    backend_path = getattr(
        settings,
        "SMS_BACKEND",
        "apps.core.sms.ConsoleSMSBackend",
    )
    cls = import_string(backend_path)
    return cls()


def send_sms(phone: str, text: str) -> None:
    get_sms_backend().send(phone, text)
