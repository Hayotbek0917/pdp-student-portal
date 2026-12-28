"""Transactional write services powering Teacher actions connected to Student portal."""

from django.db import transaction
from django.db.models import F, Max
from django.utils import timezone

from apps.academics.models import (
    AttendanceRecord,
    ExternalTask,
    ExtraLessonBooking,
    GradeRecord,
    Homework,
    HomeworkSubmission,
    Lesson,
    LessonMaterial,
    Module,
    ParentNotification,
    ScheduleSlot,
)
from apps.academics.teacher_selectors import TEACHER_GIFT_REASON_PREFIX, get_authorized_group
from apps.communication.services import push_user_notification
from apps.core.exceptions import ConflictError, DomainError
from apps.core.sms import send_sms
from apps.gamification.models import CoinTransaction
from apps.users.models import ParentContact, StudentProfile, User

ATTENDANCE_ALIAS_MAP = {
    "keldi": AttendanceRecord.Status.PRESENT,
    "kelgan": AttendanceRecord.Status.PRESENT,
    "present": AttendanceRecord.Status.PRESENT,
    "sababli": AttendanceRecord.Status.EXCUSED,
    "excused": AttendanceRecord.Status.EXCUSED,
    "sababsiz": AttendanceRecord.Status.ABSENT,
    "absent": AttendanceRecord.Status.ABSENT,
}

DIFFICULTY_ALIAS_MAP = {
    "oson": ExternalTask.Difficulty.EASY,
    "easy": ExternalTask.Difficulty.EASY,
    "orta": ExternalTask.Difficulty.MEDIUM,
    "o'rta": ExternalTask.Difficulty.MEDIUM,
    "medium": ExternalTask.Difficulty.MEDIUM,
    "qiyin": ExternalTask.Difficulty.HARD,
    "hard": ExternalTask.Difficulty.HARD,
    "matematika": ExternalTask.Difficulty.MATH,
}


def _normalize_attendance_status(raw: str) -> str:
    key = (raw or "").strip().lower()
    if key in ATTENDANCE_ALIAS_MAP:
        return ATTENDANCE_ALIAS_MAP[key]
    raise DomainError(f"Noto'g'ri davomat holati: {raw}", code="invalid_attendance_status")


def normalize_difficulty(raw: str) -> str:
    key = (raw or "").strip().lower()
    if key in DIFFICULTY_ALIAS_MAP:
        return DIFFICULTY_ALIAS_MAP[key]
    raise DomainError(f"Noto'g'ri qiyinchilik darajasi: {raw}", code="invalid_difficulty")


def _notify_group_students(*, group_id: int, title: str, description: str, notif_type: str, action_url: str) -> None:
    student_ids = list(
        StudentProfile.objects.filter(group_id=group_id).values_list("user_id", flat=True)
    )
    for uid in student_ids:
        push_user_notification(
            user_id=str(uid),
            title=title,
            description=description,
            notif_type=notif_type,
            action_url=action_url,
        )


@transaction.atomic
def create_lesson_for_group(
    *,
    teacher: User,
    group_id: int,
    title: str,
    subtitle: str = "",
    lesson_number: str = "",
    module_id: int | None = None,
    module_order: int | None = None,
    module_title: str = "",
    duration_minutes: int = 45,
    video_url: str = "",
    video_file=None,
    material_url: str = "",
    status: str = Lesson.LessonStatus.UPCOMING,
    is_published: bool = True,
) -> Lesson:
    group = get_authorized_group(teacher, group_id)

    if module_id is not None:
        module = Module.objects.filter(id=module_id, course=group.course).first()
        if not module:
            raise DomainError("Modul topilmadi.", code="module_not_found", status_code=404)
    elif module_order is not None:
        module, _ = Module.objects.get_or_create(
            course=group.course,
            order=module_order,
            defaults={"title": module_title.strip() or f"{module_order}-modul"},
        )
    else:
        module = Module.objects.filter(course=group.course).order_by("-order").first()
        if not module:
            module = Module.objects.create(course=group.course, order=1, title="1-modul")

    last_order = Lesson.objects.filter(module=module).aggregate(m=Max("order"))["m"] or 0
    next_order = last_order + 1
    number = lesson_number.strip() or f"{module.order}.{next_order}"

    lesson = Lesson.objects.create(
        module=module,
        order=next_order,
        lesson_number=number,
        title=title.strip(),
        subtitle=subtitle.strip(),
        duration_minutes=duration_minutes,
        video_url=video_url.strip(),
        video_file=video_file,
        material_url=material_url.strip(),
        status=status,
        is_published=is_published,
        published_at=timezone.now() if is_published else None,
        created_by=teacher,
    )

    if is_published:
        group.next_lesson_title = f"{number} — {lesson.title}"
        group.save(update_fields=["next_lesson_title", "updated_at"])
        transaction.on_commit(
            lambda: _notify_group_students(
                group_id=group.id,
                title="Yangi video dars joylandi",
                description=f"{group.name}: {lesson.title} darsi qo'shildi.",
                notif_type="success",
                action_url="/lessons",
            )
        )
    return lesson


