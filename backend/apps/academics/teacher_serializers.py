"""Serializers for Teacher Panel endpoints."""

from django.core.validators import FileExtensionValidator
from rest_framework import serializers

from apps.academics.models import (
    ExternalTask,
    ExtraLessonBooking,
    GradeRecord,
    Homework,
    HomeworkSubmission,
    Lesson,
    LessonMaterial,
    ParentNotification,
    ScheduleSlot,
)
from apps.core.validators import (
    ALLOWED_MATERIAL_EXTENSIONS,
    ALLOWED_VIDEO_EXTENSIONS,
    MAX_LESSON_VIDEO_BYTES,
    MAX_MATERIAL_FILE_BYTES,
    validate_file_size,
    validate_http_url,
)


class TeacherCreateLessonSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=180)
    subtitle = serializers.CharField(max_length=255, required=False, allow_blank=True, default="")
    lesson_number = serializers.CharField(max_length=20, required=False, allow_blank=True, default="")
    module_id = serializers.IntegerField(required=False, allow_null=True)
    module_order = serializers.IntegerField(required=False, allow_null=True, min_value=1, max_value=100)
    module_title = serializers.CharField(max_length=150, required=False, allow_blank=True, default="")
    duration_minutes = serializers.IntegerField(required=False, default=45, min_value=1, max_value=600)
    video_url = serializers.URLField(required=False, allow_blank=True, default="", validators=[validate_http_url])
    video_file = serializers.FileField(
        required=False,
        allow_null=True,
        validators=[
            FileExtensionValidator(allowed_extensions=ALLOWED_VIDEO_EXTENSIONS),
            validate_file_size(MAX_LESSON_VIDEO_BYTES),
        ],
    )
    material_url = serializers.URLField(required=False, allow_blank=True, default="", validators=[validate_http_url])
    status = serializers.ChoiceField(
        choices=Lesson.LessonStatus.choices,
        required=False,
        default=Lesson.LessonStatus.UPCOMING,
    )
    is_published = serializers.BooleanField(required=False, default=True)


class TeacherUpdateLessonSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=180, required=False)
    subtitle = serializers.CharField(max_length=255, required=False, allow_blank=True)
    lesson_number = serializers.CharField(max_length=20, required=False, allow_blank=True)
    duration_minutes = serializers.IntegerField(required=False, min_value=1, max_value=600)
    video_url = serializers.URLField(required=False, allow_blank=True, validators=[validate_http_url])
    video_file = serializers.FileField(
        required=False,
        allow_null=True,
        validators=[
            FileExtensionValidator(allowed_extensions=ALLOWED_VIDEO_EXTENSIONS),
            validate_file_size(MAX_LESSON_VIDEO_BYTES),
        ],
    )
    material_url = serializers.URLField(required=False, allow_blank=True, validators=[validate_http_url])
    status = serializers.ChoiceField(choices=Lesson.LessonStatus.choices, required=False)
    is_published = serializers.BooleanField(required=False)


class TeacherCreateMaterialSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=180)
    material_type = serializers.ChoiceField(
        choices=LessonMaterial.MaterialType.choices,
        default=LessonMaterial.MaterialType.PDF,
    )
    file = serializers.FileField(
        required=False,
        allow_null=True,
        validators=[
            FileExtensionValidator(allowed_extensions=ALLOWED_MATERIAL_EXTENSIONS),
            validate_file_size(MAX_MATERIAL_FILE_BYTES),
        ],
    )
    url = serializers.URLField(required=False, allow_blank=True, default="", validators=[validate_http_url])


class TeacherScheduleCreateSerializer(serializers.Serializer):
    group_id = serializers.IntegerField()
    weekday = serializers.IntegerField(min_value=0, max_value=5)
    start_time = serializers.TimeField()
    end_time = serializers.TimeField()
    room = serializers.CharField(max_length=60, required=False, allow_blank=True, default="")


class TeacherScheduleUpdateSerializer(serializers.Serializer):
    weekday = serializers.IntegerField(min_value=0, max_value=5, required=False)
    start_time = serializers.TimeField(required=False)
    end_time = serializers.TimeField(required=False)
    room = serializers.CharField(max_length=60, required=False, allow_blank=True)
    is_active = serializers.BooleanField(required=False)


class TeacherBookingActionSerializer(serializers.Serializer):
    action = serializers.ChoiceField(choices=["confirm", "complete", "cancel"])
    notes = serializers.CharField(required=False, allow_blank=True, default="")


class TeacherBookingSerializer(serializers.ModelSerializer):
    student_id = serializers.UUIDField(source="student.id", read_only=True)
    student_name = serializers.CharField(source="student.full_name", read_only=True)
    student_phone = serializers.CharField(source="student.phone", read_only=True)
    date_formatted = serializers.SerializerMethodField()

    class Meta:
        model = ExtraLessonBooking
        fields = [
            "id",
            "student_id",
            "student_name",
            "student_phone",
            "topic",
            "date",
            "date_formatted",
            "time_slot",
            "status",
            "notes",
        ]

    def get_date_formatted(self, obj: ExtraLessonBooking) -> str:
        return obj.date.strftime("%d.%m.%Y")


