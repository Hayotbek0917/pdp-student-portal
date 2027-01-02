"""Read selectors powering all Teacher panel screens."""

from django.db.models import Avg, Count, OuterRef, Q, Subquery
from django.utils import timezone

from apps.academics.models import (
    AttendanceRecord,
    ExternalTask,
    ExternalTaskCompletion,
    ExtraLessonBooking,
    GradeRecord,
    Group,
    Homework,
    HomeworkSubmission,
    Lesson,
    ParentNotification,
    ScheduleSlot,
)
from apps.core.exceptions import DomainError
from apps.core.validators import extract_youtube_id
from apps.gamification.models import CoinTransaction
from apps.users.models import StudentProfile, User, UserRole

TEACHER_GIFT_REASON_PREFIX = "O'qituvchi sovg'asi ("

WEEKDAY_NAMES = {
    0: "Dushanba",
    1: "Seshanba",
    2: "Chorshanba",
    3: "Payshanba",
    4: "Juma",
    5: "Shanba",
    6: "Yakshanba",
}

WEEKDAY_SHORTS = {
    0: "Du",
    1: "Se",
    2: "Cho",
    3: "Pa",
    4: "Ju",
    5: "Sha",
    6: "Yak",
}

PARENT_NOTIFICATION_TEMPLATES = [
    {
        "code": ParentNotification.TemplateCode.HW,
        "label": "Uyga vazifa qilinmagan",
        "text": "Assalomu alaykum! Farzandingiz bugungi uyga vazifani bajarmadi. Iltimos, nazorat qilishingizni so'raymiz.",
    },
    {
        "code": ParentNotification.TemplateCode.LATE,
        "label": "Darsga kechikish",
        "text": "Assalomu alaykum! Farzandingiz bugun darsga kechikib keldi. Kelgusida o'z vaqtida qatnashishini so'raymiz.",
    },
    {
        "code": ParentNotification.TemplateCode.TALK,
        "label": "Darsda suhbatlashish",
        "text": "Assalomu alaykum! Farzandingiz dars jarayonida diqqatini jamlamay, suhbatlashib o'tirdi.",
    },
    {
        "code": ParentNotification.TemplateCode.ABSENT,
        "label": "Sababsiz kelmagan",
        "text": "Assalomu alaykum! Farzandingiz bugungi darsga sababsiz qatnashmadi. Sababini ma'lum qilishingizni so'raymiz.",
    },
    {
        "code": ParentNotification.TemplateCode.GRADE,
        "label": "Baholar pasaygan",
        "text": "Assalomu alaykum! Oxirgi darslarda farzandingizning o'zlashtirish ko'rsatkichlari pasaygan. Qo'shimcha mashq qilishni tavsiya qilamiz.",
    },
]


def get_teacher_groups_qs(teacher: User):
    if teacher.is_superuser:
        return Group.objects.select_related("course", "branch", "main_teacher", "support_teacher").filter(
            is_active=True
        )
    return (
        Group.objects.select_related("course", "branch", "main_teacher", "support_teacher")
        .filter(Q(main_teacher=teacher) | Q(support_teacher=teacher), is_active=True)
        .distinct()
    )


def get_authorized_group(teacher: User, group_id: int) -> Group:
    group = get_teacher_groups_qs(teacher).filter(id=group_id).first()
    if not group:
        raise DomainError("Guruh topilmadi yoki sizga biriktirilmagan.", code="group_forbidden", status_code=404)
    return group


def _compute_group_progress(group: Group) -> int:
    total = Lesson.objects.filter(module__course=group.course, is_published=True).count()
    if not total:
        return 0
    done = Lesson.objects.filter(
        module__course=group.course,
        is_published=True,
        status=Lesson.LessonStatus.DONE,
    ).count()
    return round((done / total) * 100)


