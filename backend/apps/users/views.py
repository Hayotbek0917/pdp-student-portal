"""API views for Authentication, Device Sessions, Student Profile, Settings, and Referrals."""

from django.conf import settings
from drf_spectacular.utils import OpenApiExample, OpenApiResponse, extend_schema
from rest_framework import status
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.permissions import IsStudent, IsTeacher
from apps.core.throttling import (
    LoginRateThrottle,
    OTPRequestRateThrottle,
    OTPVerifyRateThrottle,
    PasswordResetRateThrottle,
    TokenRefreshRateThrottle,
)
from apps.users import selectors, services
from apps.users.models import TeacherProfile
from apps.users.serializers import (
    AvatarUploadSerializer,
    ChangePasswordSerializer,
    CreateReferralSerializer,
    ForgotPasswordResponseSerializer,
    ForgotPasswordSerializer,
    LoginResponseSerializer,
    LoginSerializer,
    LogoutSerializer,
    PersonalSettingsSerializer,
    ReferralOverviewSerializer,
    ReferralSerializer,
    RefreshTokenInputSerializer,
    ResetPasswordSerializer,
    StudentProfileSerializer,
    TeacherProfileSerializer,
    TeacherProfileUpdateSerializer,
    UserSessionSerializer,
    UserSummarySerializer,
    VerifyOTPResponseSerializer,
    VerifyOTPSerializer,
)


def _client_ip(request) -> str | None:
    proxy_count = getattr(settings, "TRUSTED_PROXY_COUNT", 0)
    xff = request.META.get("HTTP_X_FORWARDED_FOR")
    if proxy_count > 0 and xff:
        parts = [part.strip() for part in xff.split(",") if part.strip()]
        if parts:
            idx = max(0, len(parts) - proxy_count)
            return parts[idx]
    return request.META.get("REMOTE_ADDR")


def _current_session_id(request) -> str | None:
    token = getattr(request, "auth", None)
    if token is not None and hasattr(token, "get"):
        sid = token.get("session_id")
        return str(sid) if sid else None
    return None


class LoginView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [LoginRateThrottle]

    @extend_schema(
        tags=["Auth & Sessions"],
        summary="Login with Phone & Password",
        description="Authenticates a user with an Uzbekistan phone number (`+998XXXXXXXXX` or 9 digits) and password, registers a tracked device session, and issues JWT access & refresh tokens.",
        auth=[],
        request=LoginSerializer,
        responses={200: LoginResponseSerializer},
        examples=[
            OpenApiExample(
                "Student Login",
                value={"phone": "+998901234567", "password": "Password123!"},
                request_only=True,
            )
        ],
    )
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        result = services.login_with_phone(
            phone=serializer.validated_data["phone"],
            password=serializer.validated_data["password"],
            user_agent=request.META.get("HTTP_USER_AGENT", ""),
            ip_address=_client_ip(request),
        )
        return Response(
            {
                "access": result["access"],
                "refresh": result["refresh"],
                "session_id": result["session_id"],
                "user": UserSummarySerializer(result["user"], context={"request": request}).data,
            }
        )


class TokenRefreshView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [TokenRefreshRateThrottle]

    @extend_schema(
        tags=["Auth & Sessions"],
        summary="Refresh JWT Access Token",
        description="Rotates the refresh token (blacklisting the previous one) and returns a fresh access/refresh token pair.",
        auth=[],
        request=RefreshTokenInputSerializer,
        responses={200: OpenApiResponse(description="New `{access, refresh}` token pair")},
    )
    def post(self, request):
        serializer = RefreshTokenInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        tokens = services.refresh_session_token(raw_refresh=serializer.validated_data["refresh"])
        return Response(tokens)


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Auth & Sessions"],
        summary="Get Current Authenticated User & Role",
        description="Returns the real authenticated user profile and role directly from the database.",
        responses={200: UserSummarySerializer},
    )
    def get(self, request):
        return Response(UserSummarySerializer(request.user, context={"request": request}).data)


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Auth & Sessions"],
        summary="Logout Current Session",
        description="Blacklists the supplied refresh token and revokes the current device session.",
        request=LogoutSerializer,
        responses={204: OpenApiResponse(description="Logged out successfully")},
    )
    def post(self, request):
        serializer = LogoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        services.logout_session(
            user=request.user,
            refresh_token=serializer.validated_data.get("refresh"),
            session_id=_current_session_id(request),
        )
        return Response(status=status.HTTP_204_NO_CONTENT)


class ForgotPasswordView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [OTPRequestRateThrottle]

    @extend_schema(
        tags=["Auth & Sessions"],
        summary="Request Password Reset OTP",
        description="Sends a 6-digit verification code via SMS with a 30-second resend cooldown.",
        auth=[],
        request=ForgotPasswordSerializer,
        responses={200: ForgotPasswordResponseSerializer},
    )
    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = services.request_password_reset_otp(phone=serializer.validated_data["phone"])
        return Response(data)


class VerifyOTPView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [OTPVerifyRateThrottle]

    @extend_schema(
        tags=["Auth & Sessions"],
        summary="Verify 6-Digit SMS OTP",
        description="Validates the 6-digit OTP code and returns a single-use `reset_token` for setting a new password.",
        auth=[],
        request=VerifyOTPSerializer,
        responses={200: VerifyOTPResponseSerializer},
    )
    def post(self, request):
        serializer = VerifyOTPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = services.verify_password_reset_otp(
            phone=serializer.validated_data["phone"],
            code=serializer.validated_data["code"],
        )
        return Response(data)


