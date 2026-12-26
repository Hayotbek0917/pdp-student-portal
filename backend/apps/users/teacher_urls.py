from django.urls import path

from apps.users.views import TeacherProfileView

urlpatterns = [
    path("settings/profile/", TeacherProfileView.as_view(), name="teacher-profile-settings"),
]
