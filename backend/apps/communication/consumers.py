"""Django Channels WebSocket consumers for real-time Chat and Notifications."""

import json
import uuid

from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncWebsocketConsumer

from apps.communication.models import ChatParticipant, Notification
from apps.communication.services import mark_room_read, send_chat_message
from apps.core.exceptions import DomainError

MAX_CHAT_MESSAGE_LENGTH = 4000


class ChatConsumer(AsyncWebsocketConsumer):
    """Real-time chat room WebSocket (`ws/chat/<room_id>/?token=<jwt>`)."""

    async def connect(self):
        user = self.scope.get("user")
        self.room_id = self.scope["url_route"]["kwargs"]["room_id"]
        self.room_group_name = f"chat_{self.room_id}"

        if not user or not user.is_authenticated:
            await self.close(code=4001)
            return

        try:
            uuid.UUID(str(self.room_id))
        except (ValueError, TypeError):
            await self.close(code=4000)
            return

        is_member = await self._is_room_member(user.id, self.room_id)
        if not is_member:
            await self.close(code=4003)
            return

        await self.channel_layer.group_add(self.room_group_name, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        if hasattr(self, "room_group_name"):
            await self.channel_layer.group_discard(self.room_group_name, self.channel_name)

    async def receive(self, text_data=None, bytes_data=None):
        if not text_data:
            return
        try:
            data = json.loads(text_data)
        except json.JSONDecodeError:
            await self.send(text_data=json.dumps({"type": "error", "message": "Invalid JSON payload"}))
            return

        event_type = data.get("type")
        user = self.scope["user"]

        if event_type == "message.send":
            text = (data.get("text") or "").strip()
            if not text:
                await self.send(
                    text_data=json.dumps({"type": "error", "code": "empty_message", "message": "Xabar matni bo'sh bo'lishi mumkin emas."})
                )
                return
            if len(text) > MAX_CHAT_MESSAGE_LENGTH:
                await self.send(
                    text_data=json.dumps(
                        {"type": "error", "code": "message_too_long", "message": "Xabar matni 4000 belgidan oshmasligi kerak."}
                    )
                )
                return
            try:
                await database_sync_to_async(send_chat_message)(
                    user=user,
                    room_id=self.room_id,
                    text=text,
                )
            except DomainError as exc:
                await self.send(
                    text_data=json.dumps({"type": "error", "code": exc.code, "message": exc.message})
                )
        elif event_type == "typing":
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    "type": "chat.typing",
                    "user_id": str(user.id),
                    "user_name": user.full_name,
                    "is_typing": bool(data.get("is_typing", False)),
                },
            )
        elif event_type == "message.read":
            try:
                await database_sync_to_async(mark_room_read)(user=user, room_id=self.room_id)
            except DomainError as exc:
                await self.send(
                    text_data=json.dumps({"type": "error", "code": exc.code, "message": exc.message})
                )
        else:
            await self.send(
                text_data=json.dumps({"type": "error", "code": "unknown_event", "message": "Noto'g'ri hodisa turi."})
            )

    async def chat_message(self, event):
        msg = dict(event["message"])
        current_user_id = str(self.scope["user"].id)
        msg["sender"] = "me" if msg.get("sender_id") == current_user_id else "them"
        await self.send(text_data=json.dumps({"type": "message.new", "message": msg}))

    async def chat_typing(self, event):
        if event["user_id"] == str(self.scope["user"].id):
            return
        await self.send(
            text_data=json.dumps(
                {
                    "type": "typing",
                    "user_id": event["user_id"],
                    "user_name": event["user_name"],
                    "is_typing": event["is_typing"],
                }
            )
        )

    async def chat_read(self, event):
        await self.send(
            text_data=json.dumps(
                {
                    "type": "message.read",
                    "room_id": event["room_id"],
                    "reader_id": event["reader_id"],
                }
            )
        )

    @database_sync_to_async
    def _is_room_member(self, user_id, room_id) -> bool:
        return ChatParticipant.objects.filter(user_id=user_id, room_id=room_id).exists()


class NotificationConsumer(AsyncWebsocketConsumer):
    """Real-time notification stream & unread counter (`ws/notifications/?token=<jwt>`)."""

    async def connect(self):
        user = self.scope.get("user")
        if not user or not user.is_authenticated:
            await self.close(code=4001)
            return

        self.group_name = f"notifications_{user.id}"
        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()

        unread = await self._get_unread_count(user.id)
        await self.send(
            text_data=json.dumps({"type": "notification.unread_count", "unread_count": unread})
        )

    async def disconnect(self, close_code):
        if hasattr(self, "group_name"):
            await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def receive(self, text_data=None, bytes_data=None):
        if not text_data:
            return
        try:
            data = json.loads(text_data)
        except json.JSONDecodeError:
            return

        if data.get("type") == "ping":
            await self.send(text_data=json.dumps({"type": "pong"}))
        elif data.get("type") == "notification.mark_read" and data.get("id"):
            unread = await self._mark_one_read(self.scope["user"].id, data["id"])
            await self.send(
                text_data=json.dumps({"type": "notification.unread_count", "unread_count": unread})
            )

    async def notification_new(self, event):
        await self.send(
            text_data=json.dumps(
                {
                    "type": "notification.new",
                    "notification": event["notification"],
                    "unread_count": event["unread_count"],
                }
            )
        )

    async def notification_unread_count(self, event):
        await self.send(
            text_data=json.dumps(
                {
                    "type": "notification.unread_count",
                    "unread_count": event["unread_count"],
                }
            )
        )

    @database_sync_to_async
    def _get_unread_count(self, user_id) -> int:
        return Notification.objects.filter(recipient_id=user_id, is_read=False).count()

    @database_sync_to_async
    def _mark_one_read(self, user_id, notif_id: str) -> int:
        try:
            parsed_id = uuid.UUID(str(notif_id))
        except (ValueError, TypeError):
            return Notification.objects.filter(recipient_id=user_id, is_read=False).count()
        Notification.objects.filter(id=parsed_id, recipient_id=user_id).update(is_read=True)
        return Notification.objects.filter(recipient_id=user_id, is_read=False).count()
