"""Production hardening settings."""

from django.core.exceptions import ImproperlyConfigured

from .base import *  # noqa: F403

DEBUG = False
ENABLE_SWAGGER = _env_bool("ENABLE_SWAGGER", False)  # noqa: F405

if not SECRET_KEY or SECRET_KEY == "unsafe-dev-secret-key" or len(SECRET_KEY) < 32:  # noqa: F405
    raise ImproperlyConfigured(
        "DJANGO_SECRET_KEY must be set to a strong secret (>= 32 chars) in production."
    )

if not ALLOWED_HOSTS or set(ALLOWED_HOSTS).issubset({"localhost", "127.0.0.1"}):  # noqa: F405
    raise ImproperlyConfigured(
        "DJANGO_ALLOWED_HOSTS must include production hostnames."
    )

if SMS_BACKEND == "apps.core.sms.ConsoleSMSBackend" and not _env_bool("ALLOW_CONSOLE_SMS", False):  # noqa: F405
    raise ImproperlyConfigured(
        "ConsoleSMSBackend logs plaintext OTP codes. Configure a real SMS_BACKEND in production "
        "or explicitly set ALLOW_CONSOLE_SMS=True."
    )

# Fail closed for cache-backed rate limiting in production.
CACHES["default"]["OPTIONS"]["IGNORE_EXCEPTIONS"] = False  # noqa: F405

SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SECURE_SSL_REDIRECT = True
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_HSTS_SECONDS = 31536000
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = "DENY"
