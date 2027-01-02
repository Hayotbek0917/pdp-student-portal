"""Comprehensive tests for Teacher APIs, Student<->Teacher flows, and security fixes."""

import hashlib
import hmac
import json
from datetime import timedelta

import pytest
from asgiref.sync import sync_to_async
from channels.testing import WebsocketCommunicator
from django.conf import settings
from django.core.files.uploadedfile import SimpleUploadedFile
from django.db import connections
from django.utils import timezone
from rest_framework.test import APIClient

from apps.academics.models import (
    ExternalTask,
    GradeRecord,
    Group,
    Lesson,
    LessonProgress,
    ParentNotification,
    WeeklyStudyActivity,
)
from apps.assessments.models import MockModule
from apps.communication.models import ChatRoom, Notification
from apps.core import sms
from apps.users.models import OTPVerification, ParentContact
from config.asgi import application


def _login_client(phone: str, password: str) -> tuple[APIClient, dict]:
    client = APIClient()
    res = client.post("/api/v1/auth/login/", {"phone": phone, "password": password}, format="json")
    assert res.status_code == 200
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {res.data['access']}")
    return client, res.data


@pytest.mark.django_db
def test_teacher_permissions_dashboard_and_groups(seeded_data, auth_client):
    # Students must be denied access to teacher routes
    assert auth_client.get("/api/v1/teacher/dashboard/").status_code == 403

    teacher_client, _ = _login_client("+998901112233", "Teacher123!")
    dash = teacher_client.get("/api/v1/teacher/dashboard/")
    assert dash.status_code == 200
    assert dash.data["stats"]["groups_count"] >= 1
    assert dash.data["stats"]["students_count"] >= 1

    groups = teacher_client.get("/api/v1/teacher/groups/")
    assert groups.status_code == 200
    group_id = groups.data[0]["id"]

    detail = teacher_client.get(f"/api/v1/teacher/groups/{group_id}/")
    assert detail.status_code == 200
    assert len(detail.data["students"]) >= 1

    # Teacher profile update
    prof = teacher_client.patch(
        "/api/v1/teacher/settings/profile/",
        {"role_title": "Lead Mentor", "city": "Toshkent, Yunusobod"},
        format="json",
    )
    assert prof.status_code == 200
    assert prof.data["role_title"] == "Lead Mentor"


@pytest.mark.django_db
def test_teacher_uploads_video_lesson_and_student_sees_it(seeded_data, auth_client, django_capture_on_commit_callbacks):
    teacher_client, _ = _login_client("+998901112233", "Teacher123!")
    group = Group.objects.get(name="Frontend N32")

    video_file = SimpleUploadedFile("demo.mp4", b"fake-mp4-binary-data", content_type="video/mp4")
    with django_capture_on_commit_callbacks(execute=True):
        res = teacher_client.post(
            f"/api/v1/teacher/groups/{group.id}/lessons/",
            {
                "title": "8.6 — Video Upload Test",
                "lesson_number": "8.6",
                "video_url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
                "video_file": video_file,
                "duration_minutes": 50,
                "status": "current",
            },
            format="multipart",
        )
    assert res.status_code == 201
    lesson_id = res.data["id"]
    assert res.data["video_file_url"] is not None

    # Attach PDF material to lesson
    pdf = SimpleUploadedFile("slides.pdf", b"%PDF-1.4 sample", content_type="application/pdf")
    mat = teacher_client.post(
        f"/api/v1/teacher/lessons/{lesson_id}/materials/",
        {"title": "Dars slaydlari", "material_type": "slides", "file": pdf},
        format="multipart",
    )
    assert mat.status_code == 201

    # Student immediately sees the video lesson & materials
    student_lessons = auth_client.get("/api/v1/lessons/")
    assert student_lessons.status_code == 200
    created_item = next(item for item in student_lessons.data["lessons"] if item["id"] == lesson_id)
    assert created_item["youtube_id"] == "dQw4w9WgXcQ"
    assert created_item["video_file_url"] is not None
    assert len(created_item["materials"]) == 1

    # Student received notification
    assert Notification.objects.filter(
        recipient=seeded_data["student"], title="Yangi video dars joylandi"
    ).exists()

    # Clean up uploaded test files
    lesson = Lesson.objects.get(id=lesson_id)
    for m in lesson.materials.all():
        if m.file:
            m.file.delete(save=False)
    if lesson.video_file:
        lesson.video_file.delete(save=False)