def get_teacher_dashboard(teacher: User) -> dict:
    groups = list(
        get_teacher_groups_qs(teacher)
        .annotate(students_count=Count("students", distinct=True))
        .prefetch_related("schedule_slots")
    )
    group_ids = [g.id for g in groups]
    today = timezone.localdate()
    today_weekday = today.weekday()

    total_students = StudentProfile.objects.filter(
        group_id__in=group_ids,
        user__is_active=True,
        user__role=UserRole.STUDENT,
    ).count()

    att_agg = AttendanceRecord.objects.filter(group_id__in=group_ids).aggregate(
        total=Count("id"),
        present=Count("id", filter=Q(status=AttendanceRecord.Status.PRESENT)),
    )
    avg_attendance = round((att_agg["present"] / att_agg["total"]) * 100, 1) if att_agg["total"] else 0.0

    today_slots = list(
        ScheduleSlot.objects.select_related("group", "group__course")
        .filter(group_id__in=group_ids, weekday=today_weekday, is_active=True)
        .annotate(students_count=Count("group__students", distinct=True))
        .order_by("start_time")
    )
    today_schedule = [
        {
            "id": str(slot.id),
            "group_id": slot.group_id,
            "time": f"{slot.start_time:%H:%M} - {slot.end_time:%H:%M}",
            "title": slot.group.name,
            "room": slot.room or slot.group.room,
            "students_count": slot.students_count,
            "topic": slot.group.next_lesson_title,
            "is_today": True,
        }
        for slot in today_slots
    ]

    pending_submissions = HomeworkSubmission.objects.filter(
        homework__group_id__in=group_ids,
        status=HomeworkSubmission.Status.PENDING,
        submitted_at__isnull=False,
    ).count()

    pending_bookings = ExtraLessonBooking.objects.active().filter(
        mentor=teacher,
        date__gte=today,
    ).count()

    recent_subs = list(
        HomeworkSubmission.objects.select_related("homework", "homework__group", "student")
        .filter(homework__group_id__in=group_ids, submitted_at__isnull=False)
        .order_by("-submitted_at")[:5]
    )

    return {
        "teacher": {
            "id": str(teacher.id),
            "name": teacher.full_name,
            "role": teacher.get_role_display(),
        },
        "stats": {
            "groups_count": len(groups),
            "students_count": total_students,
            "today_lessons_count": len(today_schedule),
            "avg_attendance_percent": avg_attendance,
            "pending_homeworks_count": pending_submissions,
            "pending_bookings_count": pending_bookings,
        },
        "today_schedule": today_schedule,
        "recent_submissions": [
            {
                "id": s.id,
                "homework_id": s.homework_id,
                "homework_title": s.homework.title,
                "group_name": s.homework.group.name,
                "student_id": str(s.student_id),
                "student_name": s.student.full_name,
                "status": s.status,
                "submitted_at": s.submitted_at,
            }
            for s in recent_subs
        ],
    }


def list_teacher_groups(teacher: User, *, day_filter: str | None = None, search: str | None = None) -> list[dict]:
    qs = (
        get_teacher_groups_qs(teacher)
        .annotate(students_count=Count("students", distinct=True))
        .prefetch_related("schedule_slots")
    )
    if search:
        clean = search.strip()
        if clean:
            qs = qs.filter(Q(name__icontains=clean) | Q(course__title__icontains=clean))

    today_weekday = timezone.localdate().weekday()
    results = []
    for g in qs:
        slots = [s for s in g.schedule_slots.all() if s.is_active]
        weekdays = sorted({s.weekday for s in slots})
        has_today = today_weekday in weekdays
        if day_filter == "today" and not has_today:
            continue

        days_text = ", ".join(WEEKDAY_NAMES.get(d, "") for d in weekdays)
        time_text = f"{slots[0].start_time:%H:%M} - {slots[0].end_time:%H:%M}" if slots else ""
        results.append(
            {
                "id": g.id,
                "name": g.name,
                "category": g.course.title,
                "course_id": g.course_id,
                "branch_name": g.branch.name,
                "room": g.room,
                "days": days_text,
                "weekdays": weekdays,
                "time": time_text or g.schedule_text,
                "has_today": has_today,
                "students_count": g.students_count,
                "progress": _compute_group_progress(g),
                "next_lesson_title": g.next_lesson_title,
                "main_teacher_name": g.main_teacher.full_name if g.main_teacher else "",
                "support_teacher_name": g.support_teacher.full_name if g.support_teacher else "",
            }
        )
    return results


