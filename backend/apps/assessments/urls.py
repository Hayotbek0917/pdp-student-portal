from django.urls import path

from apps.assessments.views import (
    StudentFinishMockAttemptView,
    StudentMockModuleListView,
    StudentMockQuestionListView,
    StudentStartMockAttemptView,
    StudentTrialQuestionListView,
    StudentTrialQuestionToggleView,
)

urlpatterns = [
    path("mock/modules/", StudentMockModuleListView.as_view(), name="mock-modules"),
    path("mock/modules/<int:module_id>/questions/", StudentMockQuestionListView.as_view(), name="mock-module-questions"),
    path("mock/modules/<int:module_id>/attempts/start/", StudentStartMockAttemptView.as_view(), name="mock-attempt-start"),
    path("mock/attempts/<uuid:attempt_id>/finish/", StudentFinishMockAttemptView.as_view(), name="mock-attempt-finish"),
    path("trial-exams/questions/", StudentTrialQuestionListView.as_view(), name="trial-questions"),
    path("trial-exams/questions/<int:question_id>/toggle-learned/", StudentTrialQuestionToggleView.as_view(), name="trial-question-toggle"),
]
