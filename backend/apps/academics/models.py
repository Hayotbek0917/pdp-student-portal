"""Academic domain models: Branches, Courses, Groups, Lessons, Tasks, Grades, Attendance, Bookings."""

from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.db.models import F, Q

from apps.core.models import TimeStampedModel, UUIDTimeStampedModel
from apps.core.validators import upload_to_uuid


class Branch(TimeStampedModel):
    """PDP Academy campus branch (e.g., Sergeli, Chilonzor, Yunusobod)."""

    name = models.CharField(max_length=150, unique=True)
    address = models.CharField(max_length=255, blank=True, default="")
    city = models.CharField(max_length=80, default="Toshkent")
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "academics_branch"
        verbose_name_plural = "Branches"
        ordering = ["name"]

    def __str__(self) -> str:
        return self.name


class Course(TimeStampedModel):
    """Academic track / course (e.g., Frontend Development, Python Backend)."""

    title = models.CharField(max_length=150)
    slug = models.SlugField(unique=True)
    total_modules = models.PositiveSmallIntegerField(default=12)
    description = models.TextField(blank=True, default="")

    class Meta:
        db_table = "academics_course"
        ordering = ["title"]

    def __str__(self) -> str:
        return self.title


class Group(TimeStampedModel):
    """Student cohort (e.g., Frontend N32) with assigned main & support teachers for future panels."""

    name = models.CharField(max_length=100, unique=True)
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="groups")
    branch = models.ForeignKey(Branch, on_delete=models.CASCADE, related_name="groups")
    main_teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="main_teacher_groups",
    )
    support_teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="support_teacher_groups",
    )
    room = models.CharField(max_length=60, blank=True, default="")
    schedule_text = models.CharField(max_length=120, blank=True, default="Du-Chor-Ju · 19:00")
    next_lesson_title = models.CharField(max_length=150, blank=True, default="React · State management")
    next_lesson_at = models.DateTimeField(null=True, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "academics_group"
        ordering = ["name"]

    def __str__(self) -> str:
        return self.name


class Module(TimeStampedModel):
    """Course curriculum module."""

    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="modules")
    order = models.PositiveSmallIntegerField()
    title = models.CharField(max_length=150)

    class Meta:
        db_table = "academics_module"
        ordering = ["course", "order"]
        unique_together = [("course", "order")]

    def __str__(self) -> str:
        return f"{self.course.title} — {self.order}. {self.title}"


class Lesson(TimeStampedModel):
    """Individual lesson within a module (linked between Teacher upload & Student player)."""

    class LessonStatus(models.TextChoices):
        UPCOMING = "upcoming", "Kelgusi"
        CURRENT = "current", "Joriy"
        DONE = "done", "Tugallandi"

    module = models.ForeignKey(Module, on_delete=models.CASCADE, related_name="lessons")
    order = models.PositiveSmallIntegerField()
    lesson_number = models.CharField(max_length=20, blank=True, default="")
    title = models.CharField(max_length=180)
    subtitle = models.CharField(max_length=255, blank=True, default="")
    video_url = models.URLField(blank=True, default="")
    video_file = models.FileField(
        upload_to=upload_to_uuid("lessons/videos"),
        blank=True,
        null=True,
    )
    material_url = models.URLField(blank=True, default="")
    duration_minutes = models.PositiveSmallIntegerField(default=45)
    status = models.CharField(
        max_length=16,
        choices=LessonStatus.choices,
        default=LessonStatus.UPCOMING,
        db_index=True,
    )
    is_published = models.BooleanField(default=True, db_index=True)
    published_at = models.DateTimeField(null=True, blank=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_lessons",
    )

    class Meta:
        db_table = "academics_lesson"
        ordering = ["module__order", "order"]
        unique_together = [("module", "order")]

    def __str__(self) -> str:
        return self.title


