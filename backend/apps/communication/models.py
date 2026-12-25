"""Models for real-time Chat, Notifications, and Support Tickets."""

from django.conf import settings
from django.db import models
from django.utils import timezone

from apps.core.models import TimeStampedModel, UUIDTimeStampedModel
from apps.core.validators import upload_to_uuid


class ChatRoom(UUIDTimeStampedModel):
    """Chat conversation room (mentor, support, group, or direct)."""

    class RoomType(models.TextChoices):
        DIRECT = "direct", "Direct"
        GROUP = "group", "Group"
        SUPPORT = "support", "Support"

    title = models.CharField(max_length=150)
    room_type = models.CharField(max_length=16, choices=RoomType.choices, default=RoomType.DIRECT)
    group = models.ForeignKey(
        "academics.Group",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="chat_rooms",
    )
    avatar_url = models.URLField(blank=True, default="")
    participants = models.ManyToManyField(
        settings.AUTH_USER_MODEL,
        through="ChatParticipant",
        related_name="chat_rooms",
    )

    class Meta:
        db_table = "communication_chat_room"
        ordering = ["-updated_at"]

    def __str__(self) -> str:
        return self.title


class ChatParticipant(TimeStampedModel):
    """Room membership tracking per-user `last_read_at` cursor."""

    room = models.ForeignKey(ChatRoom, on_delete=models.CASCADE, related_name="memberships")
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="chat_memberships",
    )
    last_read_at = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = "communication_chat_participant"
        unique_together = [("room", "user")]


class ChatMessage(UUIDTimeStampedModel):
    """Individual chat message delivered via REST & WebSockets."""

    room = models.ForeignKey(ChatRoom, on_delete=models.CASCADE, related_name="messages")
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="sent_messages",
    )
    text = models.TextField(max_length=4000, blank=True, default="")
    attachment = models.FileField(upload_to=upload_to_uuid("chat/attachments"), blank=True, null=True)
    attachment_name = models.CharField(max_length=255, blank=True, default="")
    attachment_size = models.PositiveBigIntegerField(default=0)
    attachment_type = models.CharField(max_length=120, blank=True, default="")
    is_pinned = models.BooleanField(default=False, db_index=True)
    pinned_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="pinned_chat_messages",
    )
    edited_at = models.DateTimeField(null=True, blank=True)
    is_read = models.BooleanField(default=False)

    class Meta:
        db_table = "communication_chat_message"
        ordering = ["created_at"]
        indexes = [
            models.Index(fields=["room", "created_at"]),
        ]


class Notification(UUIDTimeStampedModel):
    """In-app notification synced with WebSocket `ws/notifications/`."""

    class NotificationType(models.TextChoices):
        SUCCESS = "success", "Success"
        WARNING = "warning", "Warning"
        INFO = "info", "Info"

    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications",
    )
    title = models.CharField(max_length=180)
    description = models.TextField()
    notif_type = models.CharField(
        max_length=16,
        choices=NotificationType.choices,
        default=NotificationType.INFO,
    )
    is_read = models.BooleanField(default=False, db_index=True)
    action_url = models.CharField(max_length=255, blank=True, default="")

    class Meta:
        db_table = "communication_notification"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["recipient", "is_read", "-created_at"]),
        ]


class SupportTicket(UUIDTimeStampedModel):
    """Student feedback / bug report submitted from SupportModal."""

    class Topic(models.TextChoices):
        SUGGESTION = "suggestion", "Taklif"
        BUG = "bug", "Texnik xatolik"
        OTHER = "other", "Boshqa"

    class Status(models.TextChoices):
        OPEN = "open", "Ochiq"
        IN_PROGRESS = "in_progress", "Ko'rib chiqilmoqda"
        RESOLVED = "resolved", "Hal qilindi"

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="support_tickets",
    )
    topic = models.CharField(max_length=24, choices=Topic.choices)
    message = models.TextField(max_length=1000)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.OPEN)

    class Meta:
        db_table = "communication_support_ticket"
        ordering = ["-created_at"]
