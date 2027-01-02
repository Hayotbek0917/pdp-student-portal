"""Optimized read selectors for lessons, tasks, grades, attendance, and bookings."""

from datetime import date, timedelta

from django.db.models import Avg, Count, OuterRef, Q, Subquery
from django.utils import timezone

from apps.academics.models import (
    AttendanceRecord,
    ExternalTask,
    ExternalTaskCompletion,
    ExtraLessonBooking,
    GradeRecord,
    Homework,
    HomeworkSubmission,
    Lesson,
    LessonProgress,
    WeeklyStudyActivity,
)
from apps.core.validators import extract_youtube_id
from apps.users.models import StudentProfile, User, UserRole
from apps.users.selectors import get_student_profile

SLOT_TIMES = [
    f"{hour:02d}:{minute:02d}"
    for hour in range(10, 20)
    for minute in (0, 30)
] + ["20:00"]


def get_student_lessons_overview(user: User, *, request=None) -> dict:
    profile = get_student_profile(user)
    course = profile.group.course if profile.group else None
    lessons_qs = (
        Lesson.objects.select_related("module")
        .prefetch_related("materials")
        .filter(module__course=course, is_published=True)
        .order_by("module__order", "order")
        if course
        else Lesson.objects.none()
    )
    progress_map = {
        lp.lesson_id: lp
        for lp in LessonProgress.objects.filter(student=user, lesson__in=lessons_qs)
    }

    items = []
    done_count = 0
    current_module_order = 1
    for lesson in lessons_qs:
        lp = progress_map.get(lesson.id)
        status_val = lp.status if lp else LessonProgress.Status.START
        if status_val == LessonProgress.Status.DONE:
            done_count += 1
        if status_val in (LessonProgress.Status.CONTINUE, LessonProgress.Status.START, LessonProgress.Status.DONE):
            current_module_order = max(current_module_order, lesson.module.order)

        video_file_url = None
        if lesson.video_file:
            video_file_url = request.build_absolute_uri(lesson.video_file.url) if request else lesson.video_file.url

        materials = [
            {
                "id": m.id,
                "title": m.title,
                "material_type": m.material_type,
                "file_url": (
                    (request.build_absolute_uri(m.file.url) if request else m.file.url)
                    if m.file
                    else None
                ),
                "url": m.url,
                "file_size": m.file_size,
            }
            for m in lesson.materials.all()
        ]
        items.append(
            {
                "id": lesson.id,
                "lesson_number": lesson.lesson_number or f"{lesson.module.order}.{lesson.order}",
                "title": lesson.title,
                "sub": lesson.subtitle,
                "module_title": lesson.module.title,
                "module_order": lesson.module.order,
                "duration_minutes": lesson.duration_minutes,
                "video_url": lesson.video_url,
                "video_file_url": video_file_url,
                "youtube_id": extract_youtube_id(lesson.video_url),
                "material_url": lesson.material_url,
                "materials": materials,
                "status": status_val,
                "progress_percent": lp.progress_percent if lp else 0,
            }
        )

    total = len(items)
    percent = round((done_count / total) * 100) if total else 0
    total_modules = course.total_modules if course else 12
    current_module = min(total_modules, current_module_order) if items else 1

    return {
        "student_info": {
            "name": user.full_name,
            "role": profile.role_title,
            "progress": f"{current_module}-modul / {total_modules} · {done_count} dars tugallandi",
            "percent": percent,
            "done_count": done_count,
            "total_count": total,
        },
        "lessons": items,
    }


