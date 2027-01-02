"""API views for Teacher Dashboard, Groups, Lessons/Videos, Schedule, Tasks, Attendance & Parents."""

from datetime import date

from django.utils import timezone
from drf_spectacular.utils import OpenApiParameter, OpenApiResponse, OpenApiTypes, extend_schema
from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.academics import teacher_selectors, teacher_services
from apps.academics.models import ExternalTask, Homework, Lesson, ScheduleSlot
from apps.academics.teacher_serializers import (
    GradeSubmissionSerializer,
    ParentNotificationCreateSerializer,
    ParentNotificationSerializer,
    ScheduleSlotBriefSerializer,
    TeacherBookingActionSerializer,
    TeacherBookingSerializer,
    TeacherBulkAttendanceSerializer,
    TeacherCreateHomeworkSerializer,
    TeacherCreateLessonSerializer,
    TeacherCreateMaterialSerializer,
    TeacherCreateProblemSerializer,
    TeacherGiftCoinsSerializer,
    TeacherScheduleCreateSerializer,
    TeacherScheduleUpdateSerializer,
    TeacherUpdateHomeworkSerializer,
    TeacherUpdateLessonSerializer,
    TeacherUpsertGradeSerializer,
)
from apps.core.exceptions import DomainError
from apps.core.pagination import StandardPagination
from apps.core.permissions import IsTeacher


def _parse_int_query(request, name: str) -> int | None:
    raw = request.GET.get(name)
    if raw is None or raw == "":
        return None
    if not raw.lstrip("-").isdigit():
        raise ValidationError({name: f"{name} butun son bo'lishi kerak."})
    return int(raw)


class TeacherDashboardView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Dashboard & Groups"],
        summary="Teacher Dashboard Overview",
        description="Returns live KPIs (groups, students, today's lessons, attendance %), today's schedule, and recent homework submissions.",
        responses={200: dict},
    )
    def get(self, request):
        return Response(teacher_selectors.get_teacher_dashboard(request.user))


class TeacherGroupListView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Dashboard & Groups"],
        summary="List Assigned Teacher Groups",
        parameters=[
            OpenApiParameter("day", OpenApiTypes.STR, enum=["all", "today"]),
            OpenApiParameter("search", OpenApiTypes.STR),
        ],
        responses={200: list},
    )
    def get(self, request):
        groups = teacher_selectors.list_teacher_groups(
            request.user,
            day_filter=request.GET.get("day"),
            search=request.GET.get("search"),
        )
        return Response(groups)


class TeacherGroupDetailView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Dashboard & Groups"],
        summary="Get Group Details & Student Roster",
        responses={200: dict},
    )
    def get(self, request, group_id: int):
        return Response(
            teacher_selectors.get_teacher_group_detail(request.user, group_id, request=request)
        )


class TeacherGroupLessonsView(APIView):
    permission_classes = [IsTeacher]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    @extend_schema(
        tags=["Teacher Lessons & Materials"],
        summary="List Group Course Lessons & Materials",
        responses={200: dict},
    )
    def get(self, request, group_id: int):
        data = teacher_selectors.list_teacher_group_lessons(request.user, group_id, request=request)
        return Response(data)

    @extend_schema(
        tags=["Teacher Lessons & Materials"],
        summary="Create New Video Lesson for Group",
        description="Supports `multipart/form-data` video uploads (MP4/MOV/MKV/WEBM up to 2 GB) or YouTube/video URLs. Notifies group students via WebSocket.",
        request=TeacherCreateLessonSerializer,
        responses={201: dict},
    )
    def post(self, request, group_id: int):
        serializer = TeacherCreateLessonSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        lesson = teacher_services.create_lesson_for_group(
            teacher=request.user,
            group_id=group_id,
            **serializer.validated_data,
        )
        return Response(
            {
                "id": lesson.id,
                "lesson_number": lesson.lesson_number,
                "title": lesson.title,
                "status": lesson.status,
                "is_published": lesson.is_published,
                "video_url": lesson.video_url,
                "video_file_url": request.build_absolute_uri(lesson.video_file.url) if lesson.video_file else None,
            },
            status=status.HTTP_201_CREATED,
        )


