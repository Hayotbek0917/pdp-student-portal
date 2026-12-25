"""Test settings — uses PostgreSQL (or SQLite fallback only if TEST_USE_SQLITE=1) and in-memory cache/channels."""

import os

from .base import *  # noqa: F403

DEBUG = False
ENABLE_SWAGGER = True
SMS_BACKEND = "apps.core.sms.LocMemSMSBackend"
if len(SECRET_KEY) < 32:  # noqa: F405
    SECRET_KEY = "test-only-insecure-secret-key-at-least-32-bytes-long!"
PAYMENT_WEBHOOK_SECRET = "test-payment-webhook-secret-key-at-least-32-bytes!"

DATABASES["default"]["CONN_MAX_AGE"] = 0  # noqa: F405

PASSWORD_HASHERS = [
    "django.contrib.auth.hashers.MD5PasswordHasher",
]

CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
        "LOCATION": "pdp-test-cache",
    }
}

CHANNEL_LAYERS = {
    "default": {
        "BACKEND": "channels.layers.InMemoryChannelLayer",
    }
}

REST_FRAMEWORK["DEFAULT_THROTTLE_RATES"] = {  # noqa: F405
    "anon": "1000/min",
    "user": "1000/min",
    "login": "1000/min",
    "otp_request": "1000/min",
    "otp_verify": "1000/min",
    "password_reset": "1000/min",
    "token_refresh": "1000/min",
}

if os.getenv("TEST_USE_SQLITE", "0") == "1":
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": ":memory:",
        }
    }
