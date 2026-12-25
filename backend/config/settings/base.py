import os
from datetime import timedelta
from pathlib import Path

import dj_database_url
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent.parent
load_dotenv(BASE_DIR / ".env")


def _env_bool(key: str, default: bool = False) -> bool:
    return os.getenv(key, str(default)).strip().lower() in {"1", "true", "yes", "on"}


def _env_list(key: str, default: str = "") -> list[str]:
    raw = os.getenv(key, default)
    return [item.strip() for item in raw.split(",") if item.strip()]


SECRET_KEY = os.getenv("DJANGO_SECRET_KEY", "unsafe-dev-secret-key")
DEBUG = _env_bool("DJANGO_DEBUG", False)
ENABLE_SWAGGER = _env_bool("ENABLE_SWAGGER", DEBUG)
ALLOWED_HOSTS = _env_list("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1")
TRUSTED_PROXY_COUNT = max(0, int(os.getenv("TRUSTED_PROXY_COUNT", "0")))

# ---------------------------------------------------------------------------
# Applications
# ---------------------------------------------------------------------------
DJANGO_APPS = [
    "daphne",
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
]

THIRD_PARTY_APPS = [
    "corsheaders",
    "rest_framework",
    "rest_framework_simplejwt",
    "rest_framework_simplejwt.token_blacklist",
    "django_filters",
    "drf_spectacular",
    "channels",
]

LOCAL_APPS = [
    "apps.core",
    "apps.users",
    "apps.academics",
    "apps.assessments",
    "apps.gamification",
    "apps.content",
    "apps.finance",
    "apps.communication",
]

INSTALLED_APPS = DJANGO_APPS + THIRD_PARTY_APPS + LOCAL_APPS

# ---------------------------------------------------------------------------
# Middleware
# ---------------------------------------------------------------------------
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.locale.LocaleMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    "apps.core.middleware.RequestLanguageMiddleware",
]

ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"
ASGI_APPLICATION = "config.asgi.application"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

# ---------------------------------------------------------------------------
# Database (PostgreSQL)
# ---------------------------------------------------------------------------
DATABASE_URL = os.getenv("DATABASE_URL")
if DATABASE_URL:
    DATABASES = {
        "default": dj_database_url.parse(
            DATABASE_URL,
            conn_max_age=60,
            conn_health_checks=True,
        )
    }
else:
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.postgresql",
            "NAME": os.environ.get("POSTGRES_DB", "pdp_student_portal"),
            "USER": os.environ.get("POSTGRES_USER", "postgres"),
            "PASSWORD": os.environ.get("POSTGRES_PASSWORD", "postgres"),
            "HOST": os.environ.get("POSTGRES_HOST", "127.0.0.1"),
            "PORT": os.environ.get("POSTGRES_PORT", "5432"),
            "CONN_MAX_AGE": 60,
            "CONN_HEALTH_CHECKS": True,
            "OPTIONS": {
                "connect_timeout": 5,
            },
        }
    }

# ---------------------------------------------------------------------------
# Cache & Channels (Redis)
# ---------------------------------------------------------------------------
REDIS_URL = os.getenv("REDIS_URL", "redis://127.0.0.1:6379/0")
CHANNEL_REDIS_URL = os.getenv("CHANNEL_REDIS_URL", "redis://127.0.0.1:6379/1")
USE_INMEMORY_CHANNELS = _env_bool("USE_INMEMORY_CHANNELS", False)

CACHE_IGNORE_EXCEPTIONS = _env_bool("CACHE_IGNORE_EXCEPTIONS", DEBUG)
CACHES = {
    "default": {
        "BACKEND": "django_redis.cache.RedisCache",
        "LOCATION": REDIS_URL,
        "OPTIONS": {
            "CLIENT_CLASS": "django_redis.client.DefaultClient",
            "IGNORE_EXCEPTIONS": CACHE_IGNORE_EXCEPTIONS,
        },
        "KEY_PREFIX": "pdp_portal",
    }
}

if USE_INMEMORY_CHANNELS:
    CHANNEL_LAYERS = {
        "default": {
            "BACKEND": "channels.layers.InMemoryChannelLayer",
        }
    }
else:
    CHANNEL_LAYERS = {
        "default": {
            "BACKEND": "channels_redis.core.RedisChannelLayer",
            "CONFIG": {
                "hosts": [CHANNEL_REDIS_URL],
                "capacity": 1500,
                "expiry": 10,
            },
        }
    }

# ---------------------------------------------------------------------------
# Authentication & Passwords
# ---------------------------------------------------------------------------
AUTH_USER_MODEL = "users.User"

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator", "OPTIONS": {"min_length": 8}},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

# ---------------------------------------------------------------------------
# Internationalization & Timezone
# ---------------------------------------------------------------------------
LANGUAGE_CODE = "uz"
LANGUAGES = [
    ("uz", "O'zbekcha"),
    ("ru", "Русский"),
    ("en", "English"),
]
TIME_ZONE = os.getenv("DJANGO_TIME_ZONE", "Asia/Tashkent")
USE_I18N = True
USE_TZ = True

