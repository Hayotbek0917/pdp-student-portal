"""Django Channels WebSocket consumers for real-time Chat, Presence, and Notifications."""

import json
import uuid

from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncWebsocketConsumer
from django.core.cache import cache

from apps.communication.models import ChatParticipant, Notification
from apps.communication.services import (
    edit_chat_message,
    mark_room_read,
    send_chat_message,
    toggle_pin_message,
)
from apps.core.exceptions import DomainError

MAX_CHAT_MESSAGE_LENGTH = 4000
MAX_WS_FRAME_BYTES = 16384
WS_RATE_LIMIT_MAX_EVENTS = 30
WS_RATE_LIMIT_WINDOW_SECONDS = 10
PRESENCE_TTL_SECONDS = 120


def _ws_rate_ok(user_id) -> bool:
    key = f"ws_rl:{user_id}"
    try:
        count = cache.incr(key)
    except ValueError:
        cache.set(key, 1, timeout=WS_RATE_LIMIT_WINDOW_SECONDS)
        return True
    except Exception:
        return True
    return count <= WS_RATE_LIMIT_MAX_EVENTS


def _presence_key(user_id) -> str:
    return f"ws_online:{user_id}"


def _presence_count_key(user_id) -> str:
    return f"ws_online_count:{user_id}"


def is_user_online(user_id) -> bool:
    try:
        return bool(cache.get(_presence_key(user_id)))
    except Exception:
        return False


def _set_presence(user_id, online: bool) -> bool:
    """Refcounted presence so closing one tab/socket doesn't mark an active user offline."""
    try:
        pkey = _presence_key(user_id)
        ckey = _presence_count_key(user_id)
        if online:
            try:
                count = cache.incr(ckey)
            except ValueError:
                cache.set(ckey, 1, timeout=PRESENCE_TTL_SECONDS)
                count = 1
            else:
                cache.touch(ckey, PRESENCE_TTL_SECONDS)
            cache.set(pkey, "1", timeout=PRESENCE_TTL_SECONDS)
            return count == 1
        try:
            count = cache.decr(ckey)
        except ValueError:
            count = 0
        if count <= 0:
            cache.delete(ckey)
            cache.delete(pkey)
            return True
        cache.touch(ckey, PRESENCE_TTL_SECONDS)
        cache.set(pkey, "1", timeout=PRESENCE_TTL_SECONDS)
        return False
    except Exception:
        return False


def _touch_presence(user_id) -> None:
    try:
        cache.set(_presence_key(user_id), "1", timeout=PRESENCE_TTL_SECONDS)
        cache.touch(_presence_count_key(user_id), PRESENCE_TTL_SECONDS)
    except Exception:
        pass