def get_student_tasks_overview(user: User, *, request=None) -> dict:
    profile = get_student_profile(user)
    homeworks_qs = (
        Homework.objects.filter(group=profile.group).order_by("-deadline")
        if profile.group
        else Homework.objects.none()
    )
    submissions_map = {
        sub.homework_id: sub
        for sub in HomeworkSubmission.objects.filter(student=user, homework__in=homeworks_qs)
    }

    homeworks = []
    for hw in homeworks_qs:
        sub = submissions_map.get(hw.id)
        file_url = None
        if sub and sub.file:
            file_url = request.build_absolute_uri(sub.file.url) if request else sub.file.url
        homeworks.append(
            {
                "id": hw.id,
                "subject": hw.subject,
                "title": hw.title,
                "description": hw.description,
                "deadline": hw.deadline,
                "max_score": hw.max_score,
                "homework_status": hw.status,
                "status": sub.status if sub else "not_submitted",
                "progress": sub.progress if sub else 0,
                "file": file_url,
                "submission_url": sub.submission_url if sub else "",
                "comment": sub.comment if sub else "",
                "teacher_comment": sub.teacher_comment if sub else "",
                "score": f"{sub.score}/{hw.max_score} ball" if sub and sub.score is not None else None,
                "numeric_score": sub.score if sub else None,
                "graded_at": sub.graded_at if sub else None,
            }
        )

    course = profile.group.course if profile.group else None
    external_qs = (
        ExternalTask.objects.filter(course=course).order_by("id")
        if course
        else ExternalTask.objects.none()
    )
    completed_ids = set(
        ExternalTaskCompletion.objects.filter(student=user, task__in=external_qs).values_list(
            "task_id", flat=True
        )
    )
    external_tasks = [
        {
            "id": t.id,
            "title": t.title,
            "platform": t.platform,
            "difficulty": t.difficulty,
            "coin_reward": t.coin_reward,
            "link": t.link,
            "is_completed": t.id in completed_ids,
        }
        for t in external_qs
    ]
    return {
        "homeworks": homeworks,
        "external_tasks": external_tasks,
    }


def get_grades_and_attendance_overview(
    user: User,
    *,
    month: int | None = None,
    year: int | None = None,
    attendance_filter: str | None = None,
) -> dict:
    profile = get_student_profile(user)
    today = timezone.localdate()
    target_month = month or today.month
    target_year = year or today.year

    group = profile.group
    if not group:
        return {
            "group_name": "Guruh biriktirilmagan",
            "month": target_month,
            "year": target_year,
            "attendance_today": [],
            "stats": [],
            "students": [],
        }

    latest_status_subq = Subquery(
        AttendanceRecord.objects.filter(
            group=group,
            student_id=OuterRef("user_id"),
            date__year=target_year,
            date__month=target_month,
        )
        .order_by("-date")
        .values("status")[:1]
    )
    group_profiles = (
        StudentProfile.objects.select_related("user")
        .filter(group=group, user__is_active=True, user__role=UserRole.STUDENT)
        .annotate(latest_status=latest_status_subq)
        .order_by("-points")
    )

    attendance_qs = AttendanceRecord.objects.filter(
        group=group,
        date__year=target_year,
        date__month=target_month,
    )
    att_stats = {
        row["student_id"]: row
        for row in attendance_qs.values("student_id").annotate(
            total=Count("id"),
            present=Count("id", filter=Q(status=AttendanceRecord.Status.PRESENT)),
        )
    }

    grades_qs = GradeRecord.objects.filter(
        group=group,
        recorded_date__year=target_year,
        recorded_date__month=target_month,
    )
    student_grades = {
        row["student_id"]: row
        for row in grades_qs.values("student_id").annotate(avg_score=Avg("score"))
    }
    student_medals = {}
    for gr in grades_qs.exclude(medal="").only("student_id", "medal").order_by("-recorded_date"):
        if gr.student_id not in student_medals:
            student_medals[gr.student_id] = gr.medal

    students_rows = []
    attendance_today_list = []
    att_percentages = []

    for sp in group_profiles:
        agg = att_stats.get(sp.user_id, {"total": 0, "present": 0})
        att_pct = round((agg["present"] / agg["total"]) * 100) if agg["total"] else 0
        if agg["total"]:
            att_percentages.append(att_pct)
        today_status = sp.latest_status or None
        if today_status is not None:
            attendance_today_list.append(today_status)

        if attendance_filter and today_status != attendance_filter:
            continue

        raw_avg = student_grades.get(sp.user_id, {}).get("avg_score")
        avg_sc = round(raw_avg) if raw_avg is not None else 0
        badge = (
            "Ma'lumot yo'q"
            if raw_avg is None
            else "A'lo"
            if avg_sc >= 90
            else "Yaxshi"
            if avg_sc >= 75
            else "Qoniqarli"
            if avg_sc >= 60
            else "Harakat kerak"
        )
        students_rows.append(
            {
                "id": str(sp.user_id),
                "name": sp.user.full_name,
                "attendance": att_pct,
                "today": today_status,
                "score": avg_sc,
                "badge": badge,
                "medal": student_medals.get(sp.user_id) or None,
            }
        )

    avg_att_val = round(sum(att_percentages) / len(att_percentages)) if att_percentages else 0
    highest_att_val = max(att_percentages) if att_percentages else 0
    lowest_att_val = min(att_percentages) if att_percentages else 0

    return {
        "group_name": group.name,
        "month": target_month,
        "year": target_year,
        "attendance_today": attendance_today_list,
        "stats": [
            {"id": "average-attendance", "label": "O'rtacha davomat", "value": avg_att_val, "trend": "", "is_low": False},
            {"id": "highest-result", "label": "Eng yuqori natija", "value": highest_att_val, "trend": "", "is_low": False},
            {"id": "lowest-result", "label": "Eng past natija", "value": lowest_att_val, "trend": "", "is_low": lowest_att_val < 60},
        ],
        "students": students_rows,
    }