class LessonMaterial(TimeStampedModel):
    """Downloadable or linked material attached to a lesson by a teacher."""

    class MaterialType(models.TextChoices):
        VIDEO = "video", "Video"
        PDF = "pdf", "PDF"
        SLIDES = "slides", "Slaydlar"
        CODE = "code", "Kod"
        LINK = "link", "Havola"
        OTHER = "other", "Boshqa"

    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE, related_name="materials")
    title = models.CharField(max_length=180)
    material_type = models.CharField(
        max_length=16,
        choices=MaterialType.choices,
        default=MaterialType.PDF,
    )
    file = models.FileField(
        upload_to=upload_to_uuid("lessons/materials"),
        blank=True,
        null=True,
    )
    url = models.URLField(blank=True, default="")
    file_size = models.PositiveBigIntegerField(default=0)
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="uploaded_materials",
    )

    class Meta:
        db_table = "academics_lesson_material"
        ordering = ["id"]

    def __str__(self) -> str:
        return f"{self.lesson.title} — {self.title}"


class ScheduleSlot(TimeStampedModel):
    """Weekly recurring class schedule slot managed by teachers."""

    class Weekday(models.IntegerChoices):
        MONDAY = 0, "Dushanba"
        TUESDAY = 1, "Seshanba"
        WEDNESDAY = 2, "Chorshanba"
        THURSDAY = 3, "Payshanba"
        FRIDAY = 4, "Juma"
        SATURDAY = 5, "Shanba"

    group = models.ForeignKey(Group, on_delete=models.CASCADE, related_name="schedule_slots")
    weekday = models.PositiveSmallIntegerField(choices=Weekday.choices, db_index=True)
    start_time = models.TimeField()
    end_time = models.TimeField()
    room = models.CharField(max_length=60, blank=True, default="")
    is_active = models.BooleanField(default=True, db_index=True)

    class Meta:
        db_table = "academics_schedule_slot"
        ordering = ["weekday", "start_time"]
        indexes = [
            models.Index(fields=["group", "weekday"]),
        ]
        constraints = [
            models.CheckConstraint(
                condition=Q(end_time__gt=F("start_time")),
                name="chk_schedule_slot_time_order",
            ),
            models.CheckConstraint(
                condition=Q(weekday__gte=0, weekday__lte=5),
                name="chk_schedule_slot_weekday_range",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.group.name} — {self.get_weekday_display()} {self.start_time:%H:%M}-{self.end_time:%H:%M}"


class LessonProgress(TimeStampedModel):
    class Status(models.TextChoices):
        DONE = "done", "Tugallandi"
        CONTINUE = "continue", "Davom etish"
        START = "start", "Boshlash"
        LOCKED = "locked", "Yopiq"

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="lesson_progress",
    )
    lesson = models.ForeignKey(
        Lesson,
        on_delete=models.CASCADE,
        related_name="student_progress",
    )
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.LOCKED)
    progress_percent = models.PositiveSmallIntegerField(
        default=0,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
    )
    completed_at = models.DateTimeField(null=True, blank=True)
    activity_logged = models.BooleanField(default=False)

    class Meta:
        db_table = "academics_lesson_progress"
        unique_together = [("student", "lesson")]
        indexes = [
            models.Index(fields=["student", "status"]),
        ]
        constraints = [
            models.CheckConstraint(
                condition=Q(progress_percent__gte=0, progress_percent__lte=100),
                name="chk_lesson_progress_pct_range",
            )
        ]


class Homework(TimeStampedModel):
    """Group homework assignment matching TasksPage & Dashboard ActiveHomeworkCard."""

    class Status(models.TextChoices):
        OPEN = "open", "Ochiq"
        ACTIVE = "active", "Faol"
        UPCOMING = "upcoming", "Kelgusi"
        CLOSED = "closed", "Yopiq"

    group = models.ForeignKey(Group, on_delete=models.CASCADE, related_name="homeworks")
    lesson = models.ForeignKey(Lesson, on_delete=models.SET_NULL, null=True, blank=True, related_name="homeworks")
    subject = models.CharField(max_length=100)
    title = models.CharField(max_length=180)
    description = models.TextField()
    deadline = models.DateTimeField()
    max_score = models.PositiveSmallIntegerField(default=100)
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.ACTIVE, db_index=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_homeworks",
    )

    class Meta:
        db_table = "academics_homework"
        ordering = ["-deadline"]

    def __str__(self) -> str:
        return self.title


