"""WSGI entrypoint for synchronous deployments."""

import os
from pathlib import Path

from django.core.wsgi import get_wsgi_application
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent.parent / ".env")
env = os.getenv("DJANGO_ENV", "local").lower()
os.environ.setdefault(
    "DJANGO_SETTINGS_MODULE",
    "config.settings.production" if env in {"prod", "production"} else "config.settings.local",
)

application = get_wsgi_application()
