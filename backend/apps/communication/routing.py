"""WebSocket URL routing for Channels."""

from django.urls import re_path

from apps.communication.consumers import ChatConsumer, NotificationConsumer

websocket_urlpatterns = [
    re_path(
        r"^ws/chat/(?P<room_id>[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/$",
        ChatConsumer.as_asgi(),
    ),
    re_path(r"^ws/notifications/$", NotificationConsumer.as_asgi()),
]