class HomeworkSubmission(TimeStampedModel):
    """Student's homework submission and teacher grading state."""

    class Status(models.TextChoices):
        PENDING = "pending", "Kutilmoqda"
        CHECKED = "checked", "Tekshirilgan"
        NEEDS_REVISION = "needs_revision", "Qayta ishlash kerak"

    homework = models.ForeignKey(Homework, on_delete=models.CASCADE, related_name="submissions")
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="homework_submissions",
    )
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.PENDING)
    progress = models.PositiveSmallIntegerField(
        default=0,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
    )
    file = models.FileField(upload_to=upload_to_uuid("homeworks"), blank=True, null=True)
    submission_url = models.URLField(blank=True, default="")
    comment = models.TextField(blank=True, default="")
    teacher_comment = models.TextField(blank=True, default="")
    score = models.PositiveSmallIntegerField(null=True, blank=True)
    coins_awarded = models.PositiveIntegerField(default=0)
    graded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="graded_submissions",
    )
    graded_at = models.DateTimeField(null=True, blank=True)
    submitted_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "academics_homework_submission"
        unique_together = [("homework", "student")]


class ExternalTask(TimeStampedModel):
    """External coding practice problems (LeetCode, kep.uz, etc.) managed by teachers."""

    class Difficulty(models.TextChoices):
        EASY = "Easy", "Oson"
        MEDIUM = "Medium", "O'rta"
        HARD = "Hard", "Qiyin"
        MATH = "Matematika", "Matematika"

    class Platform(models.TextChoices):
        LEETCODE = "leetcode", "LeetCode"
        KEP = "kep", "kep.uz"
        CUSTOM = "custom", "Custom"

    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="external_tasks")
    title = models.CharField(max_length=180)
    platform = models.CharField(max_length=16, choices=Platform.choices, default=Platform.LEETCODE)
    difficulty = models.CharField(max_length=24, choices=Difficulty.choices, default=Difficulty.EASY)
    coin_reward = models.PositiveIntegerField(default=20)
    link = models.URLField()
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_external_tasks",
    )

    class Meta:
        db_table = "academics_external_task"
        ordering = ["id"]

    def __str__(self) -> str:
        return self.title


class ExternalTaskCompletion(TimeStampedModel):
    """Tracks which students solved each coding/algorithmic problem."""

    task = models.ForeignKey(ExternalTask, on_delete=models.CASCADE, related_name="completions")
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="external_task_completions",
    )
    solution_url = models.URLField(blank=True, default="")
    completed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "academics_external_task_completion"
        unique_together = [("task", "student")]


class AttendanceRecord(TimeStampedModel):
    """Daily student attendance record matching GradesPage (`Kelgan | Sababli | Sababsiz`)."""

    class Status(models.TextChoices):
        PRESENT = "Kelgan", "Kelgan"
        EXCUSED = "Sababli", "Sababli"
        ABSENT = "Sababsiz", "Sababsiz"

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="attendance_records",
    )
    group = models.ForeignKey(Group, on_delete=models.CASCADE, related_name="attendance_records")
    date = models.DateField(db_index=True)
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.PRESENT)
    note = models.CharField(max_length=255, blank=True, default="")
    recorded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="recorded_attendance",
    )

    class Meta:
        db_table = "academics_attendance"
        unique_together = [("student", "group", "date")]
        indexes = [
            models.Index(fields=["group", "date"]),
        ]