@transaction.atomic
def update_teacher_lesson(*, teacher: User, lesson_id: int, data: dict) -> Lesson:
    lesson = Lesson.objects.select_related("module", "module__course").filter(id=lesson_id).first()
    if not lesson:
        raise DomainError("Dars topilmadi.", code="lesson_not_found", status_code=404)

    has_access = teacher.is_superuser or lesson.module.course.groups.filter(
        is_active=True
    ).filter(main_teacher=teacher).exists() or lesson.module.course.groups.filter(
        is_active=True, support_teacher=teacher
    ).exists()
    if not has_access:
        raise DomainError("Bu darsni tahrirlash huquqingiz yo'q.", code="lesson_forbidden", status_code=403)

    old_video_name = lesson.video_file.name if ("video_file" in data and lesson.video_file) else None
    old_video_storage = lesson.video_file.storage if ("video_file" in data and lesson.video_file) else None

    update_fields: list[str] = []
    for field in (
        "title",
        "subtitle",
        "lesson_number",
        "duration_minutes",
        "video_url",
        "video_file",
        "material_url",
        "status",
        "is_published",
    ):
        if field in data:
            setattr(lesson, field, data[field])
            update_fields.append(field)

    was_published = lesson.published_at is not None
    if data.get("is_published") and not was_published:
        lesson.published_at = timezone.now()
        update_fields.append("published_at")

    if update_fields:
        lesson.save(update_fields=[*update_fields, "updated_at"])

    if old_video_name and old_video_storage and old_video_name != lesson.video_file.name:
        transaction.on_commit(lambda: old_video_storage.delete(old_video_name))
    return lesson


@transaction.atomic
def delete_teacher_lesson(*, teacher: User, lesson_id: int) -> None:
    lesson = Lesson.objects.select_related("module", "module__course").filter(id=lesson_id).first()
    if not lesson:
        raise DomainError("Dars topilmadi.", code="lesson_not_found", status_code=404)
    has_access = teacher.is_superuser or lesson.module.course.groups.filter(
        is_active=True
    ).filter(main_teacher=teacher).exists() or lesson.module.course.groups.filter(
        is_active=True, support_teacher=teacher
    ).exists()
    if not has_access:
        raise DomainError("Bu darsni o'chirish huquqingiz yo'q.", code="lesson_forbidden", status_code=403)
    lesson.delete()


@transaction.atomic
def add_lesson_material(
    *,
    teacher: User,
    lesson_id: int,
    title: str,
    material_type: str,
    file=None,
    url: str = "",
) -> LessonMaterial:
    lesson = Lesson.objects.select_related("module", "module__course").filter(id=lesson_id).first()
    if not lesson:
        raise DomainError("Dars topilmadi.", code="lesson_not_found", status_code=404)
    has_access = teacher.is_superuser or lesson.module.course.groups.filter(
        is_active=True
    ).filter(main_teacher=teacher).exists() or lesson.module.course.groups.filter(
        is_active=True, support_teacher=teacher
    ).exists()
    if not has_access:
        raise DomainError("Bu darsga material qo'shish huquqingiz yo'q.", code="lesson_forbidden", status_code=403)
    if file is None and not url.strip():
        raise DomainError("Fayl yoki havola kiritilishi shart.", code="material_required")

    return LessonMaterial.objects.create(
        lesson=lesson,
        title=title.strip(),
        material_type=material_type,
        file=file,
        url=url.strip(),
        file_size=file.size if file is not None else 0,
        uploaded_by=teacher,
    )