class TeacherLessonDetailView(APIView):
    permission_classes = [IsTeacher]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    @extend_schema(
        tags=["Teacher Lessons & Materials"],
        summary="Update Lesson (Video, Topic, Status)",
        request=TeacherUpdateLessonSerializer,
        responses={200: dict},
    )
    def patch(self, request, lesson_id: int):
        serializer = TeacherUpdateLessonSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        lesson = teacher_services.update_teacher_lesson(
            teacher=request.user,
            lesson_id=lesson_id,
            data=serializer.validated_data,
        )
        return Response(
            {
                "id": lesson.id,
                "lesson_number": lesson.lesson_number,
                "title": lesson.title,
                "status": lesson.status,
                "is_published": lesson.is_published,
                "video_url": lesson.video_url,
                "video_file_url": request.build_absolute_uri(lesson.video_file.url) if lesson.video_file else None,
            }
        )

    @extend_schema(
        tags=["Teacher Lessons & Materials"],
        summary="Delete Lesson",
        responses={204: OpenApiResponse(description="Deleted")},
    )
    def delete(self, request, lesson_id: int):
        teacher_services.delete_teacher_lesson(teacher=request.user, lesson_id=lesson_id)
        return Response(status=status.HTTP_204_NO_CONTENT)


class TeacherLessonMaterialCreateView(APIView):
    permission_classes = [IsTeacher]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    @extend_schema(
        tags=["Teacher Lessons & Materials"],
        summary="Attach Material to Lesson",
        request=TeacherCreateMaterialSerializer,
        responses={201: dict},
    )
    def post(self, request, lesson_id: int):
        serializer = TeacherCreateMaterialSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        material = teacher_services.add_lesson_material(
            teacher=request.user,
            lesson_id=lesson_id,
            title=serializer.validated_data["title"],
            material_type=serializer.validated_data["material_type"],
            file=serializer.validated_data.get("file"),
            url=serializer.validated_data.get("url", ""),
        )
        return Response(
            {
                "id": material.id,
                "title": material.title,
                "material_type": material.material_type,
                "file_url": request.build_absolute_uri(material.file.url) if material.file else None,
                "url": material.url,
                "file_size": material.file_size,
            },
            status=status.HTTP_201_CREATED,
        )


class TeacherLessonMaterialDeleteView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Lessons & Materials"],
        summary="Delete Lesson Material",
        responses={204: OpenApiResponse(description="Deleted")},
    )
    def delete(self, request, lesson_id: int, material_id: int):
        teacher_services.delete_lesson_material(
            teacher=request.user,
            lesson_id=lesson_id,
            material_id=material_id,
        )
        return Response(status=status.HTTP_204_NO_CONTENT)


class TeacherScheduleListCreateView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Schedule & Bookings"],
        summary="Get Weekly Teaching Schedule",
        parameters=[
            OpenApiParameter("weekday", OpenApiTypes.INT, description="0=Mon .. 5=Sat"),
            OpenApiParameter("group_id", OpenApiTypes.INT),
        ],
        responses={200: dict},
    )
    def get(self, request):
        weekday = _parse_int_query(request, "weekday")
        group_id = _parse_int_query(request, "group_id")
        if weekday is not None and not 0 <= weekday <= 5:
            raise ValidationError({"weekday": "weekday 0 dan 5 gacha bo'lishi kerak."})
        return Response(teacher_selectors.list_teacher_schedule(request.user, weekday=weekday, group_id=group_id))

    @extend_schema(
        tags=["Teacher Schedule & Bookings"],
        summary="Add Weekly Schedule Slot",
        request=TeacherScheduleCreateSerializer,
        responses={201: ScheduleSlotBriefSerializer},
    )
    def post(self, request):
        serializer = TeacherScheduleCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        slot = teacher_services.create_schedule_slot(
            teacher=request.user,
            **serializer.validated_data,
        )
        return Response(ScheduleSlotBriefSerializer(slot).data, status=status.HTTP_201_CREATED)


