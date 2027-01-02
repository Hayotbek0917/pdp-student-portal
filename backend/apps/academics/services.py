"""Transactional business services for lessons, homework submissions, and extra-lesson bookings."""

from datetime import date, datetime, timedelta
from decimal import ROUND_HALF_UP, Decimal

from django.core.cache import cache
from django.db import IntegrityError, transaction
from django.db.models import Q
from django.utils import timezone

from apps.academics.models import (
    ExternalTask,
    ExternalTaskCompletion,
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

MAX_DAILY_STUDY_MINUTES = 1440
HEARTBEAT_COOLDOWN_SECONDS = 55


def _effective_activity_minutes(activity: WeeklyStudyActivity) -> int:
    if activity.minutes > 0:
        return int(activity.minutes)
    return int(round(float(activity.hours) * 60))


@transaction.atomic
def add_study_activity_minutes(*, user: User, minutes: int, activity_date=None) -> WeeklyStudyActivity:
    """Atomically increment daily study time in exact minutes and keep legacy `hours` synced."""
    delta = max(0, int(minutes))
    target_date = activity_date or timezone.localdate()
    activity, _ = WeeklyStudyActivity.objects.select_for_update().get_or_create(
        student=user,
        date=target_date,
        defaults={"hours": Decimal("0.0"), "minutes": 0},
    )
    if delta > 0:
        current = _effective_activity_minutes(activity)
        updated = min(MAX_DAILY_STUDY_MINUTES, current + delta)
        activity.minutes = updated
        activity.hours = min(
            Decimal("24.0"),
            (Decimal(updated) / Decimal(60)).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP),
        )
        activity.save(update_fields=["minutes", "hours", "updated_at"])
    return activity


def record_activity_heartbeat(*, user: User) -> dict:
    """Log +1 real active minute on the portal with server-side anti-spam cooldown."""
    today = timezone.localdate()
    cache_key = f"activity_hb:{user.id}"
    if cache.add(cache_key, 1, timeout=HEARTBEAT_COOLDOWN_SECONDS):
        activity = add_study_activity_minutes(user=user, minutes=1, activity_date=today)
        logged = True
    else:
        activity = WeeklyStudyActivity.objects.filter(student=user, date=today).first()
        logged = False
    total_minutes = _effective_activity_minutes(activity) if activity else 0
    return {
        "date": today.isoformat(),
        "minutes": total_minutes,
        "hours": round(total_minutes / 60, 2),
        "logged": logged,
    }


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

    lesson = Lesson.objects.select_related("module").filter(id=lesson_id, is_published=True).first()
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

    lp, _ = LessonProgress.objects.select_for_update().get_or_create(
        student=user,
        lesson=lesson,
        defaults={"status": LessonProgress.Status.START},
    )
    if lp.status == LessonProgress.Status.LOCKED:
        raise DomainError("Yopiq darsni boshlab yoki tugallab bo'lmaydi.", code="lesson_locked")

    lp.status = status_value
    if status_value == LessonProgress.Status.DONE:
        lp.progress_percent = 100
        if not lp.completed_at:
            lp.completed_at = timezone.now()
        if not lp.activity_logged:
            lp.activity_logged = True

        next_lesson = (
            Lesson.objects.filter(module__course_id=course.id, is_published=True)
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
    submission_url: str | None = None,
    comment: str | None = None,
) -> HomeworkSubmission:
    homework = Homework.objects.select_related("group").filter(id=homework_id).first()
    if not homework:
        raise DomainError("Uyga vazifa topilmadi.", code="homework_not_found", status_code=404)

    profile = get_student_profile(user)
    if not profile.group_id or homework.group_id != profile.group_id:
        raise DomainError(
            "Bu vazifa sizning guruhingizga biriktirilmagan.",
            code="homework_forbidden",
            status_code=403,
        )

    if homework.status == Homework.Status.CLOSED:
        raise DomainError(
            "Bu uyga vazifa yopilgan va qayta topshirib bo'lmaydi.",
            code="homework_closed",
            status_code=400,
        )

    sub, created = HomeworkSubmission.objects.select_for_update().get_or_create(
        homework=homework,
        student=user,
    )
    if not created and sub.status == HomeworkSubmission.Status.CHECKED:
        raise DomainError(
            "Baholangan vazifani qayta topshirib bo'lmaydi.",
            code="homework_already_graded",
            status_code=400,
        )
    old_name = sub.file.name if (file is not None and sub.file) else None
    old_storage = sub.file.storage if (file is not None and sub.file) else None

    if file is not None:
        sub.file = file
    if submission_url is not None:
        sub.submission_url = submission_url.strip()
    if comment is not None:
        sub.comment = comment.strip()

    # Clear stale score & grading metadata when resubmitting back into teacher review queue.
    sub.status = HomeworkSubmission.Status.PENDING
    sub.score = None
    sub.graded_by = None
    sub.graded_at = None
    sub.progress = 100
    sub.submitted_at = timezone.now()
    sub.save()

    teacher_ids = [
        str(uid)
        for uid in (homework.group.main_teacher_id, homework.group.support_teacher_id)
        if uid
    ]

    def _after_commit():
        if old_name and old_storage and old_name != sub.file.name:
            old_storage.delete(old_name)
        for tid in teacher_ids:
            push_user_notification(
                user_id=tid,
                title="Yangi uyga vazifa topshirildi",
                description=f"{user.full_name} — \"{homework.title}\" vazifasini topshirdi.",
                notif_type="info",
                action_url="/teacher/tasks",
            )

    transaction.on_commit(_after_commit)
    return sub