@pytest.mark.django_db
def test_homework_problem_attendance_parent_sms_and_mock_flows(seeded_data, auth_client):
    teacher_client, _ = _login_client("+998901112233", "Teacher123!")
    group = Group.objects.get(name="Frontend N32")
    student = seeded_data["student"]
    sms.outbox.clear()

    # 1. Schedule slot + overlap guard
    slot_res = teacher_client.post(
        "/api/v1/teacher/schedule/",
        {"group_id": group.id, "weekday": 1, "start_time": "14:00", "end_time": "16:00", "room": "Xona 205"},
        format="json",
    )
    assert slot_res.status_code == 201
    overlap = teacher_client.post(
        "/api/v1/teacher/schedule/",
        {"group_id": group.id, "weekday": 1, "start_time": "15:00", "end_time": "17:00", "room": "Xona 205"},
        format="json",
    )
    assert overlap.status_code == 409

    # 2. Homework create -> Student submit -> Teacher grade (+coins once)
    hw_res = teacher_client.post(
        "/api/v1/teacher/homeworks/",
        {
            "group_id": group.id,
            "title": "DRF Serializers HW",
            "description": "Serializer va validation yozing",
            "deadline": (timezone.now() + timedelta(days=3)).isoformat(),
            "max_score": 100,
        },
        format="json",
    )
    assert hw_res.status_code == 201
    hw_id = hw_res.data["id"]

    sub_res = auth_client.post(
        f"/api/v1/tasks/homeworks/{hw_id}/submit/",
        {"submission_url": "https://github.com/example/drf-hw"},
        format="json",
    )
    assert sub_res.status_code == 200

    subs_list = teacher_client.get(f"/api/v1/teacher/homeworks/{hw_id}/submissions/")
    assert subs_list.status_code == 200
    student_sub = next(s for s in subs_list.data["submissions"] if s["student_id"] == str(student.id))
    assert student_sub["submission_id"] is not None

    coins_before = student.student_profile.coins
    grade_res = teacher_client.post(
        f"/api/v1/teacher/submissions/{student_sub['submission_id']}/grade/",
        {"score": 96, "status": "checked", "teacher_comment": "A'lo!", "coin_reward": 30},
        format="json",
    )
    assert grade_res.status_code == 200
    assert grade_res.data["coins_awarded"] == 0
    student.student_profile.refresh_from_db()
    assert student.student_profile.coins == coins_before
    assert GradeRecord.objects.filter(student=student, title="DRF Serializers HW", score=96).exists()

    # Re-grading must NOT award coins (only games & attendance award coins)
    teacher_client.post(
        f"/api/v1/teacher/submissions/{student_sub['submission_id']}/grade/",
        {"score": 98, "status": "checked", "coin_reward": 30},
        format="json",
    )
    student.student_profile.refresh_from_db()
    assert student.student_profile.coins == coins_before

    # 3. Coding problem -> student solves -> coins awarded once
    prob_res = teacher_client.post(
        "/api/v1/teacher/problems/",
        {
            "group_id": group.id,
            "title": "Binary Search",
            "platform": "leetcode",
            "difficulty": "oson",
            "link": "https://leetcode.com/problems/binary-search/",
            "coin_reward": 25,
        },
        format="json",
    )
    assert prob_res.status_code == 201
    assert prob_res.data["difficulty"] == ExternalTask.Difficulty.EASY
    task_id = prob_res.data["id"]

    c1 = auth_client.post(f"/api/v1/tasks/problems/{task_id}/complete/", {}, format="json")
    assert c1.status_code == 200 and c1.data["coins_awarded"] == 0
    c2 = auth_client.post(f"/api/v1/tasks/problems/{task_id}/complete/", {}, format="json")
    assert c2.status_code == 200 and c2.data["coins_awarded"] == 0

    # 4. Attendance bulk save + parent SMS notification
    today_iso = timezone.localdate().isoformat()
    att_res = teacher_client.post(
        f"/api/v1/teacher/groups/{group.id}/attendance/",
        {"date": today_iso, "records": [{"student_id": str(student.id), "status": "sababsiz", "note": "Kelmadi"}]},
        format="json",
    )
    assert att_res.status_code == 200
    assert att_res.data["updated_count"] == 1

    parent = ParentContact.objects.filter(student=student).first()
    pnotif = teacher_client.post(
        "/api/v1/teacher/parent-notifications/",
        {
            "group_id": group.id,
            "student_id": str(student.id),
            "parent_id": parent.id,
            "template_code": "absent",
            "message": "Bugun darsga sababsiz kelmadi.",
        },
        format="json",
    )
    assert pnotif.status_code == 201
    assert pnotif.data["delivery_status"] == ParentNotification.DeliveryStatus.SENT
    assert any(m.phone == parent.phone for m in sms.outbox)

    # 5. Mock module -> student attempt -> teacher grade
    mock_mod = MockModule.objects.first()
    start_res = auth_client.post(f"/api/v1/mock/modules/{mock_mod.id}/attempts/start/")
    assert start_res.status_code == 201
    attempt_id = start_res.data["id"]

    fin_res = auth_client.post(
        f"/api/v1/mock/attempts/{attempt_id}/finish/",
        {"answers": {"1": "Cleanup function clears the interval."}},
        format="json",
    )
    assert fin_res.status_code == 200
    graded_attempt = teacher_client.post(
        f"/api/v1/teacher/mock/attempts/{attempt_id}/grade/",
        {"score": 90, "teacher_feedback": "Yaxshi javob!"},
        format="json",
    )
    assert graded_attempt.status_code == 200
    assert graded_attempt.data["status"] == "graded"