@transaction.atomic
def delete_lesson_material(*, teacher: User, lesson_id: int, material_id: int) -> None:
    material = (
        LessonMaterial.objects.select_related("lesson__module__course")
        .filter(id=material_id, lesson_id=lesson_id)
        .first()
    )
    if not material:
        raise DomainError("Material topilmadi.", code="material_not_found", status_code=404)
    course = material.lesson.module.course
    has_access = teacher.is_superuser or course.groups.filter(
        is_active=True
    ).filter(main_teacher=teacher).exists() or course.groups.filter(
        is_active=True, support_teacher=teacher
    ).exists()
    if not has_access:
        raise DomainError("Bu materialni o'chirish huquqingiz yo'q.", code="lesson_forbidden", status_code=403)
    old_name = material.file.name if material.file else None
    old_storage = material.file.storage if material.file else None
    material.delete()
    if old_name and old_storage:
        transaction.on_commit(lambda: old_storage.delete(old_name))


def _check_schedule_overlap(*, group, weekday: int, start_time, end_time, room: str, exclude_id=None) -> None:
    qs = ScheduleSlot.objects.filter(
        weekday=weekday,
        is_active=True,
        start_time__lt=end_time,
        end_time__gt=start_time,
    )
    if exclude_id:
        qs = qs.exclude(id=exclude_id)

    if qs.filter(group=group).exists():
        raise ConflictError("Bu guruh uchun tanlangan vaqtda boshqa dars mavjud.")
    if room and qs.filter(room__iexact=room, group__branch_id=group.branch_id).exists():
        raise ConflictError(f"{room} xonasi tanlangan vaqtda band.")


@transaction.atomic
def create_schedule_slot(
    *,
    teacher: User,
    group_id: int,
    weekday: int,
    start_time,
    end_time,
    room: str = "",
) -> ScheduleSlot:
    group = get_authorized_group(teacher, group_id)
    if end_time <= start_time:
        raise DomainError("Tugash vaqti boshlanish vaqtidan kech bo'lishi kerak.", code="invalid_time_range")

    effective_room = room.strip() or group.room
    _check_schedule_overlap(
        group=group,
        weekday=weekday,
        start_time=start_time,
        end_time=end_time,
        room=effective_room,
    )
    return ScheduleSlot.objects.create(
        group=group,
        weekday=weekday,
        start_time=start_time,
        end_time=end_time,
        room=effective_room,
    )


@transaction.atomic
def update_schedule_slot(*, teacher: User, slot_id: int, data: dict) -> ScheduleSlot:
    slot = ScheduleSlot.objects.select_related("group").filter(id=slot_id).first()
    if not slot:
        raise DomainError("Dars jadvali topilmadi.", code="slot_not_found", status_code=404)
    group = get_authorized_group(teacher, slot.group_id)

    weekday = data.get("weekday", slot.weekday)
    start_time = data.get("start_time", slot.start_time)
    end_time = data.get("end_time", slot.end_time)
    room = data.get("room", slot.room)
    if end_time <= start_time:
        raise DomainError("Tugash vaqti boshlanish vaqtidan kech bo'lishi kerak.", code="invalid_time_range")

    _check_schedule_overlap(
        group=group,
        weekday=weekday,
        start_time=start_time,
        end_time=end_time,
        room=room,
        exclude_id=slot.id,
    )
    for field in ("weekday", "start_time", "end_time", "room", "is_active"):
        if field in data:
            setattr(slot, field, data[field])
    slot.save()
    return slot


@transaction.atomic
def delete_schedule_slot(*, teacher: User, slot_id: int) -> None:
    slot = ScheduleSlot.objects.select_related("group").filter(id=slot_id).first()
    if not slot:
        raise DomainError("Dars jadvali topilmadi.", code="slot_not_found", status_code=404)
    get_authorized_group(teacher, slot.group_id)
    slot.delete()


