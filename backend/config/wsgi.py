"""WSGI entrypoint for synchronous deployments."""

import os
from pathlib import Path

from django.core.wsgi import get_wsgi_application
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent.parent / ".env")
env = os.getenv("DJANGO_ENV", "local").lower()
_SETTINGS_MAP = {
    "prod": "config.settings.production",
    "production": "config.settings.production",
    "test": "config.settings.test",
}
os.environ.setdefault("DJANGO_SETTINGS_MODULE", _SETTINGS_MAP.get(env, "config.settings.local"))

application = get_wsgi_application()
