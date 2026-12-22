"""Transactional business services for lessons, homework submissions, and extra-lesson bookings."""

from datetime import date, datetime

from django.db import IntegrityError, transaction
from django.db.models import Q
from django.utils import timezone

from apps.academics.models import (
    ExtraLessonBooking,
    Homework,
    HomeworkSubmission,
    Lesson,
    LessonProgress,
    WeeklyStudyActivity,
)
from apps.academics.selectors import SLOT_TIMES
from apps.communication.services import push_user_notification
from apps.core.exceptions import BookingConflictError, DomainError
from apps.users.models import User
from apps.users.selectors import get_student_profile


@transaction.atomic
def update_lesson_progress(
    *,
    user: User,
    lesson_id: int,
    status_value: str,
    progress_percent: int | None = None,
) -> LessonProgress:
    if status_value == LessonProgress.Status.LOCKED:
        raise DomainError("Darsni qo'lda yopiq holatga o'tkazib bo'lmaydi.", code="invalid_lesson_status")

    lesson = Lesson.objects.select_related("module").filter(id=lesson_id).first()
    if not lesson:
        raise DomainError("Dars topilmadi.", code="lesson_not_found", status_code=404)

    profile = get_student_profile(user)
    course = profile.group.course if profile.group else None
    if not course or lesson.module.course_id != course.id:
        raise DomainError(
            "Bu dars sizning kursingizga tegishli emas.",
            code="lesson_forbidden",
            status_code=403,
        )

    first_lesson_id = (
        Lesson.objects.filter(module__course_id=course.id)
        .order_by("module__order", "order")
        .values_list("id", flat=True)
        .first()
    )
    default_status = (
        LessonProgress.Status.START
        if lesson.id == first_lesson_id
        else LessonProgress.Status.LOCKED
    )

    lp, _ = LessonProgress.objects.select_for_update().get_or_create(
        student=user,
        lesson=lesson,
        defaults={"status": default_status},
    )
    if lp.status == LessonProgress.Status.LOCKED:
        raise DomainError("Yopiq darsni boshlab yoki tugallab bo'lmaydi.", code="lesson_locked")

    was_done = lp.status == LessonProgress.Status.DONE
    lp.status = status_value
    if status_value == LessonProgress.Status.DONE:
        lp.progress_percent = 100
        if not lp.completed_at:
            lp.completed_at = timezone.now()
        if not was_done:
            activity, _ = WeeklyStudyActivity.objects.select_for_update().get_or_create(
                student=user,
                date=timezone.localdate(),
                defaults={"hours": 0},
            )
            activity.hours = min(24, float(activity.hours) + 1.0)
            activity.save(update_fields=["hours"])

        next_lesson = (
            Lesson.objects.filter(module__course_id=course.id)
            .filter(
                Q(module__order__gt=lesson.module.order)
                | Q(module__order=lesson.module.order, order__gt=lesson.order)
            )
            .order_by("module__order", "order")
            .first()
        )
        if next_lesson:
            next_lp, created = LessonProgress.objects.select_for_update().get_or_create(
                student=user,
                lesson=next_lesson,
                defaults={"status": LessonProgress.Status.START},
            )
            if not created and next_lp.status == LessonProgress.Status.LOCKED:
                next_lp.status = LessonProgress.Status.START
                next_lp.save(update_fields=["status", "updated_at"])
    elif progress_percent is not None:
        lp.progress_percent = progress_percent
    lp.save()
    return lp


@transaction.atomic
def submit_homework(
    *,
    user: User,
    homework_id: int,
    file=None,
    submission_url: str = "",
    comment: str = "",
) -> HomeworkSubmission:
    homework = Homework.objects.filter(id=homework_id).first()
    if not homework:
        raise DomainError("Uyga vazifa topilmadi.", code="homework_not_found", status_code=404)

    profile = get_student_profile(user)
    if not profile.group_id or homework.group_id != profile.group_id:
        raise DomainError(
            "Bu vazifa sizning guruhingizga biriktirilmagan.",
            code="homework_forbidden",
            status_code=403,
        )

    sub, _ = HomeworkSubmission.objects.select_for_update().get_or_create(
        homework=homework,
        student=user,
    )
    old_name = sub.file.name if (file is not None and sub.file) else None
    old_storage = sub.file.storage if (file is not None and sub.file) else None

    if file is not None:
        sub.file = file
    if submission_url:
        sub.submission_url = submission_url
    if comment:
        sub.comment = comment
    sub.status = HomeworkSubmission.Status.PENDING
    sub.progress = 100
    sub.submitted_at = timezone.now()
    sub.save()

    if old_name and old_storage and old_name != sub.file.name:
        transaction.on_commit(lambda: old_storage.delete(old_name))
    return sub


@transaction.atomic
def book_extra_lesson(
    *,
    user: User,
    booking_date: date,
    time_slot: str,
    topic: str = "",
    notes: str = "",
) -> ExtraLessonBooking:
    today = timezone.localdate()
    if booking_date < today:
        raise DomainError("O'tgan sanaga dars band qilib bo'lmaydi.", code="past_date")

    if time_slot not in SLOT_TIMES:
        raise DomainError("Noto'g'ri vaqt oralig'i tanlandi.", code="invalid_time_slot")

    if booking_date == today:
        slot_time = datetime.strptime(time_slot, "%H:%M").time()
        if slot_time <= timezone.localtime().time():
            raise DomainError("O'tib ketgan vaqt oralig'ini band qilib bo'lmaydi.", code="past_time_slot")

    profile = get_student_profile(user)
    mentor = profile.group.support_teacher if profile.group else None
    if not mentor:
        raise DomainError(
            "Guruhingizga support teacher biriktirilmagan.",
            code="no_support_teacher",
        )

    # Lock mentor row to serialize concurrent slot reservations
    User.objects.select_for_update().get(pk=mentor.pk)

    try:
        booking = ExtraLessonBooking.objects.create(
            student=user,
            mentor=mentor,
            date=booking_date,
            time_slot=time_slot,
            topic=topic.strip() or "Qo'shimcha dars · Support Mentor",
            notes=notes.strip(),
            status=ExtraLessonBooking.Status.CONFIRMED,
        )
    except IntegrityError as exc:
        raise BookingConflictError() from exc

    transaction.on_commit(
        lambda: push_user_notification(
            user_id=str(user.id),
            title="Qo'shimcha dars tasdiqlandi",
            description=f"{booking.date.strftime('%d.%m.%Y')} soat {booking.time_slot} da {mentor.full_name} bilan dars band qilindi.",
            notif_type="success",
        )
    )
    return booking


@transaction.atomic
def cancel_extra_lesson(*, user: User, booking_id: str) -> ExtraLessonBooking:
    booking = (
        ExtraLessonBooking.objects.select_for_update()
        .filter(id=booking_id, student=user)
        .first()
    )
    if not booking:
        raise DomainError("Band qilingan dars topilmadi.", code="booking_not_found", status_code=404)
    if booking.status in {ExtraLessonBooking.Status.COMPLETED, ExtraLessonBooking.Status.CANCELLED}:
        raise DomainError("Ushbu darsni bekor qilib bo'lmaydi.", code="cannot_cancel")

    booking.status = ExtraLessonBooking.Status.CANCELLED
    booking.save(update_fields=["status", "updated_at"])
    return booking