@transaction.atomic
def act_on_booking(*, teacher: User, booking_id: str, action: str, notes: str = "") -> ExtraLessonBooking:
    booking = (
        ExtraLessonBooking.objects.select_for_update()
        .filter(id=booking_id, mentor=teacher)
        .first()
    )
    if not booking:
        raise DomainError("Band qilingan dars topilmadi.", code="booking_not_found", status_code=404)

    status_map = {
        "confirm": ExtraLessonBooking.Status.CONFIRMED,
        "complete": ExtraLessonBooking.Status.COMPLETED,
        "cancel": ExtraLessonBooking.Status.CANCELLED,
    }
    if action not in status_map:
        raise DomainError("Noto'g'ri amal.", code="invalid_action")
    if booking.status in {ExtraLessonBooking.Status.COMPLETED, ExtraLessonBooking.Status.CANCELLED}:
        raise DomainError("Bu dars holatini o'zgartirib bo'lmaydi.", code="invalid_booking_transition")

    booking.status = status_map[action]
    if notes.strip():
        booking.notes = notes.strip()
    booking.save(update_fields=["status", "notes", "updated_at"])

    labels = {
        "confirm": ("Qo'shimcha dars tasdiqlandi", "success"),
        "complete": ("Qo'shimcha dars yakunlandi", "success"),
        "cancel": ("Qo'shimcha dars bekor qilindi", "warning"),
    }
    title, ntype = labels[action]
    student_id = str(booking.student_id)
    transaction.on_commit(
        lambda: push_user_notification(
            user_id=student_id,
            title=title,
            description=f"{booking.date:%d.%m.%Y} soat {booking.time_slot} — {teacher.full_name}.",
            notif_type=ntype,
            action_url="/lessonhistory" if action in {"complete", "cancel"} else "/lesson-book",
        )
    )
    return booking


@transaction.atomic
def create_homework(
    *,
    teacher: User,
    group_id: int,
    title: str,
    description: str,
    subject: str = "",
    lesson_id: int | None = None,
    deadline,
    max_score: int = 100,
    status: str = Homework.Status.ACTIVE,
) -> Homework:
    group = get_authorized_group(teacher, group_id)
    hw = Homework.objects.create(
        group=group,
        lesson_id=lesson_id,
        subject=subject.strip() or group.course.title,
        title=title.strip(),
        description=description.strip(),
        deadline=deadline,
        max_score=max_score,
        status=status,
        created_by=teacher,
    )
    transaction.on_commit(
        lambda: _notify_group_students(
            group_id=group.id,
            title="Yangi uyga vazifa berildi",
            description=f"{group.name}: \"{hw.title}\" (muddat: {timezone.localtime(hw.deadline):%d.%m.%Y %H:%M}).",
            notif_type="warning",
            action_url="/tasks",
        )
    )
    return hw


@transaction.atomic
def update_homework(*, teacher: User, homework_id: int, data: dict) -> Homework:
    hw = Homework.objects.filter(id=homework_id).first()
    if not hw:
        raise DomainError("Uyga vazifa topilmadi.", code="homework_not_found", status_code=404)
    get_authorized_group(teacher, hw.group_id)
    for field in ("subject", "title", "description", "deadline", "max_score", "status", "lesson_id"):
        if field in data:
            setattr(hw, field, data[field])
    hw.save()
    return hw


@transaction.atomic
def delete_homework(*, teacher: User, homework_id: int) -> None:
    hw = Homework.objects.filter(id=homework_id).first()
    if not hw:
        raise DomainError("Uyga vazifa topilmadi.", code="homework_not_found", status_code=404)
    get_authorized_group(teacher, hw.group_id)
    hw.delete()


@transaction.atomic
def grade_homework_submission(
    *,
    teacher: User,
    submission_id: int,
    score: int,
    status: str = HomeworkSubmission.Status.CHECKED,
    teacher_comment: str = "",
    coin_reward: int = 0,
) -> HomeworkSubmission:
    sub = (
        HomeworkSubmission.objects.select_for_update()
        .select_related("homework", "homework__group", "student")
        .filter(id=submission_id)
        .first()
    )
    if not sub:
        raise DomainError("Topshirilgan vazifa topilmadi.", code="submission_not_found", status_code=404)
    get_authorized_group(teacher, sub.homework.group_id)

    if score < 0 or score > sub.homework.max_score:
        raise DomainError(
            f"Ball 0 dan {sub.homework.max_score} gacha bo'lishi kerak.",
            code="invalid_score",
        )
    if status not in {HomeworkSubmission.Status.CHECKED, HomeworkSubmission.Status.NEEDS_REVISION}:
        raise DomainError("Holat faqat checked yoki needs_revision bo'lishi kerak.", code="invalid_status")

    sub.score = score
    sub.status = status
    sub.teacher_comment = teacher_comment.strip()
    sub.graded_by = teacher
    sub.graded_at = timezone.now()

    # Business rule: coins & points are awarded ONLY for games and attendance.
    newly_awarded = 0
    sub.coins_awarded = 0

    sub.save(
        update_fields=[
            "score",
            "status",
            "teacher_comment",
            "graded_by",
            "graded_at",
            "coins_awarded",
            "updated_at",
        ]
    )

    if status == HomeworkSubmission.Status.CHECKED:
        normalized_score = round((score / sub.homework.max_score) * 100) if sub.homework.max_score else 0
        medal = (
            GradeRecord.Medal.GOLD
            if normalized_score >= 95
            else GradeRecord.Medal.SILVER
            if normalized_score >= 85
            else GradeRecord.Medal.BRONZE
            if normalized_score >= 75
            else ""
        )
        GradeRecord.objects.update_or_create(
            student_id=sub.student_id,
            group_id=sub.homework.group_id,
            title=sub.homework.title,
            recorded_date=timezone.localdate(),
            defaults={"score": min(100, normalized_score), "medal": medal},
        )

    student_id = str(sub.student_id)
    bonus_note = f" (+{newly_awarded} tanga!)" if newly_awarded else ""
    notif_title = "Uyga vazifa baholandi" if status == HomeworkSubmission.Status.CHECKED else "Vazifani qayta ishlash kerak"
    notif_type = "success" if status == HomeworkSubmission.Status.CHECKED else "warning"
    transaction.on_commit(
        lambda: push_user_notification(
            user_id=student_id,
            title=notif_title,
            description=f"\"{sub.homework.title}\" — {score}/{sub.homework.max_score} ball{bonus_note}.",
            notif_type=notif_type,
            action_url="/tasks",
        )
    )
    return sub


