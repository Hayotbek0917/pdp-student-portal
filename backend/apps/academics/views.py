"""Views for Lessons, Tasks, Grades, Attendance, and Extra-Lesson Bookings."""

from datetime import date

from django.utils import timezone
from drf_spectacular.utils import OpenApiParameter, OpenApiTypes, extend_schema
from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.academics import selectors, services
from apps.academics.models import AttendanceRecord
from apps.academics.serializers import (
    BookingAvailabilityResponseSerializer,
    CompleteExternalTaskSerializer,
    CreateBookingSerializer,
    ExtraLessonBookingSerializer,
    GradesOverviewSerializer,
    LessonsOverviewResponseSerializer,
    SubmitHomeworkSerializer,
    TasksOverviewSerializer,
    UpdateLessonProgressSerializer,
)
from apps.core.permissions import IsStudent


class ActivityHeartbeatView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Academics & Lessons"],
        summary="Log Active Study Minute Heartbeat",
        description="Records +1 real active study minute for the current day with server-side cooldown protection.",
        request=None,
        responses={200: dict},
    )
    def post(self, request):
        return Response(services.record_activity_heartbeat(user=request.user))


class LessonsOverviewView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Academics & Lessons"],
        summary="List Course Lessons & Student Progress",
        description="Returns student course progress summary and ordered lessons with statuses (`done`, `continue`, `start`, `locked`).",
        responses={200: LessonsOverviewResponseSerializer},
    )
    def get(self, request):
        data = selectors.get_student_lessons_overview(request.user, request=request)
        return Response(LessonsOverviewResponseSerializer(data).data)


class LessonProgressUpdateView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Academics & Lessons"],
        summary="Update Lesson Progress",
        description="Updates lesson status (`start`, `continue`, `done`) and logs study activity hours when completed.",
        request=UpdateLessonProgressSerializer,
        responses={200: UpdateLessonProgressSerializer},
    )
    def post(self, request, lesson_id: int):
        serializer = UpdateLessonProgressSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        lp = services.update_lesson_progress(
            user=request.user,
            lesson_id=lesson_id,
            status_value=serializer.validated_data["status"],
            progress_percent=serializer.validated_data.get("progress_percent"),
        )
        return Response({"status": lp.status, "progress_percent": lp.progress_percent})


class TasksOverviewView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Homework & Tasks"],
        summary="List Homeworks & External Practice Tasks",
        description="Returns assigned group homeworks (with deadline, status, and score) plus external coding tasks.",
        responses={200: TasksOverviewSerializer},
    )
    def get(self, request):
        data = selectors.get_student_tasks_overview(request.user, request=request)
        return Response(TasksOverviewSerializer(data).data)


class HomeworkSubmitView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    @extend_schema(
        tags=["Homework & Tasks"],
        summary="Submit Homework Solution",
        description="Uploads a homework file, attaches a repository/solution URL, or submits a comment for review.",
        request=SubmitHomeworkSerializer,
        responses={200: dict},
    )
    def post(self, request, homework_id: int):
        serializer = SubmitHomeworkSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        sub = services.submit_homework(
            user=request.user,
            homework_id=homework_id,
            file=serializer.validated_data.get("file"),
            submission_url=serializer.validated_data.get("submission_url") if "submission_url" in serializer.validated_data else None,
            comment=serializer.validated_data.get("comment") if "comment" in serializer.validated_data else None,
        )
        return Response(
            {
                "homework_id": homework_id,
                "status": sub.status,
                "progress": sub.progress,
                "file": request.build_absolute_uri(sub.file.url) if sub.file else None,
            }
        )


class ExternalTaskCompleteView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Homework & Tasks"],
        summary="Mark Coding Problem as Solved",
        description="Idempotently marks a LeetCode/kep.uz/custom problem solved and awards coins once.",
        request=CompleteExternalTaskSerializer,
        responses={200: dict},
    )
    def post(self, request, task_id: int):
        serializer = CompleteExternalTaskSerializer(data=request.data or {})
        serializer.is_valid(raise_exception=True)
        result = services.complete_external_task(
            user=request.user,
            task_id=task_id,
            solution_url=serializer.validated_data.get("solution_url", ""),
        )
        return Response(result)

    @extend_schema(
        tags=["Homework & Tasks"],
        summary="Unmark Coding Problem as Solved",
        description="Removes the student's solved mark for a LeetCode/kep.uz/custom problem.",
        responses={200: dict},
    )
    def delete(self, request, task_id: int):
        result = services.uncomplete_external_task(user=request.user, task_id=task_id)
        return Response(result)


