"""Services for Student & Teacher Mock Exams and Trial Interview Q&A Bank."""

from django.db import transaction
from django.db.models import Count, Max, Q
from django.utils import timezone

from apps.academics.teacher_selectors import get_authorized_group, get_teacher_groups_qs
from apps.assessments.models import (
    MockAttempt,
    MockModule,
    MockQuestion,
    TrialQuestion,
    TrialQuestionProgress,
)
from apps.communication.services import push_user_notification
from apps.core.exceptions import DomainError
from apps.users.models import StudentProfile, User
from apps.users.selectors import get_student_profile


def list_student_mock_modules(user: User):
    profile = get_student_profile(user)
    if not profile.group:
        return MockModule.objects.none()
    return (
        MockModule.objects.filter(course=profile.group.course)
        .filter(Q(group__isnull=True) | Q(group=profile.group))
        .annotate(questions_count=Count("questions"))
        .order_by("order", "id")
    )


def get_student_mock_questions(user: User, module_id: int) -> tuple[MockModule, list[MockQuestion]]:
    module = list_student_mock_modules(user).filter(id=module_id).first()
    if not module:
        raise DomainError("Mock modul topilmadi.", code="mock_module_not_found", status_code=404)
    if not module.is_unlocked:
        raise DomainError("Bu mock modul hali ochilmagan.", code="mock_module_locked", status_code=403)
    return module, list(module.questions.all())


@transaction.atomic
def start_mock_attempt(*, user: User, module_id: int) -> MockAttempt:
    module = list_student_mock_modules(user).filter(id=module_id).first()
    if not module:
        raise DomainError("Mock modul topilmadi.", code="mock_module_not_found", status_code=404)
    if not module.is_unlocked:
        raise DomainError("Bu mock modul hali ochilmagan.", code="mock_module_locked", status_code=403)

    # Serialize concurrent attempt starts per student
    User.objects.select_for_update().get(pk=user.pk)
    existing = (
        MockAttempt.objects.select_for_update()
        .filter(student=user, module=module, status=MockAttempt.Status.IN_PROGRESS)
        .first()
    )
    if existing:
        return existing
    return MockAttempt.objects.create(student=user, module=module, status=MockAttempt.Status.IN_PROGRESS)


@transaction.atomic
def finish_mock_attempt(*, user: User, attempt_id, answers: dict) -> MockAttempt:
    attempt = (
        MockAttempt.objects.select_for_update(of=("self",))
        .select_related("module", "module__group")
        .filter(id=attempt_id, student=user)
        .first()
    )
    if not attempt:
        raise DomainError("Imtihon urinishi topilmadi.", code="attempt_not_found", status_code=404)
    if attempt.status != MockAttempt.Status.IN_PROGRESS:
        raise DomainError("Bu urinish allaqachon yakunlangan.", code="attempt_already_finished")

    attempt.answers = answers
    attempt.status = MockAttempt.Status.COMPLETED
    attempt.finished_at = timezone.now()
    attempt.save(update_fields=["answers", "status", "finished_at", "updated_at"])

    tids: list[str] = []
    if attempt.module.group:
        tids = [
            str(uid)
            for uid in (attempt.module.group.main_teacher_id, attempt.module.group.support_teacher_id)
            if uid
        ]
    else:
        sp = StudentProfile.objects.select_related("group").filter(user=user).first()
        if sp and sp.group:
            tids = [
                str(uid)
                for uid in (sp.group.main_teacher_id, sp.group.support_teacher_id)
                if uid
            ]
    if tids:
        transaction.on_commit(
            lambda: [
                push_user_notification(
                    user_id=tid,
                    title="Mock imtihon topshirildi",
                    description=f"{user.full_name} — \"{attempt.module.title}\" mock imtihonini yakunladi.",
                    notif_type="info",
                    action_url="/teacher/mock-exams",
                )
                for tid in tids
            ]
        )
    return attempt


