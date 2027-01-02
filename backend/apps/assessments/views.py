"""API views for Student & Teacher Mock Exams and Trial Interview Q&A Bank."""

from drf_spectacular.utils import OpenApiParameter, OpenApiResponse, OpenApiTypes, extend_schema
from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.assessments import services
from apps.assessments.models import MockQuestion, TrialQuestion
from apps.assessments.serializers import (
    FinishMockAttemptSerializer,
    MockAttemptSerializer,
    MockModuleListSerializer,
    MockQuestionSerializer,
    TeacherCreateMockModuleSerializer,
    TeacherCreateMockQuestionSerializer,
    TeacherCreateTrialQuestionSerializer,
    TeacherGradeMockAttemptSerializer,
    TeacherUpdateMockModuleSerializer,
    TrialQuestionSerializer,
)
from apps.core.exceptions import DomainError
from apps.core.permissions import IsStudent, IsTeacher


class StudentMockModuleListView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Mock & Trial Exams"],
        summary="List Student Mock Exam Modules",
        responses={200: MockModuleListSerializer(many=True)},
    )
    def get(self, request):
        modules = services.list_student_mock_modules(request.user)
        return Response(MockModuleListSerializer(modules, many=True).data)


class StudentMockQuestionListView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Mock & Trial Exams"],
        summary="Get Questions for Unlocked Mock Module",
        responses={200: dict},
    )
    def get(self, request, module_id: int):
        module, questions = services.get_student_mock_questions(request.user, module_id)
        return Response(
            {
                "module": {
                    "id": module.id,
                    "title": module.title,
                    "subtitle": module.subtitle,
                    "duration_minutes": module.duration_minutes,
                },
                "questions": MockQuestionSerializer(questions, many=True).data,
            }
        )


class StudentStartMockAttemptView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Mock & Trial Exams"],
        summary="Start Mock Exam Attempt",
        request=None,
        responses={201: MockAttemptSerializer},
    )
    def post(self, request, module_id: int):
        attempt = services.start_mock_attempt(user=request.user, module_id=module_id)
        return Response(MockAttemptSerializer(attempt).data, status=status.HTTP_201_CREATED)


class StudentFinishMockAttemptView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Mock & Trial Exams"],
        summary="Submit & Finish Mock Exam Attempt",
        request=FinishMockAttemptSerializer,
        responses={200: MockAttemptSerializer},
    )
    def post(self, request, attempt_id):
        serializer = FinishMockAttemptSerializer(data=request.data or {})
        serializer.is_valid(raise_exception=True)
        attempt = services.finish_mock_attempt(
            user=request.user,
            attempt_id=attempt_id,
            answers=serializer.validated_data.get("answers", {}),
        )
        return Response(MockAttemptSerializer(attempt).data)


class StudentTrialQuestionListView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Mock & Trial Exams"],
        summary="List Trial Exam Interview Questions",
        parameters=[OpenApiParameter("tier", OpenApiTypes.STR, enum=["junior", "middle", "senior"])],
        responses={200: dict},
    )
    def get(self, request):
        tier = request.GET.get("tier")
        if tier and tier not in TrialQuestion.Tier.values:
            raise ValidationError({"tier": "tier faqat junior, middle yoki senior bo'lishi kerak."})
        data = services.get_student_trial_questions(request.user, tier=tier)
        return Response(
            {
                "stats": data["stats"],
                "questions": TrialQuestionSerializer(data["questions"], many=True).data,
            }
        )


class StudentTrialQuestionToggleView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Mock & Trial Exams"],
        summary="Toggle Learned Status on Trial Question",
        request=None,
        responses={200: dict},
    )
    def post(self, request, question_id: int):
        return Response(services.toggle_trial_question_learned(user=request.user, question_id=question_id))


# ---------------------------------------------------------------------------
# Teacher Views
# ---------------------------------------------------------------------------


class TeacherMockModuleListCreateView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Mock & Trial Exams"],
        summary="List Mock Modules & Questions",
        responses={200: list},
    )
    def get(self, request):
        modules = list(services.list_teacher_mock_modules(request.user).prefetch_related("questions"))
        data = [
            {
                **MockModuleListSerializer(m).data,
                "questions": MockQuestionSerializer(m.questions.all(), many=True).data,
            }
            for m in modules
        ]
        return Response(data)

    @extend_schema(
        tags=["Teacher Mock & Trial Exams"],
        summary="Create Mock Exam Module",
        request=TeacherCreateMockModuleSerializer,
        responses={201: MockModuleListSerializer},
    )
    def post(self, request):
        serializer = TeacherCreateMockModuleSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        module = services.create_mock_module(request.user, serializer.validated_data)
        module.questions_count = 0
        return Response(MockModuleListSerializer(module).data, status=status.HTTP_201_CREATED)


def _can_manage_mock_module(user, module) -> bool:
    if user.is_superuser:
        return True
    if module.created_by_id is not None:
        return module.created_by_id == user.id
    if module.group_id is not None:
        return module.group.main_teacher_id == user.id
    return module.course.groups.filter(is_active=True, main_teacher=user).exists()