class TeacherScheduleDetailView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Schedule & Bookings"],
        summary="Update Schedule Slot",
        request=TeacherScheduleUpdateSerializer,
        responses={200: ScheduleSlotBriefSerializer},
    )
    def patch(self, request, slot_id: int):
        serializer = TeacherScheduleUpdateSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        slot = teacher_services.update_schedule_slot(
            teacher=request.user,
            slot_id=slot_id,
            data=serializer.validated_data,
        )
        return Response(ScheduleSlotBriefSerializer(slot).data)

    @extend_schema(
        tags=["Teacher Schedule & Bookings"],
        summary="Delete Schedule Slot",
        responses={204: OpenApiResponse(description="Deleted")},
    )
    def delete(self, request, slot_id: int):
        teacher_services.delete_schedule_slot(teacher=request.user, slot_id=slot_id)
        return Response(status=status.HTTP_204_NO_CONTENT)


class TeacherBookingListView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Schedule & Bookings"],
        summary="List Mentor Extra-Lesson Bookings",
        parameters=[OpenApiParameter("tab", OpenApiTypes.STR, enum=["upcoming", "history"])],
        responses={200: TeacherBookingSerializer(many=True)},
    )
    def get(self, request):
        tab = request.GET.get("tab", "upcoming")
        if tab not in {"upcoming", "history"}:
            raise ValidationError({"tab": "tab faqat upcoming yoki history bo'lishi kerak."})
        bookings = teacher_selectors.list_teacher_bookings(request.user, tab=tab)
        return Response(TeacherBookingSerializer(bookings, many=True).data)


class TeacherBookingActionView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Schedule & Bookings"],
        summary="Confirm / Complete / Cancel Extra-Lesson Booking",
        request=TeacherBookingActionSerializer,
        responses={200: TeacherBookingSerializer},
    )
    def post(self, request, booking_id):
        serializer = TeacherBookingActionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        booking = teacher_services.act_on_booking(
            teacher=request.user,
            booking_id=str(booking_id),
            action=serializer.validated_data["action"],
            notes=serializer.validated_data.get("notes", ""),
        )
        return Response(TeacherBookingSerializer(booking).data)


class TeacherHomeworkListCreateView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Tasks & Grading"],
        summary="List Teacher Homeworks with Submission Counts",
        parameters=[OpenApiParameter("group_id", OpenApiTypes.INT)],
        responses={200: list},
    )
    def get(self, request):
        group_id = _parse_int_query(request, "group_id")
        return Response(teacher_selectors.list_teacher_homeworks(request.user, group_id=group_id))

    @extend_schema(
        tags=["Teacher Tasks & Grading"],
        summary="Create Homework Assignment for Group",
        request=TeacherCreateHomeworkSerializer,
        responses={201: dict},
    )
    def post(self, request):
        serializer = TeacherCreateHomeworkSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        hw = teacher_services.create_homework(
            teacher=request.user,
            **serializer.validated_data,
        )
        return Response(
            {
                "id": hw.id,
                "group_id": hw.group_id,
                "title": hw.title,
                "subject": hw.subject,
                "deadline": hw.deadline,
                "max_score": hw.max_score,
                "status": hw.status,
            },
            status=status.HTTP_201_CREATED,
        )


class TeacherHomeworkDetailView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Tasks & Grading"],
        summary="Update Homework",
        request=TeacherUpdateHomeworkSerializer,
        responses={200: dict},
    )
    def patch(self, request, homework_id: int):
        serializer = TeacherUpdateHomeworkSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        hw = teacher_services.update_homework(
            teacher=request.user,
            homework_id=homework_id,
            data=serializer.validated_data,
        )
        return Response(
            {
                "id": hw.id,
                "title": hw.title,
                "deadline": hw.deadline,
                "max_score": hw.max_score,
                "status": hw.status,
            }
        )

    @extend_schema(
        tags=["Teacher Tasks & Grading"],
        summary="Delete Homework",
        responses={204: OpenApiResponse(description="Deleted")},
    )
    def delete(self, request, homework_id: int):
        teacher_services.delete_homework(teacher=request.user, homework_id=homework_id)
        return Response(status=status.HTTP_204_NO_CONTENT)


class TeacherHomeworkSubmissionsView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Tasks & Grading"],
        summary="List Student Submissions for Homework",
        responses={200: dict},
    )
    def get(self, request, homework_id: int):
        return Response(
            teacher_selectors.list_homework_submissions(request.user, homework_id, request=request)
        )


