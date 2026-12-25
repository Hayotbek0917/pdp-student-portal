"""Serializers for Chat, Notifications, Support Tickets, and Global Search."""

from django.core.validators import FileExtensionValidator
from django.utils import timezone
from rest_framework import serializers

from apps.communication.models import Notification, SupportTicket
from apps.core.validators import (
    ALLOWED_CHAT_EXTENSIONS,
    MAX_CHAT_ATTACHMENT_BYTES,
    validate_file_size,
)


class ChatRoomListSerializer(serializers.Serializer):
    id = serializers.UUIDField()
    name = serializers.CharField()
    room_type = serializers.CharField()
    subtitle = serializers.CharField()
    time = serializers.CharField()
    date = serializers.CharField()
    avatar = serializers.URLField(allow_blank=True)
    unread = serializers.IntegerField()
    isRead = serializers.BooleanField()
    is_online = serializers.BooleanField()


class ChatAttachmentSerializer(serializers.Serializer):
    name = serializers.CharField()
    size = serializers.IntegerField()
    type = serializers.CharField(allow_blank=True)
    url = serializers.CharField()
    is_image = serializers.BooleanField()


class ChatMessageSerializer(serializers.Serializer):
    id = serializers.UUIDField()
    room_id = serializers.UUIDField(required=False)
    sender = serializers.ChoiceField(choices=["me", "them"])
    sender_id = serializers.UUIDField()
    sender_name = serializers.CharField()
    text = serializers.CharField(allow_blank=True)
    attachment = ChatAttachmentSerializer(allow_null=True, required=False)
    is_pinned = serializers.BooleanField(default=False)
    edited_at = serializers.DateTimeField(allow_null=True, required=False)
    time = serializers.CharField()
    created_at = serializers.DateTimeField()


class SendMessageSerializer(serializers.Serializer):
    text = serializers.CharField(max_length=4000, required=False, allow_blank=True, default="")
    attachment = serializers.FileField(
        required=False,
        allow_null=True,
        validators=[
            FileExtensionValidator(allowed_extensions=ALLOWED_CHAT_EXTENSIONS),
            validate_file_size(MAX_CHAT_ATTACHMENT_BYTES),
        ],
    )

    def validate(self, attrs):
        if not (attrs.get("text") or "").strip() and attrs.get("attachment") is None:
            raise serializers.ValidationError("Xabar matni yoki fayl kiritilishi shart.")
        return attrs


class DirectRoomCreateSerializer(serializers.Serializer):
    user_id = serializers.UUIDField()


class NotificationSerializer(serializers.ModelSerializer):
    type = serializers.CharField(source="notif_type", read_only=True)
    isRead = serializers.BooleanField(source="is_read", read_only=True)
    time = serializers.SerializerMethodField()

    class Meta:
        model = Notification
        fields = ["id", "title", "description", "time", "isRead", "type", "action_url", "created_at"]

    def get_time(self, obj: Notification) -> str:
        return timezone.localtime(obj.created_at).strftime("%d.%m.%Y · %H:%M")


class SupportTicketCreateSerializer(serializers.Serializer):
    topic = serializers.ChoiceField(choices=SupportTicket.Topic.choices)
    message = serializers.CharField(max_length=1000)


class SupportTicketSerializer(serializers.ModelSerializer):
    class Meta:
        model = SupportTicket
        fields = ["id", "topic", "message", "status", "created_at"]


class GlobalSearchResponseSerializer(serializers.Serializer):
    lessons = serializers.ListField(child=serializers.DictField())
    homeworks = serializers.ListField(child=serializers.DictField())
    library = serializers.ListField(child=serializers.DictField())
    events = serializers.ListField(child=serializers.DictField())
    vacancies = serializers.ListField(child=serializers.DictField())
