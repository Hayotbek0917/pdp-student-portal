from django.urls import path

from apps.users.views import (
    ForgotPasswordView,
    LoginView,
    LogoutView,
    MeView,
    ResetPasswordView,
    SessionListView,
    SessionRevokeView,
    TokenRefreshView,
    VerifyOTPView,
)

urlpatterns = [
    path("login/", LoginView.as_view(), name="auth-login"),
    path("me/", MeView.as_view(), name="auth-me"),
    path("refresh/", TokenRefreshView.as_view(), name="auth-refresh"),
    path("logout/", LogoutView.as_view(), name="auth-logout"),
    path("password/forgot/", ForgotPasswordView.as_view(), name="auth-forgot-password"),
    path("password/verify-otp/", VerifyOTPView.as_view(), name="auth-verify-otp"),
    path("password/reset/", ResetPasswordView.as_view(), name="auth-reset-password"),
    path("sessions/", SessionListView.as_view(), name="auth-sessions-list"),
    path("sessions/<uuid:session_id>/", SessionRevokeView.as_view(), name="auth-session-revoke"),
]
