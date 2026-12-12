"""Tests for WebSocket consumers (Chat & Notifications) and Swagger/OpenAPI endpoints."""

import pytest
from asgiref.sync import sync_to_async
from channels.testing import WebsocketCommunicator
from django.db import connections

from apps.communication.models import ChatRoom
from apps.communication.services import push_user_notification
from config.asgi import application

ORIGIN_HEADER = [(b"origin", b"http://localhost:5173")]


@pytest.mark.django_db(transaction=True)
@pytest.mark.asyncio
async def test_websocket_chat_and_notifications(seeded_data):
    from rest_framework.test import APIClient

    def _login_and_get_room():
        client = APIClient()
        res = client.post(
            "/api/v1/auth/login/",
            {"phone": "+998901234567", "password": "Password123!"},
            format="json",
        )
        token = res.data["access"]
        room = ChatRoom.objects.first()
        return token, str(room.id), str(seeded_data["student"].id)

    token, room_id, student_id = await sync_to_async(_login_and_get_room)()

    # 1. Unauthenticated WebSocket connection is rejected with 4001
    anon_comm = WebsocketCommunicator(
        application,
        f"/ws/chat/{room_id}/",
        headers=ORIGIN_HEADER,
    )
    connected, close_code = await anon_comm.connect()
    assert not connected
    assert close_code == 4001

    # 2. Authenticated Chat WebSocket connects, sends, and receives message.new
    chat_comm = WebsocketCommunicator(
        application,
        f"/ws/chat/{room_id}/?token={token}",
        headers=ORIGIN_HEADER,
    )
    connected, _ = await chat_comm.connect()
    assert connected

    await chat_comm.send_json_to({"type": "message.send", "text": "Salom WebSocket!"})
    event = await chat_comm.receive_json_from()
    assert event["type"] == "message.new"
    assert event["message"]["text"] == "Salom WebSocket!"
    assert event["message"]["sender"] == "me"
    await chat_comm.disconnect()

    # 3. Authenticated Notification WebSocket receives initial unread_count & live push
    notif_comm = WebsocketCommunicator(
        application,
        f"/ws/notifications/?token={token}",
        headers=ORIGIN_HEADER,
    )
    connected, _ = await notif_comm.connect()
    assert connected

    initial_evt = await notif_comm.receive_json_from()
    assert initial_evt["type"] == "notification.unread_count"

    await sync_to_async(push_user_notification)(
        user_id=student_id,
        title="Test Push",
        description="Real-time WebSocket alert",
        notif_type="info",
    )
    pushed_evt = await notif_comm.receive_json_from()
    assert pushed_evt["type"] == "notification.new"
    assert pushed_evt["notification"]["title"] == "Test Push"
    await notif_comm.disconnect()

    await sync_to_async(connections.close_all)()


@pytest.mark.django_db
def test_swagger_redoc_and_openapi_schema_endpoints(api_client):
    schema_res = api_client.get("/api/schema/")
    assert schema_res.status_code == 200

    docs_res = api_client.get("/api/docs/")
    assert docs_res.status_code == 200

    redoc_res = api_client.get("/api/redoc/")
    assert redoc_res.status_code == 200

    health_res = api_client.get("/api/v1/health/")
    assert health_res.status_code == 200