def get_booking_availability(user: User, *, target_date: date) -> dict:
    profile = get_student_profile(user)
    mentor = profile.group.support_teacher if profile.group and profile.group.support_teacher else None
    busy_slots = set()
    if mentor:
        busy_slots = set(
            ExtraLessonBooking.objects.active()
            .filter(mentor=mentor, date=target_date)
            .values_list("time_slot", flat=True)
        )

    today = timezone.localdate()
    now_hhmm = timezone.localtime().strftime("%H:%M")

    mentor_profile = getattr(mentor, "teacher_profile", None) if mentor else None
    mentor_unavailable = bool(mentor_profile is not None and not mentor_profile.is_available_for_booking)

    def _is_slot_busy(slot_time: str) -> bool:
        if mentor_unavailable:
            return True
        if target_date < today:
            return True
        if target_date == today and slot_time <= now_hhmm:
            return True
        return slot_time in busy_slots

    slots = [{"time": t, "is_busy": _is_slot_busy(t)} for t in SLOT_TIMES]
    upcoming = list(
        ExtraLessonBooking.objects.active()
        .select_related("mentor")
        .filter(student=user, date__gte=timezone.localdate())
        .order_by("date", "time_slot")[:10]
    )
    return {
        "date": target_date,
        "mentor": {
            "id": str(mentor.id),
            "name": mentor.full_name,
            "role": "Support Teacher",
            "avatar_url": mentor.avatar.url if mentor.avatar else None,
            "is_available_for_booking": not mentor_unavailable,
        }
        if mentor
        else None,
        "slots": slots,
        "upcoming_bookings": upcoming,
    }


def get_extra_lessons(user: User, *, tab: str = "upcoming"):
    qs = ExtraLessonBooking.objects.select_related("mentor").filter(student=user)
    return qs.history() if tab == "history" else qs.active()


def get_weekly_activity_series(user: User) -> list[dict]:
    today = timezone.localdate()
    start_of_week = today - timedelta(days=today.weekday())
    day_codes = ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"]

    existing: dict = {}
    for item in WeeklyStudyActivity.objects.filter(
        student=user,
        date__gte=start_of_week,
        date__lte=start_of_week + timedelta(days=6),
    ):
        total_minutes = (
            int(item.minutes)
            if item.minutes > 0
            else int(round(float(item.hours) * 60))
        )
        existing[item.date] = total_minutes

    series = []
    for idx in range(7):
        day_date = start_of_week + timedelta(days=idx)
        minutes = existing.get(day_date, 0)
        series.append(
            {
                "day": day_codes[idx],
                "date": day_date.isoformat(),
                "hours": round(minutes / 60, 2),
                "minutes": minutes,
                "isToday": day_date == today,
            }
        )
    return series