def _abs_avatar_url(request, user: User) -> str | None:
    if not user.avatar:
        return None
    try:
        url = user.avatar.url
    except ValueError:
        return None
    return request.build_absolute_uri(url) if request else url


def get_teacher_group_detail(teacher: User, group_id: int, *, request=None) -> dict:
    group = get_authorized_group(teacher, group_id)
    att_subq = AttendanceRecord.objects.filter(group=group, student_id=OuterRef("user_id"))
    profiles = list(
        StudentProfile.objects.select_related("user")
        .filter(group=group, user__is_active=True, user__role=UserRole.STUDENT)
        .prefetch_related("user__parent_contacts")
        .annotate(
            total_att=Count("user__attendance_records", filter=Q(user__attendance_records__group=group)),
            present_att=Count(
                "user__attendance_records",
                filter=Q(
                    user__attendance_records__group=group,
                    user__attendance_records__status=AttendanceRecord.Status.PRESENT,
                ),
            ),
            avg_grade=Avg("user__grade_records__score", filter=Q(user__grade_records__group=group)),
            latest_status=Subquery(att_subq.order_by("-date").values("status")[:1]),
        )
        .order_by("user__full_name")
    )

    roster = [
        {
            "id": str(sp.user_id),
            "full_name": sp.user.full_name,
            "phone": sp.user.phone,
            "initials": sp.user.initials,
            "avatar_url": _abs_avatar_url(request, sp.user),
            "coins": sp.coins,
            "points": sp.points,
            "attendance_percent": round((sp.present_att / sp.total_att) * 100) if sp.total_att else 0,
            "avg_grade": round(sp.avg_grade) if sp.avg_grade is not None else 0,
            "latest_status": sp.latest_status,
            "parent_contacts": [
                {
                    "id": pc.id,
                    "relation": pc.relation,
                    "relation_label": pc.get_relation_display(),
                    "full_name": pc.full_name,
                    "phone": pc.phone,
                    "is_primary": pc.is_primary,
                }
                for pc in sp.user.parent_contacts.all()
            ],
        }
        for sp in profiles
    ]

    return {
        "id": group.id,
        "name": group.name,
        "course_id": group.course_id,
        "course_title": group.course.title,
        "branch_name": group.branch.name,
        "room": group.room,
        "schedule_text": group.schedule_text,
        "next_lesson_title": group.next_lesson_title,
        "progress": _compute_group_progress(group),
        "students_count": len(roster),
        "students": roster,
    }


def list_teacher_group_lessons(teacher: User, group_id: int, *, request=None) -> dict:
    group = get_authorized_group(teacher, group_id)
    lessons = list(
        Lesson.objects.select_related("module")
        .prefetch_related("materials")
        .filter(module__course=group.course)
        .order_by("module__order", "order")
    )
    modules_count = len({lesson.module_id for lesson in lessons})
    done_count = sum(1 for lesson in lessons if lesson.status == Lesson.LessonStatus.DONE)

    items = []
    for lesson in lessons:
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
                "module_id": lesson.module_id,
                "module_order": lesson.module.order,
                "module_title": lesson.module.title,
                "order": lesson.order,
                "lesson_number": lesson.lesson_number or f"{lesson.module.order}.{lesson.order}",
                "title": lesson.title,
                "subtitle": lesson.subtitle,
                "duration_minutes": lesson.duration_minutes,
                "video_url": lesson.video_url,
                "video_file_url": video_file_url,
                "youtube_id": extract_youtube_id(lesson.video_url),
                "material_url": lesson.material_url,
                "status": lesson.status,
                "is_published": lesson.is_published,
                "published_at": lesson.published_at,
                "materials": materials,
            }
        )

    return {
        "group_id": group.id,
        "group_name": group.name,
        "course_id": group.course_id,
        "course_title": group.course.title,
        "mentor_name": group.main_teacher.full_name if group.main_teacher else teacher.full_name,
        "modules_count": modules_count,
        "total_lessons": len(items),
        "done_lessons": done_count,
        "progress_percent": round((done_count / len(items)) * 100) if items else 0,
        "next_lesson_title": group.next_lesson_title,
        "lessons": items,
    }