@pytest.mark.django_db
def test_security_fixes_otp_attempts_logout_phone_activity_and_webhook(seeded_data, auth_client):
    anon = APIClient()

    # 1. OTP failed attempts persist in DB (no rollback bug!)
    assert anon.post("/api/v1/auth/password/forgot/", {"phone": "+998901234567"}, format="json").status_code == 200
    for _ in range(settings.OTP_MAX_ATTEMPTS):
        res = anon.post(
            "/api/v1/auth/password/verify-otp/",
            {"phone": "+998901234567", "code": "000000"},
            format="json",
        )
        assert res.status_code == 400
    otp = OTPVerification.objects.filter(phone="+998901234567").order_by("-created_at").first()
    assert otp.attempts == settings.OTP_MAX_ATTEMPTS

    # 2. Cross-user refresh token blacklisting blocked
    _, teacher_tokens = _login_client("+998901112233", "Teacher123!")
    cross_logout = auth_client.post(
        "/api/v1/auth/logout/",
        {"refresh": teacher_tokens["refresh"]},
        format="json",
    )
    assert cross_logout.status_code == 403

    # 3. Phone change requires current_password
    no_pwd = auth_client.patch(
        "/api/v1/profile/",
        {"phone": "+998909876500"},
        format="json",
    )
    assert no_pwd.status_code == 400
    assert no_pwd.data["error"]["code"] == "password_required_for_phone_change"

    # 4. Cycling lesson done -> start -> done must NOT inflate WeeklyStudyActivity; heartbeat logs exactly +1 min
    start_lp = LessonProgress.objects.filter(
        student=seeded_data["student"], status=LessonProgress.Status.START
    ).first()
    obj_before = WeeklyStudyActivity.objects.filter(
        student=seeded_data["student"], date=timezone.localdate()
    ).first()
    eff0 = (
        int(obj_before.minutes)
        if (obj_before and obj_before.minutes > 0)
        else (int(round(float(obj_before.hours) * 60)) if obj_before else 0)
    )
    auth_client.post(f"/api/v1/lessons/{start_lp.lesson_id}/progress/", {"status": "done"}, format="json")
    auth_client.post(f"/api/v1/lessons/{start_lp.lesson_id}/progress/", {"status": "start"}, format="json")
    auth_client.post(f"/api/v1/lessons/{start_lp.lesson_id}/progress/", {"status": "done"}, format="json")
    obj_after = WeeklyStudyActivity.objects.filter(
        student=seeded_data["student"], date=timezone.localdate()
    ).first()
    eff1 = (
        int(obj_after.minutes)
        if (obj_after and obj_after.minutes > 0)
        else (int(round(float(obj_after.hours) * 60)) if obj_after else 0)
    )
    assert eff1 == eff0

    hb1 = auth_client.post("/api/v1/activity/heartbeat/", {}, format="json")
    assert hb1.status_code == 200 and hb1.data["logged"] is True and hb1.data["minutes"] == eff0 + 1
    hb2 = auth_client.post("/api/v1/activity/heartbeat/", {}, format="json")
    assert hb2.status_code == 200 and hb2.data["logged"] is False and hb2.data["minutes"] == eff0 + 1

    # 5. Signed payment webhook credits balance idempotently; forged signature fails
    intent = auth_client.post(
        "/api/v1/payments/top-up/",
        {"amount_uzs": "100000.00", "method": "click"},
        format="json",
    )
    assert intent.status_code == 201
    ref_code = intent.data["id"]

    webhook_body = json.dumps(
        {
            "reference_code": ref_code,
            "external_tx_id": "CLICK-TX-001",
            "amount_uzs": "100000.00",
            "succeeded": True,
        }
    ).encode("utf-8")

    bad_sig = anon.post(
        "/api/v1/payments/webhook/click/",
        data=webhook_body,
        content_type="application/json",
        HTTP_X_PAYMENT_SIGNATURE="deadbeef",
    )
    assert bad_sig.status_code == 403

    good_sig = hmac.new(
        settings.PAYMENT_WEBHOOK_SECRET.encode("utf-8"),
        webhook_body,
        hashlib.sha256,
    ).hexdigest()
    ok_wh = anon.post(
        "/api/v1/payments/webhook/click/",
        data=webhook_body,
        content_type="application/json",
        HTTP_X_PAYMENT_SIGNATURE=good_sig,
    )
    assert ok_wh.status_code == 200
    assert ok_wh.data["status"] == "Muvaffaqiyatli"

    # Replay webhook is idempotent (balance credited only once)
    replay_wh = anon.post(
        "/api/v1/payments/webhook/click/",
        data=webhook_body,
        content_type="application/json",
        HTTP_X_PAYMENT_SIGNATURE=good_sig,
    )
    assert replay_wh.status_code == 200
    seeded_data["student"].student_profile.refresh_from_db()
    assert seeded_data["student"].student_profile.balance_uzs == 1550000


