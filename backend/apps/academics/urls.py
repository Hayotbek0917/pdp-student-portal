from django.urls import path

from apps.academics.views import (
    ActivityHeartbeatView,
    BookingAvailabilityView,
    CancelBookingView,
    ExternalTaskCompleteView,
    ExtraLessonBookingView,
    GradesOverviewView,
    HomeworkSubmitView,
    LessonProgressUpdateView,
    LessonsOverviewView,
    TasksOverviewView,
)

urlpatterns = [
    path("activity/heartbeat/", ActivityHeartbeatView.as_view(), name="activity-heartbeat"),
    path("lessons/", LessonsOverviewView.as_view(), name="lessons-overview"),
    path("lessons/<int:lesson_id>/progress/", LessonProgressUpdateView.as_view(), name="lesson-progress"),
    path("tasks/", TasksOverviewView.as_view(), name="tasks-overview"),
    path("tasks/homeworks/<int:homework_id>/submit/", HomeworkSubmitView.as_view(), name="homework-submit"),
    path("tasks/problems/<int:task_id>/complete/", ExternalTaskCompleteView.as_view(), name="external-task-complete"),
    path("grades/", GradesOverviewView.as_view(), name="grades-overview"),
    path("lesson-bookings/availability/", BookingAvailabilityView.as_view(), name="booking-availability"),
    path("lesson-bookings/", ExtraLessonBookingView.as_view(), name="booking-list-create"),
    path("lesson-bookings/<uuid:booking_id>/cancel/", CancelBookingView.as_view(), name="booking-cancel"),
]
