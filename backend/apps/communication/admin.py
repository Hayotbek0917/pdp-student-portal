from django.contrib import admin

from apps.communication.models import (
    ChatMessage,
    ChatParticipant,
    ChatRoom,
    Notification,
    SupportTicket,
)


@admin.register(ChatRoom)
class ChatRoomAdmin(admin.ModelAdmin):
    list_display = ("title", "room_type", "updated_at")
    list_filter = ("room_type",)
    search_fields = ("title",)


@admin.register(ChatParticipant)
class ChatParticipantAdmin(admin.ModelAdmin):
    list_display = ("room", "user", "last_read_at")
    raw_id_fields = ("user",)


@admin.register(ChatMessage)
class ChatMessageAdmin(admin.ModelAdmin):
    list_display = ("room", "sender", "is_read", "created_at")
    list_filter = ("is_read",)
    raw_id_fields = ("sender",)


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ("recipient", "title", "notif_type", "is_read", "created_at")
    list_filter = ("notif_type", "is_read")
    search_fields = ("recipient__phone", "title")
    raw_id_fields = ("recipient",)


@admin.register(SupportTicket)
class SupportTicketAdmin(admin.ModelAdmin):
    list_display = ("student", "topic", "status", "created_at")
    list_filter = ("topic", "status")
    search_fields = ("student__phone", "message")
    raw_id_fields = ("student",)