def list_teacher_schedule(
    teacher: User,
    *,
    weekday: int | None = None,
    group_id: int | None = None,
) -> dict:
    group_ids = list(get_teacher_groups_qs(teacher).values_list("id", flat=True))
    qs = (
        ScheduleSlot.objects.select_related("group", "group__course")
        .filter(group_id__in=group_ids, is_active=True)
        .annotate(students_count=Count("group__students", distinct=True))
        .order_by("weekday", "start_time")
    )
    if weekday is not None:
        qs = qs.filter(weekday=weekday)
    if group_id is not None:
        qs = qs.filter(group_id=group_id)

    slots = list(qs)
    days_map: dict[int, list[dict]] = {d: [] for d in range(6)}
    unique_groups = set()
    total_students = 0
    for s in slots:
        if s.group_id not in unique_groups:
            unique_groups.add(s.group_id)
            total_students += s.students_count
        days_map.setdefault(s.weekday, []).append(
            {
                "id": s.id,
                "group_id": s.group_id,
                "group_name": s.group.name,
                "course_title": s.group.course.title,
                "weekday": s.weekday,
                "weekday_name": WEEKDAY_NAMES.get(s.weekday, ""),
                "start_time": s.start_time.strftime("%H:%M"),
                "end_time": s.end_time.strftime("%H:%M"),
                "time_range": f"{s.start_time:%H:%M} - {s.end_time:%H:%M}",
                "room": s.room or s.group.room,
                "students_count": s.students_count,
            }
        )

    today_weekday = timezone.localdate().weekday()
    days = [
        {
            "weekday": d,
            "day": WEEKDAY_NAMES[d],
            "short": WEEKDAY_SHORTS[d],
            "is_today": d == today_weekday,
            "items": days_map[d],
        }
        for d in range(6)
        if weekday is None or d == weekday
    ]
    return {
        "summary": {
            "weekly_lessons_count": len(slots),
            "groups_count": len(unique_groups),
            "students_count": total_students,
        },
        "days": days,
    }


def list_teacher_bookings(teacher: User, *, tab: str = "upcoming") -> list[ExtraLessonBooking]:
    qs = ExtraLessonBooking.objects.select_related("student", "mentor").filter(mentor=teacher)
    return list(qs.history() if tab == "history" else qs.active().order_by("date", "time_slot"))


def list_teacher_homeworks(teacher: User, *, group_id: int | None = None) -> list[dict]:
    group_ids = list(get_teacher_groups_qs(teacher).values_list("id", flat=True))
    qs = (
        Homework.objects.select_related("group", "lesson")
        .filter(group_id__in=group_ids)
        .annotate(
            total_students=Count("group__students", distinct=True),
            submitted_count=Count("submissions", filter=Q(submissions__submitted_at__isnull=False), distinct=True),
            checked_count=Count(
                "submissions",
                filter=Q(submissions__status=HomeworkSubmission.Status.CHECKED),
                distinct=True,
            ),
        )
        .order_by("-deadline")
    )
    if group_id is not None:
        qs = qs.filter(group_id=group_id)

    return [
        {
            "id": hw.id,
            "group_id": hw.group_id,
            "group_name": hw.group.name,
            "lesson_id": hw.lesson_id,
            "subject": hw.subject,
            "title": hw.title,
            "description": hw.description,
            "deadline": hw.deadline,
            "max_score": hw.max_score,
            "status": hw.status,
            "completed_count": hw.submitted_count,
            "checked_count": hw.checked_count,
            "total_students": hw.total_students,
        }
        for hw in qs
    ]


