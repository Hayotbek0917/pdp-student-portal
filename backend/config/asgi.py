"""ASGI entrypoint supporting HTTP and authenticated WebSocket connections."""

import os
from pathlib import Path

from channels.routing import ProtocolTypeRouter, URLRouter
from channels.security.websocket import AllowedHostsOriginValidator, OriginValidator
from django.conf import settings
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

ws_app = JWTAuthMiddlewareStack(URLRouter(websocket_urlpatterns))
cors_origins = list(getattr(settings, "CORS_ALLOWED_ORIGINS", []) or [])
if cors_origins:
    allowed_origins = list(dict.fromkeys(cors_origins))
    for host in getattr(settings, "ALLOWED_HOSTS", []) or []:
        if host and host != "*" and not host.startswith("."):
            if settings.DEBUG:
                allowed_origins.extend([f"http://{host}", f"https://{host}"])
            else:
                allowed_origins.append(f"https://{host}")
    origin_guarded_ws = OriginValidator(ws_app, list(dict.fromkeys(allowed_origins)))
else:
    origin_guarded_ws = AllowedHostsOriginValidator(ws_app)

application = ProtocolTypeRouter(
    {
        "http": django_asgi_app,
        "websocket": origin_guarded_ws,
    }
)