def get_student_trial_questions(user: User, *, tier: str | None = None) -> dict:
    profile = get_student_profile(user)
    course = profile.group.course if profile.group else None
    if not course:
        return {
            "stats": {
                "junior": {"learned": 0, "total": 0},
                "middle": {"learned": 0, "total": 0},
                "senior": {"learned": 0, "total": 0},
            },
            "questions": [],
        }

    all_qs = list(TrialQuestion.objects.filter(course=course).order_by("tier", "order", "id"))
    learned_ids = set(
        TrialQuestionProgress.objects.filter(
            student=user,
            question__course=course,
            is_learned=True,
        ).values_list("question_id", flat=True)
    )

    stats = {
        t: {"learned": 0, "total": 0}
        for t in (TrialQuestion.Tier.JUNIOR, TrialQuestion.Tier.MIDDLE, TrialQuestion.Tier.SENIOR)
    }
    questions = []
    for q in all_qs:
        stats[q.tier]["total"] += 1
        is_learned = q.id in learned_ids
        if is_learned:
            stats[q.tier]["learned"] += 1
        if tier and q.tier != tier:
            continue
        q.is_learned = is_learned
        questions.append(q)

    return {"stats": stats, "questions": questions}


@transaction.atomic
def toggle_trial_question_learned(*, user: User, question_id: int) -> dict:
    profile = get_student_profile(user)
    course = profile.group.course if profile.group else None
    question = TrialQuestion.objects.filter(id=question_id).first()
    if not question:
        raise DomainError("Savol topilmadi.", code="question_not_found", status_code=404)
    if not course or question.course_id != course.id:
        raise DomainError("Bu savol sizning kursingizga tegishli emas.", code="question_forbidden", status_code=403)

    prog, _ = TrialQuestionProgress.objects.select_for_update().get_or_create(
        student=user,
        question=question,
    )
    prog.is_learned = not prog.is_learned
    prog.learned_at = timezone.now() if prog.is_learned else None
    prog.save(update_fields=["is_learned", "learned_at", "updated_at"])
    return {"question_id": question.id, "is_learned": prog.is_learned}


# ---------------------------------------------------------------------------
# Teacher Mock & Trial Exam services
# ---------------------------------------------------------------------------


def _teacher_course_ids(teacher: User) -> list[int]:
    return list(get_teacher_groups_qs(teacher).values_list("course_id", flat=True).distinct())


def list_teacher_mock_modules(teacher: User):
    groups = get_teacher_groups_qs(teacher)
    course_ids = list(groups.values_list("course_id", flat=True).distinct())
    qs = MockModule.objects.filter(course_id__in=course_ids)
    if not teacher.is_superuser:
        qs = qs.filter(Q(group__isnull=True) | Q(group__in=groups))
    return qs.annotate(questions_count=Count("questions")).order_by("course_id", "order", "id")


@transaction.atomic
def create_mock_module(teacher: User, data: dict) -> MockModule:
    group = None
    if data.get("group_id") is not None:
        group = get_authorized_group(teacher, data["group_id"])
        course_id = group.course_id
    elif data.get("course_id") is not None:
        course_id = data["course_id"]
        if not teacher.is_superuser and course_id not in _teacher_course_ids(teacher):
            raise DomainError("Bu kurs sizga biriktirilmagan.", code="course_forbidden", status_code=403)
    else:
        first_group = get_teacher_groups_qs(teacher).first()
        if not first_group:
            raise DomainError("Sizga guruh biriktirilmagan.", code="no_group")
        group = first_group
        course_id = first_group.course_id

    next_order = data.get("order") or (
        (MockModule.objects.filter(course_id=course_id).aggregate(m=Max("order"))["m"] or 0) + 1
    )
    key = (data.get("key") or "").strip() or f"m{next_order}"
    return MockModule.objects.create(
        course_id=course_id,
        group=group,
        order=next_order,
        key=key,
        title=data["title"].strip(),
        subtitle=data.get("subtitle", "").strip(),
        duration_minutes=data.get("duration_minutes", 45),
        is_unlocked=data.get("is_unlocked", True),
        created_by=teacher,
    )


