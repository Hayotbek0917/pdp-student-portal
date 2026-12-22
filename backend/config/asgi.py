"""ASGI entrypoint supporting HTTP and authenticated WebSocket connections."""

import os
from pathlib import Path

from channels.routing import ProtocolTypeRouter, URLRouter
from channels.security.websocket import AllowedHostsOriginValidator
from django.core.asgi import get_asgi_application
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent.parent / ".env")
env = os.getenv("DJANGO_ENV", "local").lower()
_SETTINGS_MAP = {
    "prod": "config.settings.production",
    "production": "config.settings.production",
    "test": "config.settings.test",
}
os.environ.setdefault("DJANGO_SETTINGS_MODULE", _SETTINGS_MAP.get(env, "config.settings.local"))

# Initialize Django ASGI application before importing Channels routing/models.
django_asgi_app = get_asgi_application()

from apps.communication.middleware import JWTAuthMiddlewareStack  # noqa: E402
from apps.communication.routing import websocket_urlpatterns  # noqa: E402

application = ProtocolTypeRouter(
    {
        "http": django_asgi_app,
        "websocket": AllowedHostsOriginValidator(
            JWTAuthMiddlewareStack(URLRouter(websocket_urlpatterns))
        ),
    }
)
