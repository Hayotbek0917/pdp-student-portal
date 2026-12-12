"""Shared pytest fixtures for PDP Student Portal tests."""

import pytest
from django.core.management import call_command
from rest_framework.test import APIClient

from apps.users.models import User


@pytest.fixture
def seeded_data(db):
    call_command("seed_student_portal")
    student = User.objects.get(phone="+998901234567")
    support_teacher = User.objects.get(phone="+998902223344")
    return {"student": student, "support_teacher": support_teacher}


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def auth_client(api_client, seeded_data):
    resp = api_client.post(
        "/api/v1/auth/login/",
        {"phone": "901234567", "password": "Password123!"},
        format="json",
    )
    assert resp.status_code == 200
    token = resp.data["access"]
    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
    api_client.login_payload = resp.data
    return api_client
