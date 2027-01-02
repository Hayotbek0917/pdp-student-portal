import logging
from datetime import UTC, datetime
from pathlib import Path

from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.core.cache import cache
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
from apps.users.constants import UserRole
from apps.users.models import User
from apps.users.selectors import get_student_profile

logger = logging.getLogger(__name__)


def _is_online(user_id) -> bool:
    try:
        return bool(cache.get(f"ws_online:{user_id}"))
    except Exception:
        return False


def _serialize_message(msg: ChatMessage, *, viewer_id, request=None) -> dict:
    attachment = None
    if msg.attachment:
        url = request.build_absolute_uri(msg.attachment.url) if request else msg.attachment.url
        attachment = {
            "name": msg.attachment_name or msg.attachment.name.split("/")[-1],
            "size": msg.attachment_size,
            "type": msg.attachment_type,
            "url": url,
            "is_image": (msg.attachment_type or "").startswith("image/"),
        }
    return {
        "id": str(msg.id),
        "room_id": str(msg.room_id),
        "sender": "me" if msg.sender_id == viewer_id else "them",
        "sender_id": str(msg.sender_id),
        "sender_name": msg.sender.full_name,
        "text": msg.text,
        "attachment": attachment,
        "is_pinned": msg.is_pinned,
        "edited_at": msg.edited_at.isoformat() if msg.edited_at else None,
        "time": timezone.localtime(msg.created_at).strftime("%H:%M"),
        "created_at": msg.created_at.isoformat(),
    }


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
        is_online = False
        if room.room_type == ChatRoom.RoomType.DIRECT:
            other = next((p for p in room.participants.all() if p.id != user.id), None)
            if other:
                display_name = other.full_name
                if not avatar and other.avatar:
                    avatar = other.avatar.url
                is_online = _is_online(other.id)
        else:
            is_online = any(_is_online(p.id) for p in room.participants.all() if p.id != user.id)

        last_dt = timezone.localtime(room.last_time) if room.last_time else None
        subtitle = room.last_text or ("Fayl yuborildi" if last_dt else "Suhbatni boshlang")
        results.append(
            {
                "id": str(room.id),
                "name": display_name,
                "room_type": room.room_type,
                "subtitle": subtitle,
                "time": last_dt.strftime("%H:%M") if last_dt else "",
                "date": last_dt.strftime("%Y-%m-%d") if last_dt else "",
                "avatar": avatar,
                "unread": unread_count,
                "isRead": unread_count == 0,
                "is_online": is_online,
            }
        )
    return results


def _can_users_direct_chat(user: User, target: User) -> bool:
    """Enforce portal relationship policy for 1:1 direct chat creation."""
    if user.is_superuser or target.is_superuser:
        return True
    staff_roles = {UserRole.DIRECTOR, UserRole.ADMIN}
    if user.role in staff_roles or target.role in staff_roles:
        return True

    from apps.academics.models import Group
    from apps.users.models import StudentProfile

    teacher_roles = {UserRole.MAIN_TEACHER, UserRole.SUPPORT_TEACHER}
    # Teacher ↔ teacher allowed
    if user.role in teacher_roles and target.role in teacher_roles:
        return True
    # Student ↔ student (same group) or student ↔ own group's teacher
    if user.role == UserRole.STUDENT:
        sp = StudentProfile.objects.select_related("group").filter(user=user).first()
        if not sp or not sp.group_id:
            return False
        if target.role == UserRole.STUDENT:
            return StudentProfile.objects.filter(user=target, group_id=sp.group_id).exists()
        if target.role in teacher_roles:
            return target.id in {sp.group.main_teacher_id, sp.group.support_teacher_id}
        return False
    # Teacher ↔ student in one of their active groups
    if user.role in teacher_roles and target.role == UserRole.STUDENT:
        return Group.objects.filter(
            is_active=True,
            students__user=target,
        ).filter(Q(main_teacher=user) | Q(support_teacher=user)).exists()
    return False


