"""Assessment domain models: Mock Exam Modules/Questions/Attempts and Trial Exam Q&A Bank."""

from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.db.models import Q

from apps.core.models import TimeStampedModel, UUIDTimeStampedModel


class MockModule(TimeStampedModel):
    """Mock exam module matching TeacherMockExamsPage & Student MockPage."""

    course = models.ForeignKey(
        "academics.Course",
        on_delete=models.CASCADE,
        related_name="mock_modules",
    )
    group = models.ForeignKey(
        "academics.Group",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="mock_modules",
    )
    key = models.CharField(max_length=32, blank=True, default="")  # e.g. "m1"
    order = models.PositiveSmallIntegerField(default=1)
    title = models.CharField(max_length=150)
    subtitle = models.CharField(max_length=255, blank=True, default="")
    duration_minutes = models.PositiveSmallIntegerField(default=45)
    is_unlocked = models.BooleanField(default=True, db_index=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_mock_modules",
    )

    class Meta:
        db_table = "assessments_mock_module"
        ordering = ["course", "order", "id"]
        indexes = [
            models.Index(fields=["course", "is_unlocked"]),
        ]

    def __str__(self) -> str:
        return f"MODULE {self.order}: {self.title}"


class MockQuestion(TimeStampedModel):
    """Individual question inside a MockModule (with optional code/model snippet)."""

    module = models.ForeignKey(
        MockModule,
        on_delete=models.CASCADE,
        related_name="questions",
    )
    order = models.PositiveSmallIntegerField(default=1)
    heading = models.CharField(max_length=220)
    subtitle = models.CharField(max_length=255, blank=True, default="")
    body = models.TextField()
    code_snippet = models.TextField(blank=True, default="")
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_mock_questions",
    )

    class Meta:
        db_table = "assessments_mock_question"
        ordering = ["module", "order", "id"]

    def __str__(self) -> str:
        return f"{self.module.title} — Q{self.order}: {self.heading[:40]}"


class MockAttempt(UUIDTimeStampedModel):
    """Tracks a student's mock exam attempt and optional teacher score/feedback."""

    class Status(models.TextChoices):
        IN_PROGRESS = "in_progress", "Jarayonda"
        COMPLETED = "completed", "Yakunlangan"
        GRADED = "graded", "Baholangan"

    module = models.ForeignKey(
        MockModule,
        on_delete=models.CASCADE,
        related_name="attempts",
    )
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="mock_attempts",
    )
    status = models.CharField(
        max_length=16,
        choices=Status.choices,
        default=Status.IN_PROGRESS,
        db_index=True,
    )
    answers = models.JSONField(default=dict, blank=True)
    score = models.PositiveSmallIntegerField(
        null=True,
        blank=True,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
    )
    teacher_feedback = models.TextField(blank=True, default="")
    graded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="graded_mock_attempts",
    )
    started_at = models.DateTimeField(auto_now_add=True)
    finished_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "assessments_mock_attempt"
        ordering = ["-started_at"]
        indexes = [
            models.Index(fields=["student", "module"]),
        ]
        constraints = [
            models.CheckConstraint(
                condition=Q(score__isnull=True) | Q(score__gte=0, score__lte=100),
                name="chk_mock_attempt_score_range",
            )
        ]


class TrialQuestion(TimeStampedModel):
    """Interview preparation Q&A bank matching Student TrialExam page."""

    class Tier(models.TextChoices):
        JUNIOR = "junior", "Junior"
        MIDDLE = "middle", "Middle"
        SENIOR = "senior", "Senior"

    course = models.ForeignKey(
        "academics.Course",
        on_delete=models.CASCADE,
        related_name="trial_questions",
    )
    tier = models.CharField(max_length=16, choices=Tier.choices, default=Tier.JUNIOR, db_index=True)
    order = models.PositiveSmallIntegerField(default=1)
    title = models.CharField(max_length=220)
    level = models.CharField(max_length=40, default="Junior")
    stat = models.CharField(max_length=80, blank=True, default="")
    short_answer = models.TextField()
    code_example = models.TextField(blank=True, default="")
    tip = models.TextField(blank=True, default="")
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_trial_questions",
    )

    class Meta:
        db_table = "assessments_trial_question"
        ordering = ["course", "tier", "order", "id"]

    def __str__(self) -> str:
        return f"[{self.tier.upper()}] {self.title}"


class TrialQuestionProgress(TimeStampedModel):
    """Per-student learned state for TrialExam interview questions."""

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="trial_question_progress",
    )
    question = models.ForeignKey(
        TrialQuestion,
        on_delete=models.CASCADE,
        related_name="student_progress",
    )
    is_learned = models.BooleanField(default=False, db_index=True)
    learned_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "assessments_trial_question_progress"
        unique_together = [("student", "question")]