# ---------------------------------------------------------------------------
# Static & Media Files
# ---------------------------------------------------------------------------
STATIC_URL = os.getenv("STATIC_URL", "/static/")
STATIC_ROOT = BASE_DIR / "staticfiles"
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage"},
}

MEDIA_URL = os.getenv("MEDIA_URL", "/media/")
MEDIA_ROOT = BASE_DIR / "media"

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# ---------------------------------------------------------------------------
# CORS & CSRF
# ---------------------------------------------------------------------------
CORS_ALLOWED_ORIGINS = _env_list(
    "CORS_ALLOWED_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173",
)
CORS_ALLOW_CREDENTIALS = True
CSRF_TRUSTED_ORIGINS = _env_list(
    "CSRF_TRUSTED_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173",
)

# ---------------------------------------------------------------------------
# Django REST Framework
# ---------------------------------------------------------------------------
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "apps.users.authentication.SessionTrackedJWTAuthentication",
    ),
    "DEFAULT_PERMISSION_CLASSES": (
        "rest_framework.permissions.IsAuthenticated",
    ),
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    "DEFAULT_PAGINATION_CLASS": "apps.core.pagination.StandardPagination",
    "PAGE_SIZE": 10,
    "DEFAULT_FILTER_BACKENDS": (
        "django_filters.rest_framework.DjangoFilterBackend",
        "rest_framework.filters.SearchFilter",
        "rest_framework.filters.OrderingFilter",
    ),
    "EXCEPTION_HANDLER": "apps.core.exceptions.custom_exception_handler",
    "DEFAULT_THROTTLE_CLASSES": (
        "rest_framework.throttling.AnonRateThrottle",
        "rest_framework.throttling.UserRateThrottle",
    ),
    "DEFAULT_THROTTLE_RATES": {
        "anon": "60/min",
        "user": "240/min",
        "login": "10/min",
        "otp_request": "5/min",
        "otp_verify": "10/min",
        "password_reset": "10/min",
        "token_refresh": "30/min",
    },
    "NUM_PROXIES": TRUSTED_PROXY_COUNT if TRUSTED_PROXY_COUNT > 0 else None,
    "DEFAULT_RENDERER_CLASSES": (
        "rest_framework.renderers.JSONRenderer",
    ),
}

# ---------------------------------------------------------------------------
# SimpleJWT
# ---------------------------------------------------------------------------
SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=int(os.getenv("JWT_ACCESS_TOKEN_MINUTES", "60"))),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=int(os.getenv("JWT_REFRESH_TOKEN_DAYS", "14"))),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": True,
    "UPDATE_LAST_LOGIN": True,
    "ALGORITHM": "HS256",
    "AUTH_HEADER_TYPES": ("Bearer",),
    "USER_ID_FIELD": "id",
    "USER_ID_CLAIM": "user_id",
}

OTP_CODE_LENGTH = int(os.getenv("OTP_CODE_LENGTH", "6"))
OTP_TTL_SECONDS = int(os.getenv("OTP_TTL_SECONDS", "300"))
OTP_RESEND_COOLDOWN_SECONDS = int(os.getenv("OTP_RESEND_COOLDOWN_SECONDS", "30"))
OTP_MAX_ATTEMPTS = int(os.getenv("OTP_MAX_ATTEMPTS", "5"))
SMS_BACKEND = os.getenv("SMS_BACKEND", "apps.core.sms.ConsoleSMSBackend")
SMS_API_KEY = os.getenv("SMS_API_KEY", "")

# Upload limits (bytes)
MAX_LESSON_VIDEO_BYTES = int(os.getenv("MAX_LESSON_VIDEO_MB", "2048")) * 1024 * 1024
MAX_MATERIAL_FILE_BYTES = int(os.getenv("MAX_MATERIAL_FILE_MB", "100")) * 1024 * 1024
MAX_CHAT_ATTACHMENT_BYTES = int(os.getenv("MAX_CHAT_ATTACHMENT_MB", "5")) * 1024 * 1024

# Gamification anti-abuse
MINIGAME_DAILY_PLAY_LIMIT = int(os.getenv("MINIGAME_DAILY_PLAY_LIMIT", "10"))

# Payment webhook HMAC verification
PAYMENT_WEBHOOK_SECRET = os.getenv("PAYMENT_WEBHOOK_SECRET", "")



