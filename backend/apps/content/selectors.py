"""Selectors for Library, Events, Vacancies, and the aggregated Dashboard payload."""

from datetime import timedelta

from django.db.models import Count, Exists, OuterRef, Q, Sum
from django.utils import timezone

from apps.academics.models import Homework, HomeworkSubmission
from apps.academics.selectors import get_weekly_activity_series
from apps.content.models import Event, EventRegistration, LibraryResource, ServiceItem, Vacancy
from apps.core.models import resolve_localized
from apps.gamification.models import CoinTransaction, MiniGame
from apps.gamification.selectors import get_student_rank
from apps.users.models import StudentProfile, User, UserRole
from apps.users.selectors import get_student_profile


def get_library_resources(*, search: str | None = None, resource_type: str | None = None):
    qs = LibraryResource.objects.all()
    if resource_type:
        qs = qs.filter(resource_type=resource_type)
    if search:
        qs = qs.filter(Q(title__icontains=search) | Q(author__icontains=search))
    return qs


def get_events_for_student(user: User):
    reg_subquery = EventRegistration.objects.filter(event=OuterRef("pk"), student=user)
    return (
        Event.objects.filter(is_active=True)
        .annotate(
            registered_count=Count("registrations"),
            is_registered=Exists(reg_subquery),
        )
        .order_by("event_date", "id")
    )


def get_active_vacancies(*, search: str | None = None):
    qs = Vacancy.objects.filter(is_active=True)
    if search:
        qs = qs.filter(Q(title__icontains=search) | Q(company__icontains=search))
    return qs


def _abs_media_url(request, file_field) -> str | None:
    if not file_field:
        return None
    try:
        url = file_field.url
    except ValueError:
        return None
    return request.build_absolute_uri(url) if request else url


def get_dashboard_payload(user: User, *, lang: str = "uz", request=None) -> dict:
    """Build exact `DashboardData` contract expected by `src/features/dashboard/types/dashboard.types.ts`."""
    profile = get_student_profile(user)
    rank_place = get_student_rank(profile)

    # Active Homework (nearest upcoming unsubmitted deadline, falling back to latest)
    active_hw = None
    if profile.group:
        submitted_ids = HomeworkSubmission.objects.filter(
            student=user,
            status=HomeworkSubmission.Status.CHECKED,
        ).values_list("homework_id", flat=True)
        hw = (
            Homework.objects.filter(group=profile.group, deadline__gte=timezone.now())
            .exclude(id__in=submitted_ids)
            .order_by("deadline")
            .first()
            or Homework.objects.filter(group=profile.group).order_by("-deadline").first()
        )
        if hw:
            sub = HomeworkSubmission.objects.filter(homework=hw, student=user).first()
            active_hw = {
                "id": str(hw.id),
                "subject": hw.subject,
                "title": hw.title,
                "progress": sub.progress if sub else 0,
                "deadlineText": timezone.localtime(hw.deadline).strftime("%d.%m.%Y · %H:%M"),
            }
    if not active_hw:
        active_hw = {
            "id": "0",
            "subject": "PDP",
            "title": "Faol uyga vazifa mavjud emas",
            "progress": 0,
            "deadlineText": "—",
        }

    # Upcoming Lesson
    group = profile.group
    teacher_name = (
        group.main_teacher.full_name
        if group and group.main_teacher
        else "PDP Mentor"
    )
    upcoming_lesson = {
        "id": str(group.id) if group else "0",
        "title": group.next_lesson_title if group else "Navbatdagi dars",
        "teacherName": teacher_name,
        "teacherAvatarUrl": _abs_media_url(request, group.main_teacher.avatar)
        if group and group.main_teacher
        else None,
        "dateText": (
            timezone.localtime(group.next_lesson_at).strftime("%d.%m.%Y · %H:%M")
            if group and group.next_lesson_at
            else (group.schedule_text if group else "—")
        ),
    }

    # Group Leaders (Top 3 active students in group)
    leaders_qs = (
        StudentProfile.objects.select_related("user")
        .filter(group=group, user__is_active=True, user__role=UserRole.STUDENT)
        .order_by("-points")[:3]
        if group
        else StudentProfile.objects.none()
    )
    group_leaders = [
        {
            "id": str(sp.user_id),
            "name": sp.user.full_name.split()[0],
            "points": sp.points,
            "avatarUrl": _abs_media_url(request, sp.user.avatar),
        }
        for sp in leaders_qs
    ]

    # Coin progress (calendar week starting Monday — matches CoinsPage)
    now_local = timezone.localtime(timezone.now())
    today_start = now_local.replace(hour=0, minute=0, second=0, microsecond=0)
    week_start = today_start - timedelta(days=today_start.weekday())
    weekly_earned = (
        CoinTransaction.objects.filter(student=user, amount__gt=0, created_at__gte=week_start)
        .aggregate(total=Sum("amount"))["total"]
        or 0
    )

    mini_games = [
        {"id": str(g.id), "title": g.title, "imageUrl": g.image_url or None}
        for g in MiniGame.objects.filter(is_active=True)[:3]
    ]

    library_items = []
    for rtype in ("podcast", "video", "book"):
        lib = LibraryResource.objects.filter(resource_type=rtype).order_by("id").first()
        if lib:
            library_items.append(
                {
                    "id": str(lib.id),
                    "title": lib.title,
                    "type": lib.resource_type,
                    "meta": lib.meta or lib.author,
                    "imageUrl": lib.image_url or None,
                }
            )

    services = [
        {
            "id": str(svc.id),
            "title": resolve_localized(svc, "title", lang),
            "description": resolve_localized(svc, "description", lang),
            "icon": svc.icon,
            "link": svc.link or None,
        }
        for svc in ServiceItem.objects.filter(is_active=True)
    ]

    return {
        "student": {
            "id": str(user.id),
            "name": user.full_name,
            "role": profile.role_title,
            "avatarUrl": _abs_media_url(request, user.avatar),
        },
        "stats": {
            "coins": profile.coins,
            "points": profile.points,
            "ratingPlace": rank_place,
            "ratingDelta": profile.rating_delta,
        },
        "level": profile.level,
        "streak": profile.streak_days,
        "coins": profile.coins,
        "rank": profile.rank_label,
        "name": user.full_name,
        "role": profile.role_title,
        "homework": active_hw,
        "upcomingLesson": upcoming_lesson,
        "groupLeaders": group_leaders,
        "coinProgress": {
            "weeklyEarned": int(weekly_earned),
            "level": f"Level {profile.level}",
            "description": "Davomat, o'yinlar va o'qituvchi sovg'alari orqali tangalar yig'ing",
        },
        "miniGames": mini_games,
        "weeklyActivity": get_weekly_activity_series(user),
        "library": library_items,
        "services": services,
    }