@transaction.atomic
def get_or_create_direct_room(*, user: User, target_user_id: str) -> ChatRoom:
    """Create or return an existing direct chat room between two authorized portal users."""
    if str(user.id) == str(target_user_id):
        raise DomainError("O'zingiz bilan shaxsiy chat ochib bo'lmaydi.", code="self_chat")
    target = User.objects.filter(id=target_user_id, is_active=True).first()
    if not target:
        raise DomainError("Foydalanuvchi topilmadi.", code="user_not_found", status_code=404)
    if not _can_users_direct_chat(user, target):
        raise DomainError("Bu foydalanuvchi bilan shaxsiy chat ochish huquqingiz yo'q.", code="chat_forbidden", status_code=403)

    # Lock both user rows in deterministic order to avoid duplicate direct rooms on races.
    ordered_ids = sorted([str(user.id), str(target.id)])
    list(User.objects.select_for_update().filter(id__in=ordered_ids).order_by("id"))

    existing = (
        ChatRoom.objects.filter(room_type=ChatRoom.RoomType.DIRECT, participants=user)
        .filter(participants=target)
        .first()
    )
    if existing:
        return existing

    room = ChatRoom.objects.create(
        title=f"{user.full_name} & {target.full_name}",
        room_type=ChatRoom.RoomType.DIRECT,
    )
    ChatParticipant.objects.create(room=room, user=user)
    ChatParticipant.objects.create(room=room, user=target)
    return room


@transaction.atomic
def get_room_messages_and_mark_read(
    *,
    user: User,
    room_id: str,
    limit: int = 200,
    request=None,
) -> list[dict]:
    if not ChatRoom.objects.filter(id=room_id).exists():
        raise DomainError("Suhbat topilmadi.", code="chat_not_found", status_code=404)
    participant = ChatParticipant.objects.filter(room_id=room_id, user=user).first()
    if not participant:
        raise DomainError("Bu suhbatga kirish huquqingiz yo'q.", code="chat_forbidden", status_code=403)

    mark_room_read(user=user, room_id=room_id)
    safe_limit = max(1, min(500, limit))
    messages = list(
        ChatMessage.objects.select_related("sender")
        .filter(room_id=room_id)
        .order_by("-created_at")[:safe_limit]
    )
    messages.reverse()
    return [_serialize_message(msg, viewer_id=user.id, request=request) for msg in messages]


@transaction.atomic
def mark_room_read(*, user: User, room_id: str) -> None:
    if not ChatRoom.objects.filter(id=room_id).exists():
        raise DomainError("Suhbat topilmadi.", code="chat_not_found", status_code=404)
    participant = ChatParticipant.objects.filter(room_id=room_id, user=user).first()
    if not participant:
        raise DomainError("Bu suhbatga kirish huquqingiz yo'q.", code="chat_forbidden", status_code=403)
    now = timezone.now()
    participant.last_read_at = now
    participant.save(update_fields=["last_read_at", "updated_at"])

    # Only flip global `is_read` on 1:1 direct rooms; group rooms rely on per-user `last_read_at`.
    room_type = ChatRoom.objects.filter(id=room_id).values_list("room_type", flat=True).first()
    if room_type == ChatRoom.RoomType.DIRECT:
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
def send_chat_message(
    *,
    user: User,
    room_id: str,
    text: str = "",
    attachment=None,
    request=None,
) -> ChatMessage:
    clean_text = (text or "").strip()
    if not clean_text and attachment is None:
        raise DomainError("Xabar matni yoki fayl kiritilishi shart.", code="empty_message")
    if len(clean_text) > 4000:
        raise DomainError("Xabar matni 4000 belgidan oshmasligi kerak.", code="message_too_long")

    if not ChatRoom.objects.filter(id=room_id).exists():
        raise DomainError("Suhbat topilmadi.", code="chat_not_found", status_code=404)
    participant = ChatParticipant.objects.select_related("room").filter(room_id=room_id, user=user).first()
    if not participant:
        raise DomainError("Suhbatga xabar yuborish huquqingiz yo'q.", code="chat_forbidden", status_code=403)

    msg = ChatMessage.objects.create(
        room=participant.room,
        sender=user,
        text=clean_text,
        attachment=attachment,
        attachment_name=Path(getattr(attachment, "name", "") or "").name[:255] if attachment else "",
        attachment_size=getattr(attachment, "size", 0) if attachment else 0,
        attachment_type=getattr(attachment, "content_type", "") or "" if attachment else "",
    )
    ChatRoom.objects.filter(pk=participant.room_id).update(updated_at=timezone.now())
    participant.last_read_at = timezone.now()
    participant.save(update_fields=["last_read_at", "updated_at"])

    payload = _serialize_message(msg, viewer_id=user.id, request=request)
    other_users = list(
        User.objects.filter(chat_memberships__room_id=room_id)
        .exclude(id=user.id)
        .values_list("id", "role")
    )

    def _after_commit():
        _broadcast_to_group(f"chat_{room_id}", {"type": "chat.message", "message": payload})
        for uid, role in other_users:
            url = "/teacher/notifications" if role in {UserRole.MAIN_TEACHER, UserRole.SUPPORT_TEACHER} else "/chat"
            push_user_notification(
                user_id=str(uid),
                title=f"Yangi xabar: {user.full_name}",
                description=(clean_text or "Fayl yuborildi")[:120],
                notif_type=Notification.NotificationType.INFO,
                action_url=url,
            )

    transaction.on_commit(_after_commit)
    return msg


