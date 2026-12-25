"""Scoped rate limiters for sensitive authentication and OTP endpoints."""

from rest_framework.throttling import SimpleRateThrottle


class IPScopedThrottle(SimpleRateThrottle):
    def get_cache_key(self, request, view):
        ident = self.get_ident(request)
        return self.cache_format % {"scope": self.scope, "ident": ident}


class LoginRateThrottle(IPScopedThrottle):
    scope = "login"


class OTPRequestRateThrottle(IPScopedThrottle):
    scope = "otp_request"


class OTPVerifyRateThrottle(IPScopedThrottle):
    scope = "otp_verify"


class PasswordResetRateThrottle(IPScopedThrottle):
    scope = "password_reset"


class TokenRefreshRateThrottle(IPScopedThrottle):
    scope = "token_refresh"