@transaction.atomic
def complete_external_task(*, user: User, task_id: int, solution_url: str = "") -> dict:
    """Idempotently mark a coding/algorithmic task solved and award coins once."""
    profile = get_student_profile(user)
    course = profile.group.course if profile.group else None
    task = ExternalTask.objects.filter(id=task_id).first()
    if not task:
        raise DomainError("Masala topilmadi.", code="problem_not_found", status_code=404)
    if not course or task.course_id != course.id:
        raise DomainError("Bu masala sizning kursingizga tegishli emas.", code="problem_forbidden", status_code=403)

    completion, created = ExternalTaskCompletion.objects.get_or_create(
        task=task,
        student=user,
        defaults={"solution_url": solution_url.strip()},
    )
    if not created and solution_url.strip() and completion.solution_url != solution_url.strip():
        completion.solution_url = solution_url.strip()
        completion.save(update_fields=["solution_url", "updated_at"])

    return {
        "task_id": task.id,
        "is_completed": True,
        "already_completed": not created,
        "coins_awarded": 0,
    }


@transaction.atomic
def uncomplete_external_task(*, user: User, task_id: int) -> dict:
    """Undo completion of a coding/algorithmic task for the current student."""
    profile = get_student_profile(user)
    course = profile.group.course if profile.group else None
    task = ExternalTask.objects.filter(id=task_id).first()
    if not task:
        raise DomainError("Masala topilmadi.", code="problem_not_found", status_code=404)
    if not course or task.course_id != course.id:
        raise DomainError("Bu masala sizning kursingizga tegishli emas.", code="problem_forbidden", status_code=403)

    ExternalTaskCompletion.objects.filter(task=task, student=user).delete()
    return {
        "task_id": task.id,
        "is_completed": False,
        "coins_awarded": 0,
    }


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
    if booking_date > today + timedelta(days=30):
        raise DomainError("Darsni faqat keyingi 30 kun ichida band qilish mumkin.", code="date_too_far")

    active_count = ExtraLessonBooking.objects.active().filter(student=user, date__gte=today).count()
    if active_count >= 3:
        raise DomainError("Bir vaqtda ko'pi bilan 3 ta faol qo'shimcha dars band qilish mumkin.", code="booking_limit_reached")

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

    # Respect mentor's booking availability toggle
    mentor_profile = getattr(mentor, "teacher_profile", None)
    if mentor_profile is not None and not mentor_profile.is_available_for_booking:
        raise DomainError(
            "O'qituvchi hozircha qo'shimcha dars qabul qilmayapti.",
            code="mentor_unavailable",
            status_code=400,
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

    def _notify_booking():
        push_user_notification(
            user_id=str(user.id),
            title="Qo'shimcha dars tasdiqlandi",
            description=f"{booking.date.strftime('%d.%m.%Y')} soat {booking.time_slot} da {mentor.full_name} bilan dars band qilindi.",
            notif_type="success",
            action_url="/lesson-book",
        )
        push_user_notification(
            user_id=str(mentor.id),
            title="Yangi qo'shimcha dars band qilindi",
            description=f"{user.full_name} {booking.date.strftime('%d.%m.%Y')} soat {booking.time_slot} ga yozildi: {booking.topic}.",
            notif_type="info",
            action_url="/teacher/schedule",
        )

    transaction.on_commit(_notify_booking)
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

    today = timezone.localdate()
    if booking.date < today:
        raise DomainError("O'tib ketgan darsni bekor qilib bo'lmaydi.", code="past_booking")
    if booking.date == today:
        slot_time = datetime.strptime(booking.time_slot, "%H:%M").time()
        if slot_time <= timezone.localtime().time():
            raise DomainError("O'tib ketgan darsni bekor qilib bo'lmaydi.", code="past_booking")

    booking.status = ExtraLessonBooking.Status.CANCELLED
    booking.save(update_fields=["status", "updated_at"])

    mentor_id = str(booking.mentor_id)
    student_name = user.full_name
    date_str = booking.date.strftime("%d.%m.%Y")
    time_slot = booking.time_slot
    transaction.on_commit(
        lambda: push_user_notification(
            user_id=mentor_id,
            title="Qo'shimcha dars bekor qilindi",
            description=f"{student_name} {date_str} soat {time_slot} dagi qo'shimcha darsni bekor qildi.",
            notif_type="warning",
            action_url="/teacher/schedule",
        )
    )
    return booking