def list_homework_submissions(teacher: User, homework_id: int, *, request=None) -> dict:
    hw = Homework.objects.select_related("group").filter(id=homework_id).first()
    if not hw:
        raise DomainError("Uyga vazifa topilmadi.", code="homework_not_found", status_code=404)
    get_authorized_group(teacher, hw.group_id)

    students = list(
        StudentProfile.objects.select_related("user")
        .filter(group_id=hw.group_id, user__is_active=True, user__role=UserRole.STUDENT)
        .order_by("user__full_name")
    )
    subs_map = {
        s.student_id: s
        for s in HomeworkSubmission.objects.filter(homework=hw).select_related("graded_by")
    }
    rows = []
    for sp in students:
        sub = subs_map.get(sp.user_id)
        file_url = None
        if sub and sub.file:
            file_url = request.build_absolute_uri(sub.file.url) if request else sub.file.url
        rows.append(
            {
                "submission_id": sub.id if sub else None,
                "student_id": str(sp.user_id),
                "student_name": sp.user.full_name,
                "student_initials": sp.user.initials,
                "status": sub.status if sub else "not_submitted",
                "progress": sub.progress if sub else 0,
                "file_url": file_url,
                "submission_url": sub.submission_url if sub else "",
                "comment": sub.comment if sub else "",
                "teacher_comment": sub.teacher_comment if sub else "",
                "score": sub.score if sub else None,
                "coins_awarded": sub.coins_awarded if sub else 0,
                "submitted_at": sub.submitted_at if sub else None,
                "graded_at": sub.graded_at if sub else None,
                "graded_by_name": sub.graded_by.full_name if sub and sub.graded_by else None,
            }
        )
    return {
        "homework": {
            "id": hw.id,
            "title": hw.title,
            "group_id": hw.group_id,
            "group_name": hw.group.name,
            "max_score": hw.max_score,
            "deadline": hw.deadline,
        },
        "submissions": rows,
    }


def list_teacher_problems(teacher: User, *, course_id: int | None = None) -> list[dict]:
    course_ids = list(get_teacher_groups_qs(teacher).values_list("course_id", flat=True).distinct())
    qs = ExternalTask.objects.select_related("course").filter(course_id__in=course_ids)
    if course_id is not None:
        qs = qs.filter(course_id=course_id)

    tasks = list(qs.order_by("id"))
    total_by_course = dict(
        StudentProfile.objects.filter(
            group__course_id__in=course_ids,
            user__is_active=True,
            user__role=UserRole.STUDENT,
        )
        .values("group__course_id")
        .annotate(cnt=Count("id"))
        .values_list("group__course_id", "cnt")
    )
    solved_by_task = dict(
        ExternalTaskCompletion.objects.filter(
            task__in=tasks,
            student__is_active=True,
            student__role=UserRole.STUDENT,
            student__student_profile__group__course_id__in=course_ids,
        )
        .values("task_id")
        .annotate(cnt=Count("id"))
        .values_list("task_id", "cnt")
    )

    return [
        {
            "id": t.id,
            "course_id": t.course_id,
            "course_title": t.course.title,
            "title": t.title,
            "platform": t.platform,
            "difficulty": t.difficulty,
            "difficulty_label": t.get_difficulty_display(),
            "coin_reward": t.coin_reward,
            "link": t.link,
            "solved_count": solved_by_task.get(t.id, 0),
            "total_students": total_by_course.get(t.course_id, 0),
        }
        for t in tasks
    ]


