from django.urls import path

from apps.assessments.views import (
    TeacherMockAttemptGradeView,
    TeacherMockAttemptListView,
    TeacherMockModuleDetailView,
    TeacherMockModuleListCreateView,
    TeacherMockQuestionCreateView,
    TeacherMockQuestionDeleteView,
    TeacherTrialQuestionListCreateView,
)

urlpatterns = [
    path("mock/modules/", TeacherMockModuleListCreateView.as_view(), name="teacher-mock-modules"),
    path("mock/modules/<int:module_id>/", TeacherMockModuleDetailView.as_view(), name="teacher-mock-module-detail"),
    path("mock/modules/<int:module_id>/questions/", TeacherMockQuestionCreateView.as_view(), name="teacher-mock-question-create"),
    path("mock/questions/<int:question_id>/", TeacherMockQuestionDeleteView.as_view(), name="teacher-mock-question-delete"),
    path("mock/attempts/", TeacherMockAttemptListView.as_view(), name="teacher-mock-attempts"),
    path("mock/attempts/<uuid:attempt_id>/grade/", TeacherMockAttemptGradeView.as_view(), name="teacher-mock-attempt-grade"),
    path("trial-questions/", TeacherTrialQuestionListCreateView.as_view(), name="teacher-trial-questions"),
]