@transaction.atomic
def create_external_task(
    *,
    teacher: User,
    course_id: int | None = None,
    group_id: int | None = None,
    title: str,
    platform: str,
    difficulty: str,
    link: str,
    coin_reward: int = 20,
) -> ExternalTask:
    if group_id is not None:
        group = get_authorized_group(teacher, group_id)
        target_course_id = group.course_id
    elif course_id is not None:
        target_course_id = course_id
        has_course = teacher.is_superuser or User.objects.filter(id=teacher.id).filter(
            main_teacher_groups__course_id=course_id
        ).exists() or User.objects.filter(id=teacher.id).filter(
            support_teacher_groups__course_id=course_id
        ).exists()
        if not has_course:
            raise DomainError("Bu kurs sizga biriktirilmagan.", code="course_forbidden", status_code=403)
    else:
        first_group = get_authorized_group(
            teacher,
            User.objects.filter(id=teacher.id).values_list("main_teacher_groups__id", flat=True).first()
            or User.objects.filter(id=teacher.id).values_list("support_teacher_groups__id", flat=True).first()
            or 0,
        )
        target_course_id = first_group.course_id

    norm_diff = normalize_difficulty(difficulty)
    return ExternalTask.objects.create(
        course_id=target_course_id,
        title=title.strip(),
        platform=platform,
        difficulty=norm_diff,
        coin_reward=coin_reward,
        link=link.strip(),
        created_by=teacher,
    )


ATTENDANCE_PRESENT_COIN_REWARD = 3
ATTENDANCE_PRESENT_POINT_REWARD = 3


