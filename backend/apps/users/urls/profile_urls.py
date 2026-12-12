from django.urls import path

from apps.users.views import (
    AvatarUploadView,
    ChangePasswordView,
    ReferralListCreateView,
    StudentProfileView,
)

urlpatterns = [
    path("profile/", StudentProfileView.as_view(), name="student-profile"),
    path("profile/avatar/", AvatarUploadView.as_view(), name="student-avatar-upload"),
    path("settings/personal/", StudentProfileView.as_view(), name="settings-personal"),
    path("settings/change-password/", ChangePasswordView.as_view(), name="settings-change-password"),
    path("referrals/", ReferralListCreateView.as_view(), name="referrals-list-create"),
]
