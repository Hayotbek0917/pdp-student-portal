"""Serializers for Chat, Notifications, Support Tickets, and Global Search."""

from django.utils import timezone
from rest_framework import serializers

from apps.communication.models import Notification, SupportTicket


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


class ChatMessageSerializer(serializers.Serializer):
    id = serializers.UUIDField()
    sender = serializers.ChoiceField(choices=["me", "them"])
    sender_id = serializers.UUIDField()
    sender_name = serializers.CharField()
    text = serializers.CharField()
    time = serializers.CharField()
    created_at = serializers.DateTimeField()


class SendMessageSerializer(serializers.Serializer):
    text = serializers.CharField(max_length=4000)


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