@transaction.atomic
def bulk_upsert_attendance(*, teacher: User, group_id: int, target_date, records: list[dict]) -> dict:
    from django.db.models import Sum

    group = get_authorized_group(teacher, group_id)
    valid_student_ids = set(
        str(uid) for uid in StudentProfile.objects.filter(group=group).values_list("user_id", flat=True)
    )

    updated = 0
    absent_students: list[str] = []
    rewarded_students: list[str] = []
    revoked_students: list[str] = []
    grant_reason = f"Davomat (Kelgan): {group.name} — {target_date:%d.%m.%Y}"
    revoke_reason = f"Davomat bekor qilindi: {group.name} — {target_date:%d.%m.%Y}"

    for item in records:
        sid = str(item["student_id"])
        if sid not in valid_student_ids:
            raise DomainError(
                f"O'quvchi ({sid}) bu guruhga tegishli emas.",
                code="student_not_in_group",
                status_code=400,
            )
        status_val = _normalize_attendance_status(item["status"])
        note = (item.get("note") or "").strip()
        AttendanceRecord.objects.update_or_create(
            student_id=sid,
            group=group,
            date=target_date,
            defaults={"status": status_val, "note": note, "recorded_by": teacher},
        )
        updated += 1
        if status_val == AttendanceRecord.Status.ABSENT:
            absent_students.append(sid)

        profile, _ = StudentProfile.objects.select_for_update().get_or_create(user_id=sid)
        net_awarded = (
            CoinTransaction.objects.filter(
                student_id=sid,
                source=CoinTransaction.Source.BONUS,
                reason__in=[grant_reason, revoke_reason],
            ).aggregate(total=Sum("amount"))["total"]
            or 0
        )

        if status_val == AttendanceRecord.Status.PRESENT:
            if net_awarded <= 0:
                profile.coins = F("coins") + ATTENDANCE_PRESENT_COIN_REWARD
                profile.points = F("points") + ATTENDANCE_PRESENT_POINT_REWARD
                profile.save(update_fields=["coins", "points", "updated_at"])
                profile.refresh_from_db(fields=["coins"])
                CoinTransaction.objects.create(
                    student_id=sid,
                    amount=ATTENDANCE_PRESENT_COIN_REWARD,
                    balance_after=profile.coins,
                    source=CoinTransaction.Source.BONUS,
                    reason=grant_reason,
                )
                rewarded_students.append(sid)
        elif net_awarded > 0:
            # Reverse mistakenly awarded attendance coins & points (wallet never goes below 0)
            new_coins = max(0, int(profile.coins) - int(net_awarded))
            new_points = max(0, int(profile.points) - ATTENDANCE_PRESENT_POINT_REWARD)
            profile.coins = new_coins
            profile.points = new_points
            profile.save(update_fields=["coins", "points", "updated_at"])
            CoinTransaction.objects.create(
                student_id=sid,
                amount=-int(net_awarded),
                balance_after=new_coins,
                source=CoinTransaction.Source.BONUS,
                reason=revoke_reason,
            )
            revoked_students.append(sid)

    if absent_students or rewarded_students or revoked_students:
        def _notify():
            for uid in absent_students:
                push_user_notification(
                    user_id=uid,
                    title="Davomat belgilandi: Sababsiz",
                    description=f"{group.name} — {target_date:%d.%m.%Y} darsida sababsiz deb belgilandingiz.",
                    notif_type="warning",
                    action_url="/grades",
                )
            for uid in rewarded_students:
                push_user_notification(
                    user_id=uid,
                    title="Davomat mukofoti!",
                    description=(
                        f"{group.name} — {target_date:%d.%m.%Y} darsida qatnashganingiz uchun "
                        f"+{ATTENDANCE_PRESENT_COIN_REWARD} tanga va +{ATTENDANCE_PRESENT_POINT_REWARD} ball qo'shildi."
                    ),
                    notif_type="success",
                    action_url="/grades",
                )
            for uid in revoked_students:
                push_user_notification(
                    user_id=uid,
                    title="Davomat yangilandi",
                    description=(
                        f"{group.name} — {target_date:%d.%m.%Y} davomati o'zgartirilgani sababli "
                        f"-{ATTENDANCE_PRESENT_COIN_REWARD} tanga va -{ATTENDANCE_PRESENT_POINT_REWARD} ball qaytarildi."
                    ),
                    notif_type="info",
                    action_url="/grades",
                )

        transaction.on_commit(_notify)
    return {
        "group_id": group.id,
        "date": target_date.isoformat(),
        "updated_count": updated,
        "rewarded_count": len(rewarded_students),
        "revoked_count": len(revoked_students),
    }


@transaction.atomic
def upsert_student_grade(
    *,
    teacher: User,
    group_id: int,
    student_id: str,
    title: str,
    score: int,
    recorded_date,
    medal: str = "",
) -> GradeRecord:
    group = get_authorized_group(teacher, group_id)
    if not StudentProfile.objects.filter(group=group, user_id=student_id).exists():
        raise DomainError("O'quvchi bu guruhga tegishli emas.", code="student_not_in_group", status_code=404)

    record, _ = GradeRecord.objects.update_or_create(
        student_id=student_id,
        group=group,
        title=title.strip(),
        recorded_date=recorded_date,
        defaults={"score": score, "medal": medal},
    )
    transaction.on_commit(
        lambda: push_user_notification(
            user_id=str(student_id),
            title="Yangi baho qo'yildi",
            description=f"{title.strip()}: {score}/100 ball ({recorded_date:%d.%m.%Y}).",
            notif_type="success" if score >= 75 else "warning",
            action_url="/grades",
        )
    )
    return record