class TeacherGradeSubmissionView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Tasks & Grading"],
        summary="Grade Student Homework Submission",
        description="Grades a submission, updates the Gradebook, awards coins/points once, and notifies the student over WebSocket.",
        request=GradeSubmissionSerializer,
        responses={200: dict},
    )
    def post(self, request, submission_id: int):
        serializer = GradeSubmissionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        sub = teacher_services.grade_homework_submission(
            teacher=request.user,
            submission_id=submission_id,
            **serializer.validated_data,
        )
        return Response(
            {
                "submission_id": sub.id,
                "status": sub.status,
                "score": sub.score,
                "teacher_comment": sub.teacher_comment,
                "coins_awarded": sub.coins_awarded,
                "graded_at": sub.graded_at,
            }
        )


class TeacherProblemListCreateView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Tasks & Grading"],
        summary="List Coding / Algorithmic Problems",
        parameters=[OpenApiParameter("course_id", OpenApiTypes.INT)],
        responses={200: list},
    )
    def get(self, request):
        course_id = _parse_int_query(request, "course_id")
        return Response(teacher_selectors.list_teacher_problems(request.user, course_id=course_id))

    @extend_schema(
        tags=["Teacher Tasks & Grading"],
        summary="Create Coding / Algorithmic Problem",
        request=TeacherCreateProblemSerializer,
        responses={201: dict},
    )
    def post(self, request):
        serializer = TeacherCreateProblemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        task = teacher_services.create_external_task(
            teacher=request.user,
            **serializer.validated_data,
        )
        return Response(
            {
                "id": task.id,
                "course_id": task.course_id,
                "title": task.title,
                "platform": task.platform,
                "difficulty": task.difficulty,
                "coin_reward": task.coin_reward,
                "link": task.link,
            },
            status=status.HTTP_201_CREATED,
        )


class TeacherProblemCompletionsView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Tasks & Grading"],
        summary="List Solved & Unsolved Students for a Problem",
        responses={200: dict},
    )
    def get(self, request, task_id: int):
        return Response(teacher_selectors.get_teacher_problem_completions(request.user, task_id))


class TeacherProblemDeleteView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Tasks & Grading"],
        summary="Delete Coding Problem",
        responses={204: OpenApiResponse(description="Deleted")},
    )
    def delete(self, request, task_id: int):
        task = ExternalTask.objects.select_related("course").filter(id=task_id).first()
        if not task:
            raise DomainError("Masala topilmadi.", code="problem_not_found", status_code=404)
        allowed = request.user.is_superuser or (
            task.created_by_id == request.user.id
            if task.created_by_id is not None
            else teacher_selectors.get_teacher_groups_qs(request.user)
            .filter(course_id=task.course_id, main_teacher=request.user)
            .exists()
        )
        if not allowed:
            raise DomainError("Bu masalani o'chirish huquqingiz yo'q.", code="problem_forbidden", status_code=403)
        task.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class TeacherAttendanceView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Attendance & Parents"],
        summary="Get Group Attendance Sheet & Summary",
        parameters=[OpenApiParameter("date", OpenApiTypes.DATE)],
        responses={200: dict},
    )
    def get(self, request, group_id: int):
        raw_date = request.GET.get("date")
        if raw_date:
            try:
                target_date = date.fromisoformat(raw_date)
            except ValueError as exc:
                raise ValidationError({"date": "Noto'g'ri sana formati. YYYY-MM-DD dan foydalaning."}) from exc
        else:
            target_date = timezone.localdate()
        return Response(
            teacher_selectors.get_teacher_attendance_sheet(
                request.user, group_id, target_date=target_date, request=request
            )
        )

    @extend_schema(
        tags=["Teacher Attendance & Parents"],
        summary="Bulk Save Attendance for Group",
        request=TeacherBulkAttendanceSerializer,
        responses={200: dict},
    )
    def post(self, request, group_id: int):
        serializer = TeacherBulkAttendanceSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        result = teacher_services.bulk_upsert_attendance(
            teacher=request.user,
            group_id=group_id,
            target_date=serializer.validated_data["date"],
            records=serializer.validated_data["records"],
        )
        return Response(result)