@pytest.mark.django_db(transaction=True)
@pytest.mark.asyncio
async def test_websocket_guards_edit_pin_and_error_handling(seeded_data):
    def _setup():
        _, data = _login_client("+998901234567", "Password123!")
        room = ChatRoom.objects.filter(participants=seeded_data["student"]).first()
        return data["access"], str(room.id)

    token, room_id = await sync_to_async(_setup)()
    comm = WebsocketCommunicator(
        application,
        f"/ws/chat/{room_id}/?token={token}",
        headers=[(b"origin", b"http://localhost:5173")],
    )
    connected, _ = await comm.connect()
    assert connected

    # Non-object JSON must not crash consumer
    await comm.send_to(text_data='["not", "an", "object"]')
    err1 = await comm.receive_json_from()
    assert err1["type"] == "error" and err1["code"] == "invalid_payload"

    # Non-string text must not crash consumer
    await comm.send_json_to({"type": "message.send", "text": 12345})
    err2 = await comm.receive_json_from()
    assert err2["type"] == "error" and err2["code"] == "invalid_message"

    # Send -> Edit -> Pin real-time cycle
    await comm.send_json_to({"type": "message.send", "text": "Salom ustoz!"})
    sent_evt = await comm.receive_json_from()
    assert sent_evt["type"] == "message.new"
    msg_id = sent_evt["message"]["id"]

    await comm.send_json_to({"type": "message.edit", "message_id": msg_id, "text": "Salom ustoz! (tahrirlandi)"})
    edit_evt = await comm.receive_json_from()
    assert edit_evt["type"] == "message.edit"
    assert "(tahrirlandi)" in edit_evt["message"]["text"]

    await comm.send_json_to({"type": "message.pin", "message_id": msg_id})
    pin_evt = await comm.receive_json_from()
    assert pin_evt["type"] == "message.pin"
    assert pin_evt["is_pinned"] is True

    await comm.disconnect()
    await sync_to_async(connections.close_all)()


@pytest.mark.django_db
def test_teacher_gift_coins_and_points(seeded_data, auth_client):
    student = seeded_data["student"]
    group = student.student_profile.group
    teacher_client, _ = _login_client("+998901112233", "Teacher123!")

    coins_before = student.student_profile.coins
    points_before = student.student_profile.points

    # Student cannot gift coins
    forbid = auth_client.post(
        "/api/v1/teacher/coins/",
        {"group_id": group.id, "student_id": str(student.id), "coins": 10, "points": 10},
        format="json",
    )
    assert forbid.status_code == 403

    # Zero coins and zero points rejected
    bad = teacher_client.post(
        "/api/v1/teacher/coins/",
        {"group_id": group.id, "student_id": str(student.id), "coins": 0, "points": 0},
        format="json",
    )
    assert bad.status_code == 400

    # Valid gift awards coins and points atomically
    res = teacher_client.post(
        "/api/v1/teacher/coins/",
        {
            "group_id": group.id,
            "student_id": str(student.id),
            "coins": 30,
            "points": 30,
            "reason": "Darsda faol qatnashdi",
        },
        format="json",
    )
    assert res.status_code == 201
    assert res.data["coins_awarded"] == 30
    assert res.data["points_awarded"] == 30
    assert res.data["new_coins"] == coins_before + 30
    assert res.data["new_points"] == points_before + 30

    student.student_profile.refresh_from_db()
    assert student.student_profile.coins == coins_before + 30
    assert student.student_profile.points == points_before + 30

    # History endpoint lists the gift
    hist = teacher_client.get(f"/api/v1/teacher/coins/?group_id={group.id}")
    assert hist.status_code == 200
    assert len(hist.data) >= 1
    assert hist.data[0]["amount"] == 30
    assert "Darsda faol qatnashdi" in hist.data[0]["reason"]