@transaction.atomic
def send_parent_notification(
    *,
    teacher: User,
    group_id: int,
    student_id: str,
    parent_id: int | None = None,
    template_code: str = ParentNotification.TemplateCode.CUSTOM,
    message: str,
) -> ParentNotification:
    group = get_authorized_group(teacher, group_id)
    if not StudentProfile.objects.filter(group=group, user_id=student_id).exists():
        raise DomainError("O'quvchi bu guruhga tegishli emas.", code="student_not_in_group", status_code=404)

    parent = None
    if parent_id is not None:
        parent = ParentContact.objects.filter(id=parent_id, student_id=student_id).first()
        if not parent:
            raise DomainError("Ota-ona kontakti topilmadi.", code="parent_not_found", status_code=404)
    else:
        parent = ParentContact.objects.filter(student_id=student_id).order_by("-is_primary", "id").first()

    clean_msg = message.strip()
    if not clean_msg:
        raise DomainError("Xabar matni bo'sh bo'lishi mumkin emas.", code="empty_message")

    notif = ParentNotification.objects.create(
        student_id=student_id,
        parent=parent,
        group=group,
        teacher=teacher,
        template_code=template_code,
        message=clean_msg[:500],
        delivery_status=ParentNotification.DeliveryStatus.QUEUED,
    )

    if parent is not None:
        try:
            send_sms(parent.phone, clean_msg[:500])
            notif.delivery_status = ParentNotification.DeliveryStatus.SENT
            notif.sent_at = timezone.now()
            notif.save(update_fields=["delivery_status", "sent_at", "updated_at"])
        except Exception as exc:
            notif.delivery_status = ParentNotification.DeliveryStatus.FAILED
            notif.error_message = str(exc)[:255]
            notif.save(update_fields=["delivery_status", "error_message", "updated_at"])
    else:
        notif.delivery_status = ParentNotification.DeliveryStatus.FAILED
        notif.error_message = "Ota-ona telefon raqami biriktirilmagan."
        notif.save(update_fields=["delivery_status", "error_message", "updated_at"])

    return notif


@transaction.atomic
def gift_coins_to_student(
    *,
    teacher: User,
    group_id: int,
    student_id: str,
    coins: int,
    points: int,
    reason: str = "",
) -> dict:
    """Atomically award gift coins and/or points from a teacher to a student in their group."""
    group = get_authorized_group(teacher, group_id)
    if coins <= 0 and points <= 0:
        raise DomainError("Kamida tanga yoki ball miqdori 0 dan katta bo'lishi kerak.", code="invalid_gift_amount")

    profile = (
        StudentProfile.objects.select_for_update()
        .select_related("user")
        .filter(user_id=student_id, group=group)
        .first()
    )
    if not profile:
        raise DomainError(
            "O'quvchi tanlangan guruhda topilmadi.",
            code="student_not_in_group",
            status_code=404,
        )

    profile.coins = F("coins") + coins
    profile.points = F("points") + points
    profile.save(update_fields=["coins", "points", "updated_at"])
    profile.refresh_from_db(fields=["coins", "points"])

    parts: list[str] = []
    if coins > 0:
        parts.append(f"+{coins} tanga")
    if points > 0:
        parts.append(f"+{points} ball")
    summary = " / ".join(parts)

    clean_reason = (reason or "").strip()
    tx_reason = f"{TEACHER_GIFT_REASON_PREFIX}{group.name}) · {summary}"
    if clean_reason:
        tx_reason = f"{tx_reason}: {clean_reason}"

    tx = CoinTransaction.objects.create(
        student_id=profile.user_id,
        amount=coins,
        balance_after=profile.coins,
        source=CoinTransaction.Source.BONUS,
        reason=tx_reason[:200],
    )

    notif_parts = " va ".join(parts)
    desc = f"{teacher.full_name} sizga {notif_parts} sovg'a qildi."
    if clean_reason:
        desc = f"{desc} Izoh: {clean_reason}"

    def _notify():
        push_user_notification(
            user_id=profile.user_id,
            title="O'qituvchidan sovg'a!",
            description=desc,
            notif_type="success",
            action_url="/coins",
        )

    transaction.on_commit(_notify)

    return {
        "id": str(tx.id),
        "student_id": str(profile.user_id),
        "student_name": profile.user.full_name,
        "group_id": group.id,
        "group_name": group.name,
        "coins_awarded": coins,
        "points_awarded": points,
        "new_coins": profile.coins,
        "new_points": profile.points,
        "reason": tx.reason,
        "created_at": tx.created_at,
    }
