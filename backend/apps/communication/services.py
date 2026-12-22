import logging
from datetime import UTC, datetime

from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.db import transaction
from django.db.models import Count, OuterRef, Q, Subquery, Value
from django.db.models.functions import Coalesce
from django.utils import timezone

from apps.academics.models import Homework, Lesson
from apps.communication.models import (
    ChatMessage,
    ChatParticipant,
    ChatRoom,
    Notification,
    SupportTicket,
)
from apps.content.models import Event, LibraryResource, Vacancy
from apps.core.exceptions import DomainError
from apps.users.models import User
from apps.users.selectors import get_student_profile

logger = logging.getLogger(__name__)


def _broadcast_to_group(group_name: str, event: dict) -> None:
    try:
        channel_layer = get_channel_layer()
        if channel_layer is not None:
            async_to_sync(channel_layer.group_send)(group_name, event)
    except Exception as exc:
        logger.warning("Channel broadcast failed (%s): %s", group_name, exc)


def push_user_notification(
    *,
    user_id: str,
    title: str,
    description: str,
    notif_type: str = Notification.NotificationType.INFO,
    action_url: str = "",
) -> Notification:
    notif = Notification.objects.create(
        recipient_id=user_id,
        title=title,
        description=description,
        notif_type=notif_type,
        action_url=action_url,
    )
    unread_count = Notification.objects.filter(recipient_id=user_id, is_read=False).count()
    _broadcast_to_group(
        f"notifications_{user_id}",
        {
            "type": "notification.new",
            "notification": {
                "id": str(notif.id),
                "title": notif.title,
                "description": notif.description,
                "type": notif.notif_type,
                "isRead": notif.is_read,
                "time": "Hozir",
                "created_at": notif.created_at.isoformat(),
                "action_url": notif.action_url,
            },
            "unread_count": unread_count,
        },
    )
    return notif


def get_chat_rooms_for_user(user: User, *, search: str | None = None) -> list[dict]:
    latest_msg_qs = ChatMessage.objects.filter(room=OuterRef("pk")).order_by("-created_at")
    rooms_qs = (
        ChatRoom.objects.filter(participants=user)
        .annotate(
            last_text=Subquery(latest_msg_qs.values("text")[:1]),
            last_time=Subquery(latest_msg_qs.values("created_at")[:1]),
        )
        .prefetch_related("participants")
        .order_by("-updated_at")
    )
    if search:
        clean_search = search.strip()
        if clean_search:
            rooms_qs = rooms_qs.filter(
                Q(title__icontains=clean_search)
                | (Q(room_type=ChatRoom.RoomType.DIRECT) & Q(participants__full_name__icontains=clean_search))
            ).distinct()

    rooms = list(rooms_qs)
    epoch = datetime(1970, 1, 1, tzinfo=UTC)
    unread_by_room = dict(
        ChatParticipant.objects.filter(user=user, room__in=rooms)
        .annotate(
            unread=Count(
                "room__messages",
                filter=Q(
                    room__messages__created_at__gt=Coalesce("last_read_at", Value(epoch)),
                )
                & ~Q(room__messages__sender=user),
            )
        )
        .values_list("room_id", "unread")
    )

    results = []
    for room in rooms:
        unread_count = unread_by_room.get(room.id, 0)

        display_name = room.title
        avatar = room.avatar_url
        if room.room_type == ChatRoom.RoomType.DIRECT:
            other = next((p for p in room.participants.all() if p.id != user.id), None)
            if other:
                display_name = other.full_name

        last_dt = timezone.localtime(room.last_time) if room.last_time else None
        results.append(
            {
                "id": str(room.id),
                "name": display_name,
                "room_type": room.room_type,
                "subtitle": room.last_text or "Suhbatni boshlang",
                "time": last_dt.strftime("%H:%M") if last_dt else "",
                "date": last_dt.strftime("%Y-%m-%d") if last_dt else "",
                "avatar": avatar,
                "unread": unread_count,
                "isRead": unread_count == 0,
                "is_online": True,
            }
        )
    return results


@transaction.atomic
def get_room_messages_and_mark_read(*, user: User, room_id: str) -> list[dict]:
    participant = ChatParticipant.objects.filter(room_id=room_id, user=user).first()
    if not participant:
        raise DomainError("Suhbat topilmadi yoki ruxsat yo'q.", code="chat_not_found", status_code=404)

    mark_room_read(user=user, room_id=room_id)
    messages = (
        ChatMessage.objects.select_related("sender")
        .filter(room_id=room_id)
        .order_by("created_at")
    )
    return [
        {
            "id": str(msg.id),
            "sender": "me" if msg.sender_id == user.id else "them",
            "sender_id": str(msg.sender_id),
            "sender_name": msg.sender.full_name,
            "text": msg.text,
            "time": timezone.localtime(msg.created_at).strftime("%H:%M"),
            "created_at": msg.created_at.isoformat(),
        }
        for msg in messages
    ]


@transaction.atomic
def mark_room_read(*, user: User, room_id: str) -> None:
    participant = ChatParticipant.objects.filter(room_id=room_id, user=user).first()
    if not participant:
        raise DomainError("Suhbat topilmadi.", code="chat_not_found", status_code=404)
    now = timezone.now()
    participant.last_read_at = now
    participant.save(update_fields=["last_read_at", "updated_at"])
    ChatMessage.objects.filter(room_id=room_id, is_read=False).exclude(sender=user).update(is_read=True)

    transaction.on_commit(
        lambda: _broadcast_to_group(
            f"chat_{room_id}",
            {
                "type": "chat.read",
                "room_id": str(room_id),
                "reader_id": str(user.id),
            },
        )
    )