def get_teacher_problem_completions(teacher: User, task_id: int) -> dict:
    task = ExternalTask.objects.select_related("course").filter(id=task_id).first()
    if not task:
        raise DomainError("Masala topilmadi.", code="problem_not_found", status_code=404)

    has_access = teacher.is_superuser or get_teacher_groups_qs(teacher).filter(
        course_id=task.course_id
    ).exists()
    if not has_access:
        raise DomainError("Bu masalani ko'rish huquqingiz yo'q.", code="problem_forbidden", status_code=403)

    allowed_groups = get_teacher_groups_qs(teacher)
    profiles_qs = StudentProfile.objects.select_related("user", "group").filter(
        group__course_id=task.course_id,
        user__is_active=True,
        user__role=UserRole.STUDENT,
    )
    if not teacher.is_superuser:
        profiles_qs = profiles_qs.filter(group__in=allowed_groups)
    profiles = list(profiles_qs.order_by("user__full_name"))
    completions_by_student = {
        c.student_id: c
        for c in ExternalTaskCompletion.objects.filter(task=task)
    }

    rows = []
    solved_count = 0
    for sp in profiles:
        comp = completions_by_student.get(sp.user_id)
        is_solved = comp is not None
        if is_solved:
            solved_count += 1
        rows.append(
            {
                "student_id": str(sp.user_id),
                "student_name": sp.user.full_name,
                "student_initials": sp.user.initials,
                "group_name": sp.group.name if sp.group else "",
                "is_solved": is_solved,
                "solved_at": comp.created_at if comp else None,
                "solution_url": comp.solution_url if comp else "",
            }
        )

    rows.sort(key=lambda r: (not r["is_solved"], r["student_name"].lower()))
    return {
        "problem": {
            "id": task.id,
            "title": task.title,
            "course_title": task.course.title,
            "difficulty": task.difficulty,
            "link": task.link,
        },
        "solved_count": solved_count,
        "unsolved_count": len(rows) - solved_count,
        "total_students": len(rows),
        "students": rows,
    }


def get_teacher_attendance_sheet(teacher: User, group_id: int, *, target_date, request=None) -> dict:
    group = get_authorized_group(teacher, group_id)
    profiles = list(
        StudentProfile.objects.select_related("user")
        .filter(group=group, user__is_active=True, user__role=UserRole.STUDENT)
        .prefetch_related("user__parent_contacts")
        .order_by("user__full_name")
    )
    day_records = {
        r.student_id: r
        for r in AttendanceRecord.objects.filter(group=group, date=target_date)
    }
    att_stats = {
        row["student_id"]: row
        for row in AttendanceRecord.objects.filter(group=group)
        .values("student_id")
        .annotate(
            total=Count("id"),
            present=Count("id", filter=Q(status=AttendanceRecord.Status.PRESENT)),
        )
    }
    grade_stats = {
        row["student_id"]: round(row["avg_score"])
        for row in GradeRecord.objects.filter(group=group)
        .values("student_id")
        .annotate(avg_score=Avg("score"))
    }

    counts = {
        "present": 0,
        "excused": 0,
        "absent": 0,
        "unmarked": 0,
    }
    rows = []
    for sp in profiles:
        rec = day_records.get(sp.user_id)
        m_agg = att_stats.get(sp.user_id, {"total": 0, "present": 0})
        att_pct = round((m_agg["present"] / m_agg["total"]) * 100) if m_agg["total"] else 0
        status_val = rec.status if rec else None
        if status_val == AttendanceRecord.Status.PRESENT:
            counts["present"] += 1
        elif status_val == AttendanceRecord.Status.EXCUSED:
            counts["excused"] += 1
        elif status_val == AttendanceRecord.Status.ABSENT:
            counts["absent"] += 1
        else:
            counts["unmarked"] += 1

        rows.append(
            {
                "student_id": str(sp.user_id),
                "name": sp.user.full_name,
                "initial": sp.user.initials,
                "avatar_url": _abs_avatar_url(request, sp.user),
                "attendance_percent": att_pct,
                "grade": grade_stats.get(sp.user_id, 0),
                "status": status_val,
                "note": rec.note if rec else "",
                "parent_contacts": [
                    {
                        "id": pc.id,
                        "relation": pc.relation,
                        "relation_label": pc.get_relation_display(),
                        "full_name": pc.full_name,
                        "phone": pc.phone,
                    }
                    for pc in sp.user.parent_contacts.all()
                ],
            }
        )

    grades_list = [r["grade"] for r in rows if r["grade"] > 0]
    avg_grade = round(sum(grades_list) / len(grades_list), 1) if grades_list else 0.0
    avg_attendance = round(sum(r["attendance_percent"] for r in rows) / len(rows)) if rows else 0
    highest = max(rows, key=lambda r: r["attendance_percent"], default=None)
    lowest = min(rows, key=lambda r: r["attendance_percent"], default=None)
    marked_total = counts["present"] + counts["excused"] + counts["absent"]

    return {
        "group_id": group.id,
        "group_name": group.name,
        "date": target_date.isoformat(),
        "summary": {
            **counts,
            "present_percent": round((counts["present"] / marked_total) * 100) if marked_total else 0,
            "avg_attendance": avg_attendance,
            "avg_grade": avg_grade,
            "highest_student": highest["name"] if highest else None,
            "highest_attendance": highest["attendance_percent"] if highest else 0,
            "lowest_student": lowest["name"] if lowest else None,
            "lowest_attendance": lowest["attendance_percent"] if lowest else 0,
        },
        "students": rows,
    }


