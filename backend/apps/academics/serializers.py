"""Serializers for Academics, Tasks, Grades, Attendance, and Lesson Booking."""

from django.core.validators import FileExtensionValidator
from rest_framework import serializers

from apps.academics.models import ExternalTask, ExtraLessonBooking, LessonProgress
from apps.core.validators import MAX_HOMEWORK_FILE_BYTES, validate_file_size

ALLOWED_HOMEWORK_EXTENSIONS = [
    "pdf",
    "zip",
    "rar",
    "py",
    "js",
    "ts",
    "tsx",
    "jsx",
    "txt",
    "md",
    "docx",
    "png",
    "jpg",
    "jpeg",
]


class StudentLessonInfoSerializer(serializers.Serializer):
    name = serializers.CharField()
    role = serializers.CharField()
    progress = serializers.CharField()
    percent = serializers.IntegerField()
    done_count = serializers.IntegerField()
    total_count = serializers.IntegerField()


class LessonItemSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    title = serializers.CharField()
    sub = serializers.CharField()
    module_title = serializers.CharField()
    module_order = serializers.IntegerField()
    duration_minutes = serializers.IntegerField()
    status = serializers.ChoiceField(choices=LessonProgress.Status.choices)
    progress_percent = serializers.IntegerField()


class LessonsOverviewResponseSerializer(serializers.Serializer):
    student_info = StudentLessonInfoSerializer()
    lessons = LessonItemSerializer(many=True)


class UpdateLessonProgressSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=LessonProgress.Status.choices)
    progress_percent = serializers.IntegerField(min_value=0, max_value=100, required=False)


class HomeworkItemSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    subject = serializers.CharField()
    title = serializers.CharField()
    description = serializers.CharField()
    deadline = serializers.DateTimeField()
    status = serializers.CharField()
    progress = serializers.IntegerField()
    file = serializers.CharField(allow_null=True)
    submission_url = serializers.CharField()
    score = serializers.CharField(allow_null=True)


class ExternalTaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExternalTask
        fields = ["id", "title", "difficulty", "link"]


class TasksOverviewSerializer(serializers.Serializer):
    homeworks = HomeworkItemSerializer(many=True)
    external_tasks = ExternalTaskSerializer(many=True)


class SubmitHomeworkSerializer(serializers.Serializer):
    file = serializers.FileField(
        required=False,
        validators=[
            FileExtensionValidator(allowed_extensions=ALLOWED_HOMEWORK_EXTENSIONS),
            validate_file_size(MAX_HOMEWORK_FILE_BYTES),
        ],
    )
    submission_url = serializers.URLField(required=False, allow_blank=True)
    comment = serializers.CharField(required=False, allow_blank=True)

    def validate(self, attrs):
        has_file = attrs.get("file") is not None
        has_url = bool((attrs.get("submission_url") or "").strip())
        has_comment = bool((attrs.get("comment") or "").strip())
        if not (has_file or has_url or has_comment):
            raise serializers.ValidationError(
                "Fayl, havola yoki izohdan kamida bittasini yuboring."
            )
        return attrs


class GradeStatSerializer(serializers.Serializer):
    id = serializers.CharField()
    label = serializers.CharField()
    value = serializers.IntegerField()
    trend = serializers.CharField()
    is_low = serializers.BooleanField()


class StudentGradeRowSerializer(serializers.Serializer):
    id = serializers.UUIDField()
    name = serializers.CharField()
    attendance = serializers.IntegerField()
    today = serializers.CharField()
    score = serializers.IntegerField()
    badge = serializers.CharField()
    medal = serializers.CharField(allow_null=True)


class GradesOverviewSerializer(serializers.Serializer):
    group_name = serializers.CharField()
    month = serializers.IntegerField()
    year = serializers.IntegerField()
    attendance_today = serializers.ListField(child=serializers.CharField())
    stats = GradeStatSerializer(many=True)
    students = StudentGradeRowSerializer(many=True)


class BookingSlotSerializer(serializers.Serializer):
    time = serializers.CharField()
    is_busy = serializers.BooleanField()


class MentorBriefSerializer(serializers.Serializer):
    id = serializers.UUIDField()
    name = serializers.CharField()
    role = serializers.CharField()


class ExtraLessonBookingSerializer(serializers.ModelSerializer):
    mentor_name = serializers.CharField(source="mentor.full_name", read_only=True)
    mentor_role = serializers.SerializerMethodField()
    date_formatted = serializers.SerializerMethodField()

    class Meta:
        model = ExtraLessonBooking
        fields = [
            "id",
            "topic",
            "date",
            "date_formatted",
            "time_slot",
            "status",
            "mentor_name",
            "mentor_role",
            "notes",
        ]

    def get_mentor_role(self, obj: ExtraLessonBooking) -> str:
        return "Support Teacher"

    def get_date_formatted(self, obj: ExtraLessonBooking) -> str:
        return obj.date.strftime("%d.%m.%Y")


class BookingAvailabilityResponseSerializer(serializers.Serializer):
    date = serializers.DateField()
    mentor = MentorBriefSerializer(allow_null=True)
    slots = BookingSlotSerializer(many=True)
    upcoming_bookings = ExtraLessonBookingSerializer(many=True)


class CreateBookingSerializer(serializers.Serializer):
    date = serializers.DateField()
    time_slot = serializers.CharField(max_length=5, help_text="30-min interval (`10:00`..`20:00`).")
    topic = serializers.CharField(max_length=180, required=False, allow_blank=True)
    notes = serializers.CharField(required=False, allow_blank=True)