class TeacherGradeUpsertView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Attendance & Parents"],
        summary="Create or Update Student Grade",
        request=TeacherUpsertGradeSerializer,
        responses={200: dict},
    )
    def post(self, request, group_id: int):
        serializer = TeacherUpsertGradeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        record = teacher_services.upsert_student_grade(
            teacher=request.user,
            group_id=group_id,
            student_id=str(serializer.validated_data["student_id"]),
            title=serializer.validated_data["title"],
            score=serializer.validated_data["score"],
            recorded_date=serializer.validated_data["recorded_date"],
            medal=serializer.validated_data.get("medal", ""),
        )
        return Response(
            {
                "id": record.id,
                "student_id": str(record.student_id),
                "title": record.title,
                "score": record.score,
                "medal": record.medal,
                "recorded_date": record.recorded_date,
            }
        )


class ParentNotificationTemplatesView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Attendance & Parents"],
        summary="List Quick Parent Notification Templates",
        responses={200: list},
    )
    def get(self, request):
        return Response(teacher_selectors.PARENT_NOTIFICATION_TEMPLATES)


class ParentNotificationListCreateView(APIView):
    permission_classes = [IsTeacher]
    pagination_class = StandardPagination

    @extend_schema(
        tags=["Teacher Attendance & Parents"],
        summary="List Sent Parent Notifications",
        parameters=[OpenApiParameter("group_id", OpenApiTypes.INT)],
        responses={200: ParentNotificationSerializer(many=True)},
    )
    def get(self, request):
        group_id = _parse_int_query(request, "group_id")
        qs = teacher_selectors.list_parent_notifications(request.user, group_id=group_id)
        paginator = self.pagination_class()
        page = paginator.paginate_queryset(qs, request)
        return paginator.get_paginated_response(ParentNotificationSerializer(page, many=True).data)

    @extend_schema(
        tags=["Teacher Attendance & Parents"],
        summary="Send Parent Notification / Complaint SMS",
        request=ParentNotificationCreateSerializer,
        responses={201: ParentNotificationSerializer},
    )
    def post(self, request):
        serializer = ParentNotificationCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        notif = teacher_services.send_parent_notification(
            teacher=request.user,
            group_id=serializer.validated_data["group_id"],
            student_id=str(serializer.validated_data["student_id"]),
            parent_id=serializer.validated_data.get("parent_id"),
            template_code=serializer.validated_data["template_code"],
            message=serializer.validated_data["message"],
        )
        return Response(ParentNotificationSerializer(notif).data, status=status.HTTP_201_CREATED)


class TeacherCoinGiftView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Coins & Rewards"],
        summary="List Recent Teacher Coin/Point Gifts",
        parameters=[OpenApiParameter("group_id", OpenApiTypes.INT)],
        responses={200: list},
    )
    def get(self, request):
        group_id = _parse_int_query(request, "group_id")
        return Response(teacher_selectors.list_teacher_coin_gifts(request.user, group_id=group_id))

    @extend_schema(
        tags=["Teacher Coins & Rewards"],
        summary="Gift Coins & Points to Student",
        description="Atomically credits coins and/or points to a student in the teacher's group, logs a CoinTransaction, and sends a real-time notification.",
        request=TeacherGiftCoinsSerializer,
        responses={201: dict},
    )
    def post(self, request):
        serializer = TeacherGiftCoinsSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        result = teacher_services.gift_coins_to_student(
            teacher=request.user,
            group_id=serializer.validated_data["group_id"],
            student_id=str(serializer.validated_data["student_id"]),
            coins=serializer.validated_data["coins"],
            points=serializer.validated_data["points"],
            reason=serializer.validated_data.get("reason", ""),
        )
        return Response(result, status=status.HTTP_201_CREATED)


class TeacherSearchView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Settings & Search"],
        summary="Global Teacher Portal Search",
        parameters=[OpenApiParameter("q", OpenApiTypes.STR, required=True)],
        responses={200: dict},
    )
    def get(self, request):
        return Response(teacher_selectors.teacher_search(request.user, query=request.GET.get("q", "")))


# Keep imported models referenced cleanly
_ = (Homework, Lesson, ScheduleSlot)
