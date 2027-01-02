from drf_spectacular.utils import OpenApiParameter, OpenApiResponse, OpenApiTypes, extend_schema
from rest_framework import status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.communication import services
from apps.communication.models import SupportTicket
from apps.communication.serializers import (
    ChatMessageSerializer,
    ChatRoomListSerializer,
    DirectRoomCreateSerializer,
    GlobalSearchResponseSerializer,
    NotificationSerializer,
    SendMessageSerializer,
    SupportTicketCreateSerializer,
    SupportTicketSerializer,
)
from apps.core.permissions import IsStudent


class ChatRoomListView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Chat"],
        summary="List Chat Rooms",
        description="Returns active chat rooms with last message preview and unread counts. Real-time events arrive on `ws/chat/<room_id>/?token=<jwt>`.",
        parameters=[
            OpenApiParameter("search", OpenApiTypes.STR, description="Filter chats by title"),
        ],
        responses={200: ChatRoomListSerializer(many=True)},
    )
    def get(self, request):
        rooms = services.get_chat_rooms_for_user(request.user, search=request.GET.get("search"))
        return Response(ChatRoomListSerializer(rooms, many=True).data)


class ChatDirectRoomView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Chat"],
        summary="Open or Create Direct Chat Room",
        description="Creates or retrieves a 1:1 direct room with a mentor or student.",
        request=DirectRoomCreateSerializer,
        responses={200: dict},
    )
    def post(self, request):
        serializer = DirectRoomCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        room = services.get_or_create_direct_room(
            user=request.user,
            target_user_id=str(serializer.validated_data["user_id"]),
        )
        return Response({"id": str(room.id), "title": room.title, "room_type": room.room_type})


class ChatMessageListCreateView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    @extend_schema(
        tags=["Chat"],
        summary="Get Room Messages",
        description="Returns chronological messages in the room (capped at `limit`, default 200) and advances the caller's read cursor.",
        parameters=[OpenApiParameter("limit", OpenApiTypes.INT, description="Max messages (1..500)")],
        responses={200: ChatMessageSerializer(many=True)},
    )
    def get(self, request, room_id):
        raw_limit = request.GET.get("limit", "200")
        limit = int(raw_limit) if raw_limit.isdigit() else 200
        messages = services.get_room_messages_and_mark_read(
            user=request.user,
            room_id=str(room_id),
            limit=limit,
            request=request,
        )
        return Response(ChatMessageSerializer(messages, many=True).data)

    @extend_schema(
        tags=["Chat"],
        summary="Send Chat Message (Text or Attachment)",
        description="Persists a message (optional attachment up to 5 MB) and broadcasts `message.new` to connected WebSocket peers.",
        request=SendMessageSerializer,
        responses={201: ChatMessageSerializer},
    )
    def post(self, request, room_id):
        serializer = SendMessageSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        msg = services.send_chat_message(
            user=request.user,
            room_id=str(room_id),
            text=serializer.validated_data.get("text", ""),
            attachment=serializer.validated_data.get("attachment"),
            request=request,
        )
        return Response(
            services._serialize_message(msg, viewer_id=request.user.id, request=request),
            status=status.HTTP_201_CREATED,
        )


class ChatMessageEditView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Chat"],
        summary="Edit Own Chat Message",
        request=SendMessageSerializer,
        responses={200: ChatMessageSerializer},
    )
    def patch(self, request, message_id):
        text = request.data.get("text", "")
        msg = services.edit_chat_message(
            user=request.user,
            message_id=str(message_id),
            text=text if isinstance(text, str) else "",
            request=request,
        )
        return Response(services._serialize_message(msg, viewer_id=request.user.id, request=request))


class ChatMessagePinView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Chat"],
        summary="Toggle Pin on Chat Message",
        request=None,
        responses={200: dict},
    )
    def post(self, request, message_id):
        return Response(services.toggle_pin_message(user=request.user, message_id=str(message_id)))


class ChatRoomMarkReadView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Chat"],
        summary="Mark Room as Read",
        description="Marks unread messages in the room as read and notifies participants over WebSocket.",
        request=None,
        responses={200: dict},
    )
    def post(self, request, room_id):
        services.mark_room_read(user=request.user, room_id=str(room_id))
        return Response({"status": "ok"})


class NotificationListClearView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Notifications"],
        summary="List Notifications",
        description="Returns notifications ordered newest-first. Live updates stream over `ws/notifications/?token=<jwt>`.",
        responses={200: NotificationSerializer(many=True)},
    )
    def get(self, request):
        qs = services.list_user_notifications(request.user)
        return Response(NotificationSerializer(qs, many=True).data)

    @extend_schema(
        tags=["Notifications"],
        operation_id="notifications_clear_all",
        summary="Clear All Notifications",
        description="Deletes all notifications for the current user and resets unread counter.",
        responses={204: OpenApiResponse(description="Cleared")},
    )
    def delete(self, request):
        services.clear_notifications(user=request.user)
        return Response(status=status.HTTP_204_NO_CONTENT)


class NotificationUnreadCountView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Notifications"],
        summary="Get Unread Notification Count",
        description="Returns the current unread notification count.",
        responses={200: dict},
    )
    def get(self, request):
        return Response({"unread_count": services.get_unread_notification_count(request.user)})


class NotificationMarkAllReadView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Notifications"],
        summary="Mark All Notifications as Read",
        description="Marks all unread notifications as read and syncs `unread_count: 0` over WebSocket.",
        request=None,
        responses={200: dict},
    )
    def post(self, request):
        unread_count = services.mark_all_notifications_read(user=request.user)
        return Response({"unread_count": unread_count})


class NotificationDetailView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Notifications"],
        summary="Mark Notification as Read",
        request=None,
        responses={200: NotificationSerializer},
    )
    def post(self, request, notification_id):
        notif = services.mark_notification_read(user=request.user, notification_id=notification_id)
        return Response(NotificationSerializer(notif).data)

    @extend_schema(
        tags=["Notifications"],
        operation_id="notifications_delete",
        summary="Delete Notification",
        responses={204: OpenApiResponse(description="Deleted")},
    )
    def delete(self, request, notification_id):
        services.delete_notification(user=request.user, notification_id=notification_id)
        return Response(status=status.HTTP_204_NO_CONTENT)


class SupportTicketListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Support"],
        summary="List Support Tickets",
        description="Returns support tickets submitted by the authenticated student.",
        responses={200: SupportTicketSerializer(many=True)},
    )
    def get(self, request):
        tickets = SupportTicket.objects.filter(student=request.user)
        return Response(SupportTicketSerializer(tickets, many=True).data)

    @extend_schema(
        tags=["Support"],
        summary="Create Support Ticket",
        description="Submits a feedback, bug report, or general support inquiry.",
        request=SupportTicketCreateSerializer,
        responses={201: SupportTicketSerializer},
    )
    def post(self, request):
        serializer = SupportTicketCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        ticket = services.create_support_ticket(
            user=request.user,
            topic=serializer.validated_data["topic"],
            message=serializer.validated_data["message"],
        )
        return Response(SupportTicketSerializer(ticket).data, status=status.HTTP_201_CREATED)


class GlobalSearchView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["System"],
        summary="Global Portal Search",
        description="Searches across lessons, homeworks, library resources, events, and vacancies.",
        parameters=[
            OpenApiParameter("q", OpenApiTypes.STR, required=True, description="Search query"),
        ],
        responses={200: GlobalSearchResponseSerializer},
    )
    def get(self, request):
        data = services.global_portal_search(request.user, query=request.GET.get("q", ""))
        return Response(GlobalSearchResponseSerializer(data).data)
