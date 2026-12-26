"""Serializers for Mock Exams & Trial Interview Q&A Bank."""

from rest_framework import serializers

from apps.assessments.models import MockAttempt, MockModule, MockQuestion, TrialQuestion


class MockQuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = MockQuestion
        fields = ["id", "order", "heading", "subtitle", "body", "code_snippet"]


class MockModuleListSerializer(serializers.ModelSerializer):
    questions_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = MockModule
        fields = [
            "id",
            "key",
            "order",
            "title",
            "subtitle",
            "duration_minutes",
            "is_unlocked",
            "course_id",
            "group_id",
            "questions_count",
        ]


class MockAttemptSerializer(serializers.ModelSerializer):
    student_id = serializers.UUIDField(source="student.id", read_only=True)
    student_name = serializers.CharField(source="student.full_name", read_only=True)
    module_title = serializers.CharField(source="module.title", read_only=True)

    class Meta:
        model = MockAttempt
        fields = [
            "id",
            "module_id",
            "module_title",
            "student_id",
            "student_name",
            "status",
            "answers",
            "score",
            "teacher_feedback",
            "started_at",
            "finished_at",
        ]


class FinishMockAttemptSerializer(serializers.Serializer):
    answers = serializers.DictField(child=serializers.CharField(allow_blank=True), required=False, default=dict)


class TeacherCreateMockModuleSerializer(serializers.Serializer):
    group_id = serializers.IntegerField(required=False, allow_null=True)
    course_id = serializers.IntegerField(required=False, allow_null=True)
    order = serializers.IntegerField(min_value=1, max_value=100, required=False)
    key = serializers.CharField(max_length=32, required=False, allow_blank=True, default="")
    title = serializers.CharField(max_length=150)
    subtitle = serializers.CharField(max_length=255, required=False, allow_blank=True, default="")
    duration_minutes = serializers.IntegerField(min_value=5, max_value=240, required=False, default=45)
    is_unlocked = serializers.BooleanField(required=False, default=True)


class TeacherUpdateMockModuleSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=150, required=False)
    subtitle = serializers.CharField(max_length=255, required=False, allow_blank=True)
    duration_minutes = serializers.IntegerField(min_value=5, max_value=240, required=False)
    is_unlocked = serializers.BooleanField(required=False)


class TeacherCreateMockQuestionSerializer(serializers.Serializer):
    heading = serializers.CharField(max_length=220)
    subtitle = serializers.CharField(max_length=255, required=False, allow_blank=True, default="")
    body = serializers.CharField()
    code_snippet = serializers.CharField(required=False, allow_blank=True, default="")
    order = serializers.IntegerField(min_value=1, max_value=500, required=False)


class TeacherGradeMockAttemptSerializer(serializers.Serializer):
    score = serializers.IntegerField(min_value=0, max_value=100)
    teacher_feedback = serializers.CharField(required=False, allow_blank=True, default="")


class TrialQuestionSerializer(serializers.ModelSerializer):
    is_learned = serializers.BooleanField(default=False, read_only=True)

    class Meta:
        model = TrialQuestion
        fields = [
            "id",
            "course_id",
            "tier",
            "order",
            "title",
            "level",
            "stat",
            "short_answer",
            "code_example",
            "tip",
            "is_learned",
        ]


class TeacherCreateTrialQuestionSerializer(serializers.Serializer):
    course_id = serializers.IntegerField(required=False, allow_null=True)
    group_id = serializers.IntegerField(required=False, allow_null=True)
    tier = serializers.ChoiceField(choices=TrialQuestion.Tier.choices, default=TrialQuestion.Tier.JUNIOR)
    order = serializers.IntegerField(min_value=1, max_value=500, required=False)
    title = serializers.CharField(max_length=220)
    level = serializers.CharField(max_length=40, required=False, default="Junior")
    stat = serializers.CharField(max_length=80, required=False, allow_blank=True, default="")
    short_answer = serializers.CharField()
    code_example = serializers.CharField(required=False, allow_blank=True, default="")
    tip = serializers.CharField(required=False, allow_blank=True, default="")
