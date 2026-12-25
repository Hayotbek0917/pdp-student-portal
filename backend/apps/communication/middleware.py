"""JWT WebSocket authentication middleware validating token and active UserSession."""

import logging
import uuid
from urllib.parse import parse_qs

from channels.db import database_sync_to_async
from channels.middleware import BaseMiddleware
from django.contrib.auth.models import AnonymousUser
from rest_framework_simplejwt.tokens import AccessToken

from apps.users.models import User, UserSession

logger = logging.getLogger(__name__)


@database_sync_to_async
def _resolve_user_from_token(raw_token: str):
    try:
        token = AccessToken(raw_token)
        user_id = token.get("user_id")
        session_id = token.get("session_id")
        user = User.objects.filter(id=user_id, is_active=True).first()
        if not user:
            return AnonymousUser()
        if session_id:
            parsed_session_id = uuid.UUID(str(session_id))
            session_active = UserSession.objects.filter(
                id=parsed_session_id, user_id=user.id, is_active=True
            ).exists()
            if not session_active:
                return AnonymousUser()
        return user
    except Exception as exc:
        logger.debug("WebSocket JWT authentication failed: %s", exc)
        return AnonymousUser()


class JWTAuthMiddleware(BaseMiddleware):
    """Authenticate WebSocket connections via `Authorization: Bearer`, `Sec-WebSocket-Protocol`, or `?token=`."""

    async def __call__(self, scope, receive, send):
        token = None
        selected_subprotocol = None

        headers = dict(scope.get("headers", []))
        auth_header = headers.get(b"authorization", b"").decode("utf-8")
        if auth_header.lower().startswith("bearer "):
            token = auth_header[7:].strip()

        if not token:
            for proto in scope.get("subprotocols", []):
                if isinstance(proto, str) and proto.startswith("bearer."):
                    token = proto[7:].strip()
                    selected_subprotocol = proto
                    break

        if not token:
            query_string = scope.get("query_string", b"").decode("utf-8")
            if query_string:
                params = parse_qs(query_string)
                token_list = params.get("token")
                if token_list:
                    token = token_list[0]

        scope["user"] = await _resolve_user_from_token(token) if token else AnonymousUser()
        scope["ws_subprotocol"] = selected_subprotocol
        return await super().__call__(scope, receive, send)


def JWTAuthMiddlewareStack(inner):
    return JWTAuthMiddleware(inner)