class TeacherCreateHomeworkSerializer(serializers.Serializer):
    group_id = serializers.IntegerField()
    lesson_id = serializers.IntegerField(required=False, allow_null=True)
    subject = serializers.CharField(max_length=100, required=False, allow_blank=True, default="")
    title = serializers.CharField(max_length=180)
    description = serializers.CharField(required=False, allow_blank=True, default="")
    deadline = serializers.DateTimeField()
    max_score = serializers.IntegerField(required=False, default=100, min_value=1, max_value=1000)
    status = serializers.ChoiceField(
        choices=Homework.Status.choices,
        required=False,
        default=Homework.Status.ACTIVE,
    )


class TeacherUpdateHomeworkSerializer(serializers.Serializer):
    lesson_id = serializers.IntegerField(required=False, allow_null=True)
    subject = serializers.CharField(max_length=100, required=False, allow_blank=True)
    title = serializers.CharField(max_length=180, required=False)
    description = serializers.CharField(required=False, allow_blank=True)
    deadline = serializers.DateTimeField(required=False)
    max_score = serializers.IntegerField(required=False, min_value=1, max_value=1000)
    status = serializers.ChoiceField(choices=Homework.Status.choices, required=False)


class GradeSubmissionSerializer(serializers.Serializer):
    score = serializers.IntegerField(min_value=0, max_value=1000)
    status = serializers.ChoiceField(
        choices=[
            HomeworkSubmission.Status.CHECKED,
            HomeworkSubmission.Status.NEEDS_REVISION,
        ],
        default=HomeworkSubmission.Status.CHECKED,
    )
    teacher_comment = serializers.CharField(required=False, allow_blank=True, default="")
    coin_reward = serializers.IntegerField(required=False, default=0, min_value=0, max_value=500)


class TeacherCreateProblemSerializer(serializers.Serializer):
    group_id = serializers.IntegerField(required=False, allow_null=True)
    course_id = serializers.IntegerField(required=False, allow_null=True)
    title = serializers.CharField(max_length=180)
    platform = serializers.ChoiceField(choices=ExternalTask.Platform.choices, default=ExternalTask.Platform.LEETCODE)
    difficulty = serializers.CharField(max_length=24, help_text="oson/Easy, orta/Medium, qiyin/Hard")
    link = serializers.URLField(validators=[validate_http_url])
    coin_reward = serializers.IntegerField(required=False, default=20, min_value=0, max_value=500)


class TeacherAttendanceItemSerializer(serializers.Serializer):
    student_id = serializers.UUIDField()
    status = serializers.CharField(max_length=24, help_text="keldi/Kelgan, sababli/Sababli, sababsiz/Sababsiz")
    note = serializers.CharField(max_length=255, required=False, allow_blank=True, default="")


class TeacherBulkAttendanceSerializer(serializers.Serializer):
    date = serializers.DateField()
    records = TeacherAttendanceItemSerializer(many=True, allow_empty=False, max_length=100)


class TeacherUpsertGradeSerializer(serializers.Serializer):
    student_id = serializers.UUIDField()
    title = serializers.CharField(max_length=150)
    score = serializers.IntegerField(min_value=0, max_value=100)
    recorded_date = serializers.DateField()
    medal = serializers.ChoiceField(choices=[("", "Yo'q"), *GradeRecord.Medal.choices], required=False, default="")


class ParentNotificationCreateSerializer(serializers.Serializer):
    group_id = serializers.IntegerField()
    student_id = serializers.UUIDField()
    parent_id = serializers.IntegerField(required=False, allow_null=True)
    template_code = serializers.ChoiceField(
        choices=ParentNotification.TemplateCode.choices,
        default=ParentNotification.TemplateCode.CUSTOM,
    )
    message = serializers.CharField(max_length=500)


class ParentNotificationSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="student.full_name", read_only=True)
    parent_name = serializers.CharField(source="parent.full_name", default="", read_only=True)
    parent_phone = serializers.CharField(source="parent.phone", default="", read_only=True)
    group_name = serializers.CharField(source="group.name", default="", read_only=True)

    class Meta:
        model = ParentNotification
        fields = [
            "id",
            "group_id",
            "group_name",
            "student_id",
            "student_name",
            "parent_id",
            "parent_name",
            "parent_phone",
            "template_code",
            "message",
            "delivery_status",
            "error_message",
            "sent_at",
            "created_at",
        ]


class TeacherGiftCoinsSerializer(serializers.Serializer):
    group_id = serializers.IntegerField()
    student_id = serializers.UUIDField()
    coins = serializers.IntegerField(min_value=0, max_value=200, default=0)
    points = serializers.IntegerField(min_value=0, max_value=200, default=0)
    reason = serializers.CharField(max_length=120, required=False, allow_blank=True, default="")

    def validate(self, attrs):
        if attrs.get("coins", 0) <= 0 and attrs.get("points", 0) <= 0:
            raise serializers.ValidationError("Kamida tanga yoki ball miqdori 0 dan katta bo'lishi kerak.")
        return attrs


class ScheduleSlotBriefSerializer(serializers.ModelSerializer):
    weekday_name = serializers.CharField(source="get_weekday_display", read_only=True)

    class Meta:
        model = ScheduleSlot
        fields = ["id", "group_id", "weekday", "weekday_name", "start_time", "end_time", "room", "is_active"]
