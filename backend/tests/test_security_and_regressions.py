"""Regression tests for security fixes, IDOR checks, validation, and concurrency guards."""

from datetime import timedelta

import pytest
from asgiref.sync import sync_to_async
from channels.testing import WebsocketCommunicator
from django.db import connections
from django.utils import timezone
from rest_framework.test import APIClient

from apps.academics.models import (
    Course,
    GradeRecord,
    Group,
    Homework,
    HomeworkSubmission,
    LessonProgress,
    WeeklyStudyActivity,
)
from apps.communication.models import ChatRoom
from apps.gamification.models import MiniGame, ShopProduct
from config.asgi import application


@pytest.mark.django_db
def test_revoked_session_cannot_refresh_and_change_password_revokes_other_sessions(api_client, seeded_data):
    # Login device 1
    r1 = api_client.post(
        "/api/v1/auth/login/",
        {"phone": "+998901234567", "password": "Password123!"},
        format="json",
    )
    assert r1.status_code == 200
    s1_id = r1.data["session_id"]
    s1_refresh = r1.data["refresh"]

    # Login device 2
    r2 = api_client.post(
        "/api/v1/auth/login/",
        {"phone": "+998901234567", "password": "Password123!"},
        format="json",
    )
    assert r2.status_code == 200
    c2 = APIClient()
    c2.credentials(HTTP_AUTHORIZATION=f"Bearer {r2.data['access']}")

    # Weak password rejected on change-password
    weak_res = c2.post(
        "/api/v1/settings/change-password/",
        {
            "current_password": "Password123!",
            "new_password": "password",
            "confirm_password": "password",
        },
        format="json",
    )
    assert weak_res.status_code == 400
    assert weak_res.data["error"]["code"] == "weak_password"

    # Strong password succeeds and revokes device 1 while keeping device 2 valid
    ok_res = c2.post(
        "/api/v1/settings/change-password/",
        {
            "current_password": "Password123!",
            "new_password": "StrongerPassword99!",
            "confirm_password": "StrongerPassword99!",
        },
        format="json",
    )
    assert ok_res.status_code == 200
    assert c2.get("/api/v1/profile/").status_code == 200

    # Device 1 refresh token is blocked
    refresh_blocked = api_client.post(
        "/api/v1/auth/refresh/",
        {"refresh": s1_refresh},
        format="json",
    )
    assert refresh_blocked.status_code == 401
    assert s1_id


@pytest.mark.django_db
def test_phone_length_homework_idor_and_lesson_progress_guards(auth_client, seeded_data):
    # Overlong phone rejected
    bad_phone = APIClient().post(
        "/api/v1/auth/login/",
        {"phone": "+99890123456789", "password": "Password123!"},
        format="json",
    )
    assert bad_phone.status_code == 400

    # Locked lesson cannot be jumped to directly
    locked_lp = LessonProgress.objects.filter(
        student=seeded_data["student"], status=LessonProgress.Status.LOCKED
    ).first()
    assert locked_lp is not None
    jump_res = auth_client.post(
        f"/api/v1/lessons/{locked_lp.lesson_id}/progress/",
        {"status": "done"},
        format="json",
    )
    assert jump_res.status_code == 400
    assert jump_res.data["error"]["code"] == "lesson_locked"

    # Completing active lesson must NOT artificially inflate WeeklyStudyActivity; only real heartbeats count
    start_lp = LessonProgress.objects.filter(
        student=seeded_data["student"], status=LessonProgress.Status.START
    ).first()
    assert start_lp is not None
    before_obj = WeeklyStudyActivity.objects.filter(
        student=seeded_data["student"], date=timezone.localdate()
    ).first()
    minutes_before = before_obj.minutes if before_obj else 0
    auth_client.post(f"/api/v1/lessons/{start_lp.lesson_id}/progress/", {"status": "done"}, format="json")
    auth_client.post(f"/api/v1/lessons/{start_lp.lesson_id}/progress/", {"status": "done"}, format="json")
    after_obj = WeeklyStudyActivity.objects.filter(
        student=seeded_data["student"], date=timezone.localdate()
    ).first()
    minutes_after = after_obj.minutes if after_obj else 0
    assert minutes_after == minutes_before
    locked_lp.refresh_from_db()
    assert locked_lp.status == LessonProgress.Status.START

    # Other group's homework forbidden (IDOR) + self mark_checked cannot bypass review
    other_course = Course.objects.create(title="Java Enterprise", total_modules=10)
    other_group = Group.objects.create(
        name="JAVA-99",
        course=other_course,
        branch=seeded_data["student"].student_profile.branch,
    )
    foreign_hw = Homework.objects.create(
        group=other_group,
        subject="Java",
        title="Spring Boot",
        deadline=timezone.now() + timedelta(days=2),
    )
    idor_res = auth_client.post(
        f"/api/v1/tasks/homeworks/{foreign_hw.id}/submit/",
        {"submission_url": "https://github.com/example/repo"},
        format="json",
    )
    assert idor_res.status_code == 403

    own_hw = Homework.objects.filter(group=seeded_data["student"].student_profile.group).first()
    empty_res = auth_client.post(f"/api/v1/tasks/homeworks/{own_hw.id}/submit/", {}, format="json")
    assert empty_res.status_code == 400

    submit_res = auth_client.post(
        f"/api/v1/tasks/homeworks/{own_hw.id}/submit/",
        {"submission_url": "https://github.com/example/ok", "mark_checked": True},
        format="json",
    )
    assert submit_res.status_code == 200
    assert submit_res.data["status"] == HomeworkSubmission.Status.PENDING