class ResetPasswordView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [PasswordResetRateThrottle]

    @extend_schema(
        tags=["Auth & Sessions"],
        summary="Set New Password & Revoke Sessions",
        description="Completes password recovery using the verified `reset_token` and revokes all active device sessions.",
        auth=[],
        request=ResetPasswordSerializer,
        responses={200: OpenApiResponse(description="Password updated")},
    )
    def post(self, request):
        serializer = ResetPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        services.reset_password_with_token(
            phone=serializer.validated_data["phone"],
            reset_token=serializer.validated_data["reset_token"],
            new_password=serializer.validated_data["new_password"],
        )
        return Response({"detail": "Parol muvaffaqiyatli yangilandi."})


class SessionListView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Auth & Sessions"],
        summary="List Active Device Sessions",
        description="Returns active login sessions displayed under Settings -> Security.",
        responses={200: UserSessionSerializer(many=True)},
    )
    def get(self, request):
        sessions = selectors.get_user_sessions(request.user)
        serializer = UserSessionSerializer(
            sessions,
            many=True,
            context={"current_session_id": _current_session_id(request)},
        )
        return Response(serializer.data)


class SessionRevokeView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Auth & Sessions"],
        summary="Revoke a Device Session",
        description="Logs out a specific non-current device session.",
        responses={204: OpenApiResponse(description="Session revoked")},
    )
    def delete(self, request, session_id):
        services.revoke_user_session(
            user=request.user,
            session_id=str(session_id),
            current_session_id=_current_session_id(request),
        )
        return Response(status=status.HTTP_204_NO_CONTENT)


class StudentProfileView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Profile & Settings"],
        summary="Get Student Profile",
        description="Returns full student profile, stats (rank, points, courses, certificates), skills, teachers, and UZS balance.",
        responses={200: StudentProfileSerializer},
    )
    def get(self, request):
        profile = selectors.get_student_profile(request.user)
        return Response(StudentProfileSerializer(profile, context={"request": request}).data)

    @extend_schema(
        tags=["Profile & Settings"],
        summary="Update Student Profile",
        description="Partially updates student profile fields (name, bio, location, city, birth_date, backup_email, telegram, skills).",
        request=PersonalSettingsSerializer,
        responses={200: StudentProfileSerializer},
    )
    def patch(self, request):
        serializer = PersonalSettingsSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        profile = services.update_personal_settings(user=request.user, data=serializer.validated_data)
        return Response(StudentProfileSerializer(profile, context={"request": request}).data)


class AvatarUploadView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    @extend_schema(
        tags=["Profile & Settings"],
        summary="Upload Profile Avatar",
        description="Uploads and updates the authenticated student's profile picture.",
        request=AvatarUploadSerializer,
        responses={200: UserSummarySerializer},
    )
    def post(self, request):
        serializer = AvatarUploadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = services.update_avatar(
            user=request.user,
            avatar_file=serializer.validated_data["avatar"],
        )
        return Response(UserSummarySerializer(user, context={"request": request}).data)

    @extend_schema(
        tags=["Profile & Settings"],
        summary="Delete Profile Avatar",
        description="Removes the authenticated user's profile picture.",
        responses={200: UserSummarySerializer},
    )
    def delete(self, request):
        user = services.delete_avatar(user=request.user)
        return Response(UserSummarySerializer(user, context={"request": request}).data)


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Profile & Settings"],
        summary="Change Password (Settings -> Security)",
        description="Verifies current password and updates to a new strong password.",
        request=ChangePasswordSerializer,
        responses={200: OpenApiResponse(description="Password updated")},
    )
    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        services.change_password(
            user=request.user,
            current_password=serializer.validated_data["current_password"],
            new_password=serializer.validated_data["new_password"],
            current_session_id=_current_session_id(request),
        )
        return Response({"detail": "Parol muvaffaqiyatli yangilandi."})


class ReferralListCreateView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Referrals (Invite Friend)"],
        summary="Get Referral Tiers & Invited Friends",
        description="Returns total earned referral bonus, 100k..500k reward tiers, and the list of invited friends.",
        responses={200: ReferralOverviewSerializer},
    )
    def get(self, request):
        overview = selectors.get_referral_overview(request.user)
        return Response(ReferralOverviewSerializer(overview).data)

    @extend_schema(
        tags=["Referrals (Invite Friend)"],
        summary="Invite a Friend",
        description="Submits a friend invitation from the Invite Friend page.",
        request=CreateReferralSerializer,
        responses={201: ReferralSerializer},
    )
    def post(self, request):
        serializer = CreateReferralSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        referral = services.create_referral(inviter=request.user, **serializer.validated_data)
        return Response(ReferralSerializer(referral).data, status=status.HTTP_201_CREATED)


class TeacherProfileView(APIView):
    permission_classes = [IsTeacher]

    @extend_schema(
        tags=["Teacher Settings & Search"],
        summary="Get Teacher Profile",
        description="Returns the authenticated teacher's profile & settings.",
        responses={200: TeacherProfileSerializer},
    )
    def get(self, request):
        profile, _ = TeacherProfile.objects.select_related("user", "branch").get_or_create(user=request.user)
        return Response(TeacherProfileSerializer(profile, context={"request": request}).data)

    @extend_schema(
        tags=["Teacher Settings & Search"],
        summary="Update Teacher Profile",
        description="Updates teacher personal/contact fields. Changing `phone` requires `current_password`.",
        request=TeacherProfileUpdateSerializer,
        responses={200: TeacherProfileSerializer},
    )
    def patch(self, request):
        serializer = TeacherProfileUpdateSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        profile = services.update_teacher_profile(user=request.user, data=serializer.validated_data)
        return Response(TeacherProfileSerializer(profile, context={"request": request}).data)