@transaction.atomic
def edit_chat_message(*, user: User, message_id: str, text: str, request=None) -> ChatMessage:
    clean_text = (text or "").strip()
    if not clean_text:
        raise DomainError("Xabar matni bo'sh bo'lishi mumkin emas.", code="empty_message")
    if len(clean_text) > 4000:
        raise DomainError("Xabar matni 4000 belgidan oshmasligi kerak.", code="message_too_long")

    msg = ChatMessage.objects.select_for_update().select_related("sender").filter(id=message_id).first()
    if not msg:
        raise DomainError("Xabar topilmadi.", code="message_not_found", status_code=404)
    if not ChatParticipant.objects.filter(room_id=msg.room_id, user=user).exists():
        raise DomainError("Bu suhbatga kirish huquqingiz yo'q.", code="chat_forbidden", status_code=403)
    if msg.sender_id != user.id:
        raise DomainError("Faqat o'z xabaringizni tahrirlashingiz mumkin.", code="message_forbidden", status_code=403)

    msg.text = clean_text
    msg.edited_at = timezone.now()
    msg.save(update_fields=["text", "edited_at", "updated_at"])

    payload = _serialize_message(msg, viewer_id=user.id, request=request)
    transaction.on_commit(
        lambda: _broadcast_to_group(f"chat_{msg.room_id}", {"type": "chat.edit", "message": payload})
    )
    return msg


@transaction.atomic
def toggle_pin_message(*, user: User, message_id: str) -> dict:
    msg = ChatMessage.objects.select_for_update().select_related("room").filter(id=message_id).first()
    if not msg:
        raise DomainError("Xabar topilmadi.", code="message_not_found", status_code=404)
    if not ChatParticipant.objects.filter(room_id=msg.room_id, user=user).exists():
        raise DomainError("Suhbatga a'zo emassiz.", code="chat_forbidden", status_code=403)
    if (
        msg.room.room_type == ChatRoom.RoomType.GROUP
        and user.role == UserRole.STUDENT
        and not user.is_superuser
        and msg.sender_id != user.id
    ):
        raise DomainError(
            "Guruh chatida boshqalarning xabarini faqat o'qituvchi pin qila oladi.",
            code="pin_forbidden",
            status_code=403,
        )

    msg.is_pinned = not msg.is_pinned
    msg.pinned_by = user if msg.is_pinned else None
    msg.save(update_fields=["is_pinned", "pinned_by", "updated_at"])

    payload = {
        "room_id": str(msg.room_id),
        "message_id": str(msg.id),
        "is_pinned": msg.is_pinned,
        "pinned_by": str(user.id) if msg.is_pinned else None,
    }
    transaction.on_commit(
        lambda: _broadcast_to_group(f"chat_{msg.room_id}", {"type": "chat.pin", "payload": payload})
    )
    return payload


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
                is_published=True,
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