@transaction.atomic
def send_chat_message(*, user: User, room_id: str, text: str) -> ChatMessage:
    clean_text = (text or "").strip()
    if not clean_text:
        raise DomainError("Xabar matni bo'sh bo'lishi mumkin emas.", code="empty_message")
    if len(clean_text) > 4000:
        raise DomainError("Xabar matni 4000 belgidan oshmasligi kerak.", code="message_too_long")

    participant = ChatParticipant.objects.select_related("room").filter(room_id=room_id, user=user).first()
    if not participant:
        raise DomainError("Suhbatga xabar yuborish huquqingiz yo'q.", code="chat_forbidden", status_code=403)

    msg = ChatMessage.objects.create(room=participant.room, sender=user, text=clean_text)
    ChatRoom.objects.filter(pk=participant.room_id).update(updated_at=timezone.now())
    participant.last_read_at = timezone.now()
    participant.save(update_fields=["last_read_at", "updated_at"])

    payload = {
        "id": str(msg.id),
        "room_id": str(room_id),
        "sender_id": str(user.id),
        "sender_name": user.full_name,
        "text": msg.text,
        "time": timezone.localtime(msg.created_at).strftime("%H:%M"),
        "created_at": msg.created_at.isoformat(),
    }

    other_ids = list(
        ChatParticipant.objects.filter(room_id=room_id)
        .exclude(user=user)
        .values_list("user_id", flat=True)
    )

    def _after_commit():
        _broadcast_to_group(f"chat_{room_id}", {"type": "chat.message", "message": payload})
        for uid in other_ids:
            push_user_notification(
                user_id=str(uid),
                title=f"Yangi xabar: {user.full_name}",
                description=clean_text[:120],
                notif_type=Notification.NotificationType.INFO,
                action_url="/chat",
            )

    transaction.on_commit(_after_commit)
    return msg


def create_support_ticket(*, user: User, topic: str, message: str) -> SupportTicket:
    return SupportTicket.objects.create(
        student=user,
        topic=topic,
        message=message.strip(),
    )


def list_user_notifications(user: User):
    return Notification.objects.filter(recipient=user)


def get_unread_notification_count(user: User) -> int:
    return Notification.objects.filter(recipient=user, is_read=False).count()


def _emit_unread_count(user_id: str, count: int) -> None:
    _broadcast_to_group(
        f"notifications_{user_id}",
        {"type": "notification.unread_count", "unread_count": count},
    )


@transaction.atomic
def mark_notification_read(*, user: User, notification_id) -> Notification:
    notif = Notification.objects.select_for_update().filter(id=notification_id, recipient=user).first()
    if not notif:
        raise DomainError("Bildirishnoma topilmadi.", code="notification_not_found", status_code=404)
    if not notif.is_read:
        notif.is_read = True
        notif.save(update_fields=["is_read", "updated_at"])
        unread = get_unread_notification_count(user)
        transaction.on_commit(lambda: _emit_unread_count(str(user.id), unread))
    return notif


@transaction.atomic
def mark_all_notifications_read(*, user: User) -> int:
    Notification.objects.filter(recipient=user, is_read=False).update(is_read=True)
    transaction.on_commit(lambda: _emit_unread_count(str(user.id), 0))
    return 0


@transaction.atomic
def delete_notification(*, user: User, notification_id) -> None:
    deleted, _ = Notification.objects.filter(id=notification_id, recipient=user).delete()
    if not deleted:
        raise DomainError("Bildirishnoma topilmadi.", code="notification_not_found", status_code=404)
    unread = get_unread_notification_count(user)
    transaction.on_commit(lambda: _emit_unread_count(str(user.id), unread))


@transaction.atomic
def clear_notifications(*, user: User) -> None:
    Notification.objects.filter(recipient=user).delete()
    transaction.on_commit(lambda: _emit_unread_count(str(user.id), 0))


def global_portal_search(user: User, *, query: str) -> dict:
    q = (query or "").strip()
    if not q:
        return {"lessons": [], "homeworks": [], "library": [], "events": [], "vacancies": []}

    profile = get_student_profile(user)
    lessons = (
        list(
            Lesson.objects.filter(
                module__course=profile.group.course,
                title__icontains=q,
            ).values("id", "title", "subtitle")[:5]
        )
        if profile.group
        else []
    )
    homeworks = (
        list(
            Homework.objects.filter(
                group=profile.group,
                title__icontains=q,
            ).values("id", "title", "subject")[:5]
        )
        if profile.group
        else []
    )
    library = list(
        LibraryResource.objects.filter(Q(title__icontains=q) | Q(author__icontains=q)).values(
            "id", "title", "author", "resource_type"
        )[:5]
    )
    events = list(
        Event.objects.filter(is_active=True, title__icontains=q).values("id", "title", "ticket_code")[:5]
    )
    vacancies = list(
        Vacancy.objects.filter(is_active=True).filter(
            Q(title__icontains=q) | Q(company__icontains=q)
        ).values("id", "title", "company")[:5]
    )
    return {
        "lessons": lessons,
        "homeworks": homeworks,
        "library": library,
        "events": events,
        "vacancies": vacancies,
    }