class GradesOverviewView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Grades & Attendance"],
        summary="Get Monthly Grades & Attendance Table",
        description="Returns monthly average grade, attendance percentage, lowest score, and group student gradebook.",
        parameters=[
            OpenApiParameter("month", OpenApiTypes.INT, description="Month number (1-12)"),
            OpenApiParameter("year", OpenApiTypes.INT, description="Year (e.g. 2026)"),
            OpenApiParameter(
                "attendance_status",
                OpenApiTypes.STR,
                enum=["Kelgan", "Sababli", "Sababsiz"],
                description="Optional filter by today's attendance status",
            ),
        ],
        responses={200: GradesOverviewSerializer},
    )
    def get(self, request):
        raw_month = request.GET.get("month")
        raw_year = request.GET.get("year")
        att_filter = request.GET.get("attendance_status")

        month = None
        if raw_month:
            try:
                month = int(raw_month)
            except ValueError as exc:
                raise ValidationError({"month": "Oy raqami butun son bo'lishi kerak."}) from exc
            if not 1 <= month <= 12:
                raise ValidationError({"month": "Oy 1 dan 12 gacha bo'lishi kerak."})

        year = None
        if raw_year:
            try:
                year = int(raw_year)
            except ValueError as exc:
                raise ValidationError({"year": "Yil butun son bo'lishi kerak."}) from exc
            if not 2000 <= year <= 2100:
                raise ValidationError({"year": "Yil 2000 dan 2100 gacha bo'lishi kerak."})

        if att_filter and att_filter not in AttendanceRecord.Status.values:
            raise ValidationError({"attendance_status": "Noto'g'ri davomat holati."})

        data = selectors.get_grades_and_attendance_overview(
            request.user,
            month=month,
            year=year,
            attendance_filter=att_filter,
        )
        return Response(GradesOverviewSerializer(data).data)


class BookingAvailabilityView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Lesson Booking"],
        summary="Get Support Mentor Slot Availability",
        description="Returns 30-minute time slots (`10:00`..`20:00`) with busy indicators for the requested date, plus upcoming student bookings.",
        parameters=[
            OpenApiParameter("date", OpenApiTypes.DATE, description="Target date (YYYY-MM-DD, defaults to today)"),
        ],
        responses={200: BookingAvailabilityResponseSerializer},
    )
    def get(self, request):
        raw_date = request.GET.get("date")
        if raw_date:
            try:
                target_date = date.fromisoformat(raw_date)
            except ValueError as exc:
                raise ValidationError({"date": "Noto'g'ri sana formati. YYYY-MM-DD dan foydalaning."}) from exc
        else:
            target_date = timezone.localdate()
        data = selectors.get_booking_availability(request.user, target_date=target_date)
        return Response(BookingAvailabilityResponseSerializer(data).data)


class ExtraLessonBookingView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Lesson Booking"],
        summary="List Extra Lessons & Booking History",
        description="Filter by `?tab=upcoming` (`confirmed`/`pending`) or `?tab=history` (`completed`/`cancelled`).",
        parameters=[
            OpenApiParameter("tab", OpenApiTypes.STR, enum=["upcoming", "history"]),
        ],
        responses={200: ExtraLessonBookingSerializer(many=True)},
    )
    def get(self, request):
        tab = request.GET.get("tab", "upcoming")
        if tab not in {"upcoming", "history"}:
            raise ValidationError({"tab": "tab faqat upcoming yoki history bo'lishi kerak."})
        bookings = selectors.get_extra_lessons(request.user, tab=tab)
        return Response(ExtraLessonBookingSerializer(bookings, many=True).data)

    @extend_schema(
        tags=["Lesson Booking"],
        summary="Book an Extra Lesson Slot",
        description="Atomically books a 30-minute support mentor slot and pushes a real-time WebSocket confirmation notification.",
        request=CreateBookingSerializer,
        responses={201: ExtraLessonBookingSerializer},
    )
    def post(self, request):
        serializer = CreateBookingSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        booking = services.book_extra_lesson(
            user=request.user,
            booking_date=serializer.validated_data["date"],
            time_slot=serializer.validated_data["time_slot"],
            topic=serializer.validated_data.get("topic", ""),
            notes=serializer.validated_data.get("notes", ""),
        )
        return Response(ExtraLessonBookingSerializer(booking).data, status=status.HTTP_201_CREATED)


class CancelBookingView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]
    serializer_class = ExtraLessonBookingSerializer

    @extend_schema(
        tags=["Lesson Booking"],
        summary="Cancel a Lesson Booking",
        description="Cancels a pending or confirmed extra-lesson reservation.",
        request=None,
        responses={200: ExtraLessonBookingSerializer},
    )
    def post(self, request, booking_id):
        booking = services.cancel_extra_lesson(user=request.user, booking_id=str(booking_id))
        return Response(ExtraLessonBookingSerializer(booking).data)
