"""Session-aware JWT authentication so revoked sessions immediately invalidate access tokens."""

import uuid

from django.utils import timezone
from drf_spectacular.extensions import OpenApiAuthenticationExtension
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import AuthenticationFailed

from apps.users.models import UserSession


class SessionTrackedJWTAuthentication(JWTAuthentication):
    """Verify both JWT signature and that its bound `UserSession` has not been revoked."""

    def get_user(self, validated_token):
        user = super().get_user(validated_token)
        session_id = validated_token.get("session_id")
        if session_id:
            try:
                parsed_session_id = uuid.UUID(str(session_id))
            except (ValueError, TypeError) as exc:
                raise AuthenticationFailed(
                    "Sessiya identifikatori noto'g'ri.",
                    code="invalid_session",
                ) from exc

            session = UserSession.objects.filter(
                id=parsed_session_id,
                user_id=user.id,
                is_active=True,
            ).first()
            if session is None:
                raise AuthenticationFailed(
                    "Sessiya yakunlangan. Qaytadan tizimga kiring.",
                    code="session_revoked",
                )
            # Throttle DB writes: update last_active if stale > 60 seconds
            now = timezone.now()
            if (now - session.last_active).total_seconds() > 60:
                UserSession.objects.filter(pk=session.pk).update(last_active=now)
        return user


class SessionTrackedJWTAuthenticationScheme(OpenApiAuthenticationExtension):
    """Register `SessionTrackedJWTAuthentication` with `drf-spectacular` BearerAuth."""

    target_class = "apps.users.authentication.SessionTrackedJWTAuthentication"
    name = "BearerAuth"

    def get_security_definition(self, auto_schema):
        return {
            "type": "http",
            "scheme": "bearer",
            "bearerFormat": "JWT",
        }