@pytest.mark.django_db
def test_query_validation_zero_score_shop_size_and_cooldown(auth_client, seeded_data):
    # Invalid date returns 400 instead of 500
    assert auth_client.get("/api/v1/lesson-bookings/availability/?date=not-a-date").status_code == 400

    # Invalid grades query params return 400
    assert auth_client.get("/api/v1/grades/?month=0").status_code == 400
    assert auth_client.get("/api/v1/grades/?attendance_status=BadStatus").status_code == 400

    # Zero grade preserved accurately
    group = seeded_data["student"].student_profile.group
    GradeRecord.objects.filter(student=seeded_data["student"]).delete()
    GradeRecord.objects.create(
        student=seeded_data["student"],
        group=group,
        title="React Exam",
        score=0,
        recorded_date=timezone.localdate(),
    )
    grades_res = auth_client.get("/api/v1/grades/")
    assert grades_res.status_code == 200
    student_row = next(r for r in grades_res.data["students"] if r["id"] == str(seeded_data["student"].id))
    assert student_row["score"] == 0

    # Invalid size on merch order rejected
    product = ShopProduct.objects.filter(price_coins__lte=2450).first()
    bad_size = auth_client.post(
        "/api/v1/shop/orders/",
        {
            "product_id": product.id,
            "size": "GIANT_9XL",
            "branch": "Chilonzor",
            "phone": "+998901234567",
        },
        format="json",
    )
    assert bad_size.status_code == 400
    assert bad_size.data["error"]["code"] == "invalid_size"

    # Mini-game rapid replay throttled by cooldown
    game = MiniGame.objects.first()
    assert auth_client.post(f"/api/v1/coins/games/{game.id}/play/").status_code == 200
    cooldown = auth_client.post(f"/api/v1/coins/games/{game.id}/play/")
    assert cooldown.status_code == 429

    # Extreme payment top-up rejected
    huge_topup = auth_client.post(
        "/api/v1/payments/top-up/",
        {"amount_uzs": "99999999999999999", "method": "click"},
        format="json",
    )
    assert huge_topup.status_code == 400


@pytest.mark.django_db(transaction=True)
@pytest.mark.asyncio
async def test_websocket_non_member_and_oversized_message(seeded_data):
    def _setup():
        client = APIClient()
        res = client.post(
            "/api/v1/auth/login/",
            {"phone": "+998901234567", "password": "Password123!"},
            format="json",
        )
        token = res.data["access"]
        own_room = ChatRoom.objects.filter(participants=seeded_data["student"]).first()
        private_room = ChatRoom.objects.create(room_type=ChatRoom.RoomType.DIRECT, title="Private")
        return token, str(own_room.id), str(private_room.id)

    token, own_room_id, private_room_id = await sync_to_async(_setup)()

    non_member_comm = WebsocketCommunicator(
        application,
        f"/ws/chat/{private_room_id}/?token={token}",
        headers=[(b"origin", b"http://localhost:5173")],
    )
    connected, close_code = await non_member_comm.connect()
    assert not connected
    assert close_code == 4003

    member_comm = WebsocketCommunicator(
        application,
        f"/ws/chat/{own_room_id}/?token={token}",
        headers=[(b"origin", b"http://localhost:5173")],
    )
    connected, _ = await member_comm.connect()
    assert connected
    await member_comm.send_json_to({"type": "message.send", "text": "x" * 4001})
    err_evt = await member_comm.receive_json_from()
    assert err_evt["type"] == "error"
    assert err_evt["code"] == "message_too_long"
    await member_comm.disconnect()

    await sync_to_async(connections.close_all)()
