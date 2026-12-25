"""Transactional services for Event registration."""

from django.db import IntegrityError, transaction
from django.utils import timezone

from apps.communication.services import push_user_notification
from apps.content.models import Event, EventRegistration
from apps.core.exceptions import ConflictError, DomainError
from apps.users.models import User


@transaction.atomic
def register_for_event(*, user: User, event_id: int) -> EventRegistration:
    event = Event.objects.select_for_update().filter(id=event_id, is_active=True).first()
    if not event:
        raise DomainError("Tadbir topilmadi.", code="event_not_found", status_code=404)

    if not event.is_free:
        raise DomainError(
            "Ushbu tadbir pullik. Ro'yxatdan o'tish uchun to'lov talab qilinadi.",
            code="event_payment_required",
            status_code=402,
        )

    if event.event_date < timezone.localdate():
        raise DomainError(
            "O'tib ketgan tadbirga ro'yxatdan o'tib bo'lmaydi.",
            code="event_ended",
        )

    current_count = EventRegistration.objects.filter(event=event).count()
    if current_count >= event.capacity:
        raise ConflictError("Tadbir uchun barcha o'rinlar band qilingan.")

    try:
        registration = EventRegistration.objects.create(event=event, student=user)
    except IntegrityError as exc:
        raise ConflictError("Siz ushbu tadbirga allaqachon ro'yxatdan o'tgansiz.") from exc

    transaction.on_commit(
        lambda: push_user_notification(
            user_id=str(user.id),
            title="Tadbirga ro'yxatdan o'tildi",
            description=f"{event.title} ({event.ticket_code}) uchun joyingiz tasdiqlandi!",
            notif_type="success",
        )
    )
    return registration