class TeacherMockModuleDetailView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Mock & Trial Exams"],
        summary="Update Mock Module (Unlock/Lock, Rename)",
        request=TeacherUpdateMockModuleSerializer,
        responses={200: MockModuleListSerializer},
    )
    def patch(self, request, module_id: int):
        module = (
            services.list_teacher_mock_modules(request.user)
            .select_related("group", "course")
            .filter(id=module_id)
            .first()
        )
        if not module:
            raise DomainError("Mock modul topilmadi.", code="mock_module_not_found", status_code=404)
        if not _can_manage_mock_module(request.user, module):
            raise DomainError("Bu mock modulni tahrirlash huquqingiz yo'q.", code="mock_forbidden", status_code=403)
        serializer = TeacherUpdateMockModuleSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        for field, val in serializer.validated_data.items():
            setattr(module, field, val)
        module.save()
        return Response(MockModuleListSerializer(module).data)

    @extend_schema(
        tags=["Teacher Mock & Trial Exams"],
        summary="Delete Mock Module",
        responses={204: OpenApiResponse(description="Deleted")},
    )
    def delete(self, request, module_id: int):
        module = (
            services.list_teacher_mock_modules(request.user)
            .select_related("group", "course")
            .filter(id=module_id)
            .first()
        )
        if not module:
            raise DomainError("Mock modul topilmadi.", code="mock_module_not_found", status_code=404)
        if not _can_manage_mock_module(request.user, module):
            raise DomainError("Bu mock modulni o'chirish huquqingiz yo'q.", code="mock_forbidden", status_code=403)
        module.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class TeacherMockQuestionCreateView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Mock & Trial Exams"],
        summary="Add Question to Mock Module",
        request=TeacherCreateMockQuestionSerializer,
        responses={201: MockQuestionSerializer},
    )
    def post(self, request, module_id: int):
        serializer = TeacherCreateMockQuestionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        question = services.add_mock_question(request.user, module_id, serializer.validated_data)
        return Response(MockQuestionSerializer(question).data, status=status.HTTP_201_CREATED)


class TeacherMockQuestionDeleteView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Mock & Trial Exams"],
        summary="Delete Mock Question",
        responses={204: OpenApiResponse(description="Deleted")},
    )
    def delete(self, request, question_id: int):
        allowed_modules = services.list_teacher_mock_modules(request.user)
        question = (
            MockQuestion.objects.select_related("module__group", "module__course")
            .filter(id=question_id, module__in=allowed_modules)
            .first()
        )
        if not question:
            raise DomainError("Savol topilmadi.", code="question_not_found", status_code=404)
        if not _can_manage_mock_module(request.user, question.module):
            raise DomainError("Bu savolni o'chirish huquqingiz yo'q.", code="mock_forbidden", status_code=403)
        question.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class TeacherMockAttemptListView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Mock & Trial Exams"],
        summary="List Student Mock Attempts",
        parameters=[OpenApiParameter("module_id", OpenApiTypes.INT)],
        responses={200: MockAttemptSerializer(many=True)},
    )
    def get(self, request):
        raw_mod = request.GET.get("module_id")
        module_id = int(raw_mod) if raw_mod and raw_mod.isdigit() else None
        attempts = services.get_teacher_mock_attempts(request.user, module_id=module_id)
        return Response(MockAttemptSerializer(attempts, many=True).data)


class TeacherMockAttemptGradeView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Mock & Trial Exams"],
        summary="Grade Student Mock Attempt",
        request=TeacherGradeMockAttemptSerializer,
        responses={200: MockAttemptSerializer},
    )
    def post(self, request, attempt_id):
        serializer = TeacherGradeMockAttemptSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        attempt = services.grade_mock_attempt(
            request.user,
            attempt_id,
            score=serializer.validated_data["score"],
            teacher_feedback=serializer.validated_data.get("teacher_feedback", ""),
        )
        return Response(MockAttemptSerializer(attempt).data)


class TeacherTrialQuestionListCreateView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Mock & Trial Exams"],
        summary="List Trial Interview Questions",
        responses={200: TrialQuestionSerializer(many=True)},
    )
    def get(self, request):
        course_ids = services._teacher_course_ids(request.user)
        qs = TrialQuestion.objects.filter(course_id__in=course_ids)
        return Response(TrialQuestionSerializer(qs, many=True).data)

    @extend_schema(
        tags=["Teacher Mock & Trial Exams"],
        summary="Create Trial Interview Question",
        request=TeacherCreateTrialQuestionSerializer,
        responses={201: TrialQuestionSerializer},
    )
    def post(self, request):
        serializer = TeacherCreateTrialQuestionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        question = services.create_trial_question(request.user, serializer.validated_data)
        return Response(TrialQuestionSerializer(question).data, status=status.HTTP_201_CREATED)
