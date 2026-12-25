from django.urls import path

from apps.communication.views import (
    ChatDirectRoomView,
    ChatMessageEditView,
    ChatMessageListCreateView,
    ChatMessagePinView,
    ChatRoomListView,
    ChatRoomMarkReadView,
    GlobalSearchView,
    NotificationDetailView,
    NotificationListClearView,
    NotificationMarkAllReadView,
    NotificationUnreadCountView,
    SupportTicketListCreateView,
)

urlpatterns = [
    path("chat/rooms/", ChatRoomListView.as_view(), name="chat-rooms"),
    path("chat/rooms/direct/", ChatDirectRoomView.as_view(), name="chat-direct-room"),
    path("chat/rooms/<uuid:room_id>/messages/", ChatMessageListCreateView.as_view(), name="chat-messages"),
    path("chat/rooms/<uuid:room_id>/read/", ChatRoomMarkReadView.as_view(), name="chat-mark-read"),
    path("chat/messages/<uuid:message_id>/", ChatMessageEditView.as_view(), name="chat-message-edit"),
    path("chat/messages/<uuid:message_id>/pin/", ChatMessagePinView.as_view(), name="chat-message-pin"),
    path("notifications/", NotificationListClearView.as_view(), name="notifications-list-clear"),
    path("notifications/unread-count/", NotificationUnreadCountView.as_view(), name="notifications-unread"),
    path("notifications/mark-all-read/", NotificationMarkAllReadView.as_view(), name="notifications-mark-all-read"),
    path("notifications/<uuid:notification_id>/", NotificationDetailView.as_view(), name="notifications-detail"),
    path("support/tickets/", SupportTicketListCreateView.as_view(), name="support-tickets"),
    path("search/", GlobalSearchView.as_view(), name="global-search"),
]