class ParentNotification(UUIDTimeStampedModel):
    """Audit log of SMS/complaint/warning notifications sent by teachers to parents."""

    class TemplateCode(models.TextChoices):
        HW = "hw", "Uyga vazifa qilinmagan"
        LATE = "late", "Darsga kechikish"
        TALK = "talk", "Darsda suhbatlashish"
        ABSENT = "absent", "Sababsiz kelmagan"
        GRADE = "grade", "Baholar pasaygan"
        CUSTOM = "custom", "Erkin xabar"

    class DeliveryStatus(models.TextChoices):
        SENT = "sent", "Yuborildi"
        QUEUED = "queued", "Navbatda"
        FAILED = "failed", "Xatolik"

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="parent_notifications",
    )
    parent = models.ForeignKey(
        "users.ParentContact",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="notifications",
    )
    group = models.ForeignKey(
        Group,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="parent_notifications",
    )
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="sent_parent_notifications",
    )
    template_code = models.CharField(
        max_length=16,
        choices=TemplateCode.choices,
        default=TemplateCode.CUSTOM,
    )
    message = models.TextField(max_length=500)
    delivery_status = models.CharField(
        max_length=16,
        choices=DeliveryStatus.choices,
        default=DeliveryStatus.QUEUED,
    )
    error_message = models.CharField(max_length=255, blank=True, default="")
    sent_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "academics_parent_notification"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["group", "-created_at"]),
            models.Index(fields=["student", "-created_at"]),
        ]


class GradeRecord(TimeStampedModel):
    class Medal(models.TextChoices):
        GOLD = "gold", "Gold"
        SILVER = "silver", "Silver"
        BRONZE = "bronze", "Bronze"

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="grade_records",
    )
    group = models.ForeignKey(Group, on_delete=models.CASCADE, related_name="grade_records")
    title = models.CharField(max_length=150)
    score = models.PositiveSmallIntegerField(validators=[MinValueValidator(0), MaxValueValidator(100)])
    recorded_date = models.DateField(db_index=True)
    medal = models.CharField(max_length=12, choices=Medal.choices, blank=True, default="")

    class Meta:
        db_table = "academics_grade"
        ordering = ["-recorded_date"]
        indexes = [
            models.Index(fields=["group", "recorded_date"]),
        ]
        constraints = [
            models.CheckConstraint(
                condition=Q(score__gte=0, score__lte=100),
                name="chk_grade_score_range",
            )
        ]


class ExtraLessonBookingQuerySet(models.QuerySet):
    def active(self):
        return self.filter(
            status__in=[
                ExtraLessonBooking.Status.CONFIRMED,
                ExtraLessonBooking.Status.PENDING,
            ]
        )

    def history(self):
        return self.filter(
            status__in=[
                ExtraLessonBooking.Status.COMPLETED,
                ExtraLessonBooking.Status.CANCELLED,
            ]
        )


class ExtraLessonBooking(UUIDTimeStampedModel):
    class Status(models.TextChoices):
        CONFIRMED = "confirmed", "Tasdiqlangan"
        PENDING = "pending", "Kutilmoqda"
        COMPLETED = "completed", "Yakunlangan"
        CANCELLED = "cancelled", "Bekor qilingan"

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="lesson_bookings",
    )
    mentor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="mentor_bookings",
    )
    topic = models.CharField(max_length=180, default="Qo'shimcha dars · Support Mentor")
    date = models.DateField(db_index=True)
    time_slot = models.CharField(max_length=5)
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.CONFIRMED, db_index=True)
    notes = models.TextField(blank=True, default="")

    objects = ExtraLessonBookingQuerySet.as_manager()

    class Meta:
        db_table = "academics_extra_lesson_booking"
        ordering = ["-date", "-time_slot"]
        constraints = [
            models.UniqueConstraint(
                fields=["mentor", "date", "time_slot"],
                condition=Q(status__in=["confirmed", "pending"]),
                name="uniq_active_mentor_slot",
            )
        ]


class WeeklyStudyActivity(TimeStampedModel):
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="study_activities",
    )
    date = models.DateField(db_index=True)
    hours = models.DecimalField(max_digits=4, decimal_places=1, default=0)
    minutes = models.PositiveSmallIntegerField(default=0)

    class Meta:
        db_table = "academics_weekly_activity"
        unique_together = [("student", "date")]
        ordering = ["date"]
        constraints = [
            models.CheckConstraint(
                condition=Q(hours__gte=0, hours__lte=24),
                name="chk_weekly_activity_hours_range",
            ),
            models.CheckConstraint(
                condition=Q(minutes__gte=0, minutes__lte=1440),
                name="chk_weekly_activity_minutes_range",
            ),
        ]