@transaction.atomic
def add_mock_question(teacher: User, module_id: int, data: dict) -> MockQuestion:
    module = list_teacher_mock_modules(teacher).filter(id=module_id).first()
    if not module:
        raise DomainError("Mock modul topilmadi.", code="mock_module_not_found", status_code=404)
    next_order = data.get("order") or (
        (MockQuestion.objects.filter(module=module).aggregate(m=Max("order"))["m"] or 0) + 1
    )
    return MockQuestion.objects.create(
        module=module,
        order=next_order,
        heading=data["heading"].strip(),
        subtitle=data.get("subtitle", "").strip(),
        body=data["body"].strip(),
        code_snippet=data.get("code_snippet", ""),
        created_by=teacher,
    )


@transaction.atomic
def grade_mock_attempt(teacher: User, attempt_id, *, score: int, teacher_feedback: str = "") -> MockAttempt:
    attempt = (
        MockAttempt.objects.select_for_update()
        .select_related("module", "student")
        .filter(id=attempt_id)
        .first()
    )
    if not attempt:
        raise DomainError("Urinish topilmadi.", code="attempt_not_found", status_code=404)
    if attempt.status == MockAttempt.Status.IN_PROGRESS:
        raise DomainError(
            "Hali yakunlanmagan urinishni baholab bo'lmaydi.",
            code="attempt_in_progress",
            status_code=400,
        )
    if not teacher.is_superuser:
        teacher_group_ids = set(get_teacher_groups_qs(teacher).values_list("id", flat=True))
        if attempt.module.group_id is not None and attempt.module.group_id not in teacher_group_ids:
            raise DomainError("Bu urinishni baholash huquqingiz yo'q.", code="attempt_forbidden", status_code=403)
        if not StudentProfile.objects.filter(
            user_id=attempt.student_id, group_id__in=teacher_group_ids
        ).exists():
            raise DomainError("Bu o'quvchi sizning guruhingizda emas.", code="attempt_forbidden", status_code=403)

    attempt.score = score
    attempt.teacher_feedback = teacher_feedback.strip()
    attempt.status = MockAttempt.Status.GRADED
    attempt.graded_by = teacher
    attempt.save(update_fields=["score", "teacher_feedback", "status", "graded_by", "updated_at"])

    student_id = str(attempt.student_id)
    transaction.on_commit(
        lambda: push_user_notification(
            user_id=student_id,
            title="Mock imtihon baholandi",
            description=f"\"{attempt.module.title}\" — {score}/100 ball.",
            notif_type="success" if score >= 70 else "warning",
            action_url="/mock",
        )
    )
    return attempt


@transaction.atomic
def create_trial_question(teacher: User, data: dict) -> TrialQuestion:
    if data.get("group_id") is not None:
        course_id = get_authorized_group(teacher, data["group_id"]).course_id
    elif data.get("course_id") is not None:
        course_id = data["course_id"]
        if not teacher.is_superuser and course_id not in _teacher_course_ids(teacher):
            raise DomainError("Bu kurs sizga biriktirilmagan.", code="course_forbidden", status_code=403)
    else:
        first_group = get_teacher_groups_qs(teacher).first()
        if not first_group:
            raise DomainError("Sizga guruh biriktirilmagan.", code="no_group")
        course_id = first_group.course_id

    tier = data.get("tier", TrialQuestion.Tier.JUNIOR)
    next_order = data.get("order") or (
        (TrialQuestion.objects.filter(course_id=course_id, tier=tier).aggregate(m=Max("order"))["m"] or 0) + 1
    )
    return TrialQuestion.objects.create(
        course_id=course_id,
        tier=tier,
        order=next_order,
        title=data["title"].strip(),
        level=data.get("level", tier.capitalize()).strip(),
        stat=data.get("stat", "").strip(),
        short_answer=data["short_answer"].strip(),
        code_example=data.get("code_example", ""),
        tip=data.get("tip", "").strip(),
        created_by=teacher,
    )


def get_teacher_mock_attempts(teacher: User, *, module_id: int | None = None):
    group_ids = list(get_teacher_groups_qs(teacher).values_list("id", flat=True))
    student_ids = StudentProfile.objects.filter(group_id__in=group_ids).values_list("user_id", flat=True)
    qs = MockAttempt.objects.select_related("module", "student").filter(student_id__in=student_ids)
    if module_id is not None:
        qs = qs.filter(module_id=module_id)
    return qs
