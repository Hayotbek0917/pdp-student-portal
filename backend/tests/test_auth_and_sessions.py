"""Tests for phone/JWT auth, session revocation, and 3-step OTP password recovery."""

import re

import pytest
from django.conf import settings
from rest_framework.test import APIClient

from apps.core import sms
from apps.users.models import UserSession


@pytest.mark.django_db
def test_login_with_9_digits_and_session_revocation(api_client, seeded_data):
    # Login #1 (phone without +998 prefix)
    res1 = api_client.post(
        "/api/v1/auth/login/",
        {"phone": "90 123 45 67", "password": "Password123!"},
        format="json",
        HTTP_USER_AGENT="Mozilla/5.0 Chrome Windows",
    )
    assert res1.status_code == 200
    token1 = res1.data["access"]
    session1_id = res1.data["session_id"]

    # Login #2 from another device
    res2 = api_client.post(
        "/api/v1/auth/login/",
        {"phone": "+998901234567", "password": "Password123!"},
        format="json",
        HTTP_USER_AGENT="Mozilla/5.0 Safari iPhone",
    )
    assert res2.status_code == 200
    token2 = res2.data["access"]

    # Session #2 lists both active sessions and revokes Session #1
    client2 = APIClient()
    client2.credentials(HTTP_AUTHORIZATION=f"Bearer {token2}")
    sessions_resp = client2.get("/api/v1/auth/sessions/")
    assert sessions_resp.status_code == 200
    assert len(sessions_resp.data) >= 2

    revoke_resp = client2.delete(f"/api/v1/auth/sessions/{session1_id}/")
    assert revoke_resp.status_code == 204

    # Session #1 JWT is immediately rejected!
    client1 = APIClient()
    client1.credentials(HTTP_AUTHORIZATION=f"Bearer {token1}")
    profile_resp = client1.get("/api/v1/profile/")
    assert profile_resp.status_code == 401


@pytest.mark.django_db(transaction=True)
def test_otp_password_reset_flow_and_cooldown(api_client, seeded_data):
    sms.outbox.clear()

    login_res = api_client.post(
        "/api/v1/auth/login/",
        {"phone": "+998901234567", "password": "Password123!"},
        format="json",
    )
    assert login_res.status_code == 200
    assert UserSession.objects.active().exists()

    forgot_res = api_client.post(
        "/api/v1/auth/password/forgot/",
        {"phone": "901234567"},
        format="json",
    )
    assert forgot_res.status_code == 200
    assert forgot_res.data["masked_phone"] == "+998 90 ••• •• 67"
    assert forgot_res.data["resend_after"] == settings.OTP_RESEND_COOLDOWN_SECONDS
    assert len(sms.outbox) == 1
    code_match = re.search(r"(\d{6})", sms.outbox[0].text)
    assert code_match is not None
    code = code_match.group(1)

    cooldown_res = api_client.post(
        "/api/v1/auth/password/forgot/",
        {"phone": "+998901234567"},
        format="json",
    )
    assert cooldown_res.status_code == 429
    assert cooldown_res.data["error"]["code"] == "otp_cooldown"

    verify_res = api_client.post(
        "/api/v1/auth/password/verify-otp/",
        {"phone": "+998901234567", "code": code},
        format="json",
    )
    assert verify_res.status_code == 200
    reset_token = verify_res.data["reset_token"]

    reset_res = api_client.post(
        "/api/v1/auth/password/reset/",
        {
            "phone": "+998901234567",
            "reset_token": reset_token,
            "new_password": "NewStrongPassword99!",
            "confirm_password": "NewStrongPassword99!",
        },
        format="json",
    )
    assert reset_res.status_code == 200
    assert not UserSession.objects.active().exists()

    relogin = api_client.post(
        "/api/v1/auth/login/",
        {"phone": "+998901234567", "password": "NewStrongPassword99!"},
        format="json",
    )
    assert relogin.status_code == 200