SPECTACULAR_SETTINGS = {
    "TITLE": "PDP Student Portal API",
    "VERSION": "1.0.0",
    "SERVE_INCLUDE_SCHEMA": False,
    "COMPONENT_SPLIT_REQUEST": True,
    "SCHEMA_PATH_PREFIX": r"/api/v[0-9]",
    "SORT_OPERATIONS": False,
    "ENUM_NAME_OVERRIDES": {
        "LessonStatusEnum": "apps.academics.models.LessonProgress.Status",
        "HomeworkStatusEnum": "apps.academics.models.HomeworkSubmission.Status",
        "AttendanceStatusEnum": "apps.academics.models.AttendanceRecord.Status",
        "ExtraLessonStatusEnum": "apps.academics.models.ExtraLessonBooking.Status",
        "NotificationTypeEnum": "apps.communication.models.Notification.NotificationType",
        "SupportTopicEnum": "apps.communication.models.SupportTicket.Topic",
        "PaymentDirectionEnum": "apps.finance.models.PaymentTransaction.Direction",
        "PaymentMethodEnum": "apps.finance.models.PaymentTransaction.Method",
    },
    "TAGS": [
        {"name": "System", "description": "Health checks and global portal search."},
        {"name": "Auth & Sessions", "description": "Phone/password login, JWT refresh/logout, OTP password recovery, and active device sessions."},
        {"name": "Dashboard", "description": "Aggregated student dashboard payload matching the portal home screen."},
        {"name": "Profile & Settings", "description": "Student profile, avatar upload, personal info, password change, and certificates."},
        {"name": "Academics & Lessons", "description": "Student modules, lessons, and lesson progress status transitions."},
        {"name": "Homework & Tasks", "description": "Homework assignments, file submissions, and external coding/practice tasks."},
        {"name": "Grades & Attendance", "description": "Monthly attendance stats, average grades, and group gradebook table."},
        {"name": "Lesson Booking", "description": "Mentor/support teacher 30-minute slot availability, extra-lesson booking, and history."},
        {"name": "Coins & Mini-Games", "description": "Coin wallet balance, transaction ledger, and mini-game play/rewards."},
        {"name": "Leaderboard", "description": "Group, branch, and global rankings computed via PostgreSQL window functions."},
        {"name": "Shop & Orders", "description": "PDP merch catalog, categories, sizes, and atomic coin-based checkout."},
        {"name": "Library", "description": "Books, podcasts, and video resources with stock status and detail views."},
        {"name": "Events", "description": "Free tech events, masterclasses, conferences, and atomic ticket registration."},
        {"name": "Vacancies", "description": "Infinite-scroll job & internship listings for PDP students."},
        {"name": "Referrals (Invite Friend)", "description": "Friend invitations, referral reward tiers, and bonus tracking."},
        {"name": "Payments & Billing", "description": "UZS balance, Click/Payme/Uzum top-ups, transaction history, and invoices."},
        {"name": "Chat", "description": "Chat rooms, message history, unread counters, and real-time WebSocket pairing."},
        {"name": "Notifications", "description": "In-app notifications list, read/delete actions, and real-time push sync."},
        {"name": "Support", "description": "Student support tickets submitted from the global Support modal."},
        {"name": "Mock & Trial Exams", "description": "Student mock exam modules, attempts, and interview Q&A bank."},
        {"name": "Teacher Dashboard & Groups", "description": "Teacher KPIs, today's schedule, assigned groups, and student rosters."},
        {"name": "Teacher Lessons & Materials", "description": "Video lesson uploads, curriculum materials, and lesson status management."},
        {"name": "Teacher Schedule & Bookings", "description": "Weekly schedule slots CRUD and extra-lesson booking actions."},
        {"name": "Teacher Tasks & Grading", "description": "Homework & coding problem CRUD, submission review, grading, and coin rewards."},
        {"name": "Teacher Attendance & Parents", "description": "Bulk attendance tracking, gradebook updates, parent contacts, and SMS/notifications."},
        {"name": "Teacher Mock & Trial Exams", "description": "Manage mock exam modules/questions, attempts review, and trial interview bank."},
        {"name": "Teacher Settings & Search", "description": "Teacher profile, settings, and global teacher search."},
    ],
    "SWAGGER_UI_SETTINGS": {
        "deepLinking": True,
        "persistAuthorization": True,
        "displayRequestDuration": True,
        "filter": True,
        "docExpansion": "none",
        "tryItOutEnabled": True,
    },
    "APPEND_COMPONENTS": {
        "securitySchemes": {
            "BearerAuth": {
                "type": "http",
                "scheme": "bearer",
                "bearerFormat": "JWT",
                "description": "Enter your JWT access token (obtained from `/api/v1/auth/login/`).",
            }
        }
    },
    "SECURITY": [{"BearerAuth": []}],
}

# ---------------------------------------------------------------------------
# Logging
# ---------------------------------------------------------------------------
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "verbose": {
            "format": "[{asctime}] {levelname} {name} ({module}:{lineno}) — {message}",
            "style": "{",
        },
    },
    "handlers": {
        "console": {
            "class": "logging.StreamHandler",
            "formatter": "verbose",
        },
    },
    "root": {
        "handlers": ["console"],
        "level": LOG_LEVEL,
    },
    "loggers": {
        "django.request": {"handlers": ["console"], "level": "WARNING", "propagate": False},
        "apps": {"handlers": ["console"], "level": LOG_LEVEL, "propagate": False},
    },
}