class ChatConsumer(AsyncWebsocketConsumer):
    """Real-time chat room WebSocket (`ws/chat/<room_id>/`)."""

    async def connect(self):
        self._joined_group = False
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
        self._joined_group = True
        subprotocol = self.scope.get("ws_subprotocol")
        await self.accept(subprotocol=subprotocol) if subprotocol else await self.accept()
        _set_presence(user.id, True)
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                "type": "chat.presence",
                "user_id": str(user.id),
                "is_online": True,
            },
        )

    async def disconnect(self, close_code):
        if getattr(self, "_joined_group", False):
            user = self.scope.get("user")
            if user and user.is_authenticated:
                went_offline = _set_presence(user.id, False)
                if went_offline:
                    await self.channel_layer.group_send(
                        self.room_group_name,
                        {
                            "type": "chat.presence",
                            "user_id": str(user.id),
                            "is_online": False,
                        },
                    )
            await self.channel_layer.group_discard(self.room_group_name, self.channel_name)
            self._joined_group = False

    async def _send_error(self, code: str, message: str) -> None:
        await self.send(text_data=json.dumps({"type": "error", "code": code, "message": message}))

    async def receive(self, text_data=None, bytes_data=None):
        if not text_data:
            return
        if len(text_data.encode("utf-8")) > MAX_WS_FRAME_BYTES:
            await self._send_error("payload_too_large", "So'rov hajmi juda katta.")
            return
        try:
            data = json.loads(text_data)
        except json.JSONDecodeError:
            await self._send_error("invalid_json", "Invalid JSON payload")
            return

        if not isinstance(data, dict):
            await self._send_error("invalid_payload", "JSON payload obyekt bo'lishi kerak.")
            return

        event_type = data.get("type")
        user = self.scope["user"]
        _touch_presence(user.id)

        if event_type == "ping":
            await self.send(text_data=json.dumps({"type": "pong"}))
            return

        if not _ws_rate_ok(user.id):
            await self._send_error("rate_limited", "Juda ko'p so'rov yuborildi. Biroz kuting.")
            return

        if event_type == "message.send":
            raw_text = data.get("text")
            if not isinstance(raw_text, str):
                await self._send_error("invalid_message", "Xabar matni string bo'lishi kerak.")
                return
            text = raw_text.strip()
            if not text:
                await self._send_error("empty_message", "Xabar matni bo'sh bo'lishi mumkin emas.")
                return
            if len(text) > MAX_CHAT_MESSAGE_LENGTH:
                await self._send_error("message_too_long", "Xabar matni 4000 belgidan oshmasligi kerak.")
                return
            try:
                await database_sync_to_async(send_chat_message)(
                    user=user,
                    room_id=self.room_id,
                    text=text,
                )
            except DomainError as exc:
                await self._send_error(exc.error_code, str(exc.detail))
        elif event_type == "message.edit":
            msg_id = data.get("message_id")
            raw_text = data.get("text")
            if not isinstance(raw_text, str) or not msg_id:
                await self._send_error("invalid_payload", "message_id va text kiritilishi shart.")
                return
            try:
                await database_sync_to_async(edit_chat_message)(
                    user=user,
                    message_id=str(msg_id),
                    text=raw_text,
                )
            except DomainError as exc:
                await self._send_error(exc.error_code, str(exc.detail))
        elif event_type == "message.pin":
            msg_id = data.get("message_id")
            if not msg_id:
                await self._send_error("invalid_payload", "message_id kiritilishi shart.")
                return
            try:
                await database_sync_to_async(toggle_pin_message)(
                    user=user,
                    message_id=str(msg_id),
                )
            except DomainError as exc:
                await self._send_error(exc.error_code, str(exc.detail))
        elif event_type == "typing":
            if not await self._is_room_member(user.id, self.room_id):
                await self._send_error("chat_forbidden", "Suhbatga a'zo emassiz.")
                await self.close(code=4003)
                return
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
                await self._send_error(exc.error_code, str(exc.detail))
        else:
            await self._send_error("unknown_event", "Noto'g'ri hodisa turi.")

    async def chat_message(self, event):
        msg = dict(event["message"])
        current_user_id = str(self.scope["user"].id)
        msg["sender"] = "me" if msg.get("sender_id") == current_user_id else "them"
        await self.send(text_data=json.dumps({"type": "message.new", "message": msg}))

    async def chat_edit(self, event):
        msg = dict(event["message"])
        current_user_id = str(self.scope["user"].id)
        msg["sender"] = "me" if msg.get("sender_id") == current_user_id else "them"
        await self.send(text_data=json.dumps({"type": "message.edit", "message": msg}))

    async def chat_pin(self, event):
        await self.send(text_data=json.dumps({"type": "message.pin", **event["payload"]}))

    async def chat_presence(self, event):
        if event["user_id"] == str(self.scope["user"].id):
            return
        await self.send(
            text_data=json.dumps(
                {
                    "type": "presence.update",
                    "user_id": event["user_id"],
                    "is_online": event["is_online"],
                }
            )
        )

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
    """Real-time notification stream & unread counter (`ws/notifications/`)."""

    async def connect(self):
        self._joined_group = False
        user = self.scope.get("user")
        if not user or not user.is_authenticated:
            await self.close(code=4001)
            return

        self.group_name = f"notifications_{user.id}"
        await self.channel_layer.group_add(self.group_name, self.channel_name)
        self._joined_group = True
        subprotocol = self.scope.get("ws_subprotocol")
        await self.accept(subprotocol=subprotocol) if subprotocol else await self.accept()
        _set_presence(user.id, True)

        unread = await self._get_unread_count(user.id)
        await self.send(
            text_data=json.dumps({"type": "notification.unread_count", "unread_count": unread})
        )

    async def disconnect(self, close_code):
        if getattr(self, "_joined_group", False):
            user = self.scope.get("user")
            if user and user.is_authenticated:
                _set_presence(user.id, False)
            await self.channel_layer.group_discard(self.group_name, self.channel_name)
            self._joined_group = False

    async def receive(self, text_data=None, bytes_data=None):
        if not text_data or len(text_data.encode("utf-8")) > MAX_WS_FRAME_BYTES:
            return
        try:
            data = json.loads(text_data)
        except json.JSONDecodeError:
            return
        if not isinstance(data, dict):
            return

        _touch_presence(self.scope["user"].id)
        if data.get("type") == "ping":
            await self.send(text_data=json.dumps({"type": "pong"}))
        elif data.get("type") == "notification.mark_read" and data.get("id"):
            unread = await self._mark_one_read(self.scope["user"].id, data["id"])
            await self.channel_layer.group_send(
                self.group_name,
                {"type": "notification.unread_count", "unread_count": unread},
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