def list_parent_notifications(teacher: User, *, group_id: int | None = None):
    group_ids = list(get_teacher_groups_qs(teacher).values_list("id", flat=True))
    qs = ParentNotification.objects.select_related("student", "parent", "group").filter(
        group_id__in=group_ids
    )
    if group_id is not None:
        qs = qs.filter(group_id=group_id)
    return qs


def teacher_search(teacher: User, *, query: str) -> dict:
    q = (query or "").strip()
    if not q:
        return {"groups": [], "students": [], "lessons": [], "homeworks": []}

    groups_qs = get_teacher_groups_qs(teacher)
    group_ids = list(groups_qs.values_list("id", flat=True))
    course_ids = list(groups_qs.values_list("course_id", flat=True).distinct())

    return {
        "groups": list(groups_qs.filter(name__icontains=q).values("id", "name")[:5]),
        "students": [
            {"id": str(sp.user_id), "full_name": sp.user.full_name, "group_name": sp.group.name if sp.group else ""}
            for sp in StudentProfile.objects.select_related("user", "group")
            .filter(group_id__in=group_ids, user__full_name__icontains=q)[:5]
        ],
        "lessons": list(
            Lesson.objects.filter(module__course_id__in=course_ids, title__icontains=q).values(
                "id", "lesson_number", "title"
            )[:5]
        ),
        "homeworks": list(
            Homework.objects.filter(group_id__in=group_ids, title__icontains=q).values(
                "id", "title", "group_id"
            )[:5]
        ),
    }


def list_teacher_coin_gifts(teacher: User, *, group_id: int | None = None, limit: int = 20) -> list[dict]:
    """List recent coins/points gifts awarded by teachers within authorized groups."""
    groups_qs = get_teacher_groups_qs(teacher)
    if group_id is not None:
        groups_qs = groups_qs.filter(id=group_id)
    group_ids = list(groups_qs.values_list("id", flat=True))
    if not group_ids:
        return []

    qs = (
        CoinTransaction.objects.select_related("student", "student__student_profile", "student__student_profile__group")
        .filter(
            source=CoinTransaction.Source.BONUS,
            reason__startswith=TEACHER_GIFT_REASON_PREFIX,
            student__student_profile__group_id__in=group_ids,
        )
        .order_by("-created_at")[:limit]
    )

    return [
        {
            "id": str(tx.id),
            "student_id": str(tx.student_id),
            "student_name": tx.student.full_name,
            "student_initials": tx.student.initials,
            "group_name": (
                tx.student.student_profile.group.name
                if hasattr(tx.student, "student_profile") and tx.student.student_profile.group
                else ""
            ),
            "amount": tx.amount,
            "balance_after": tx.balance_after,
            "reason": tx.reason,
            "created_at": tx.created_at,
        }
        for tx in qs
    ]
