"""Integration tests across Student Portal domains (Dashboard, Academics, Gamification, Shop, Finance, Content)."""

from datetime import timedelta

import pytest
from django.utils import timezone
from rest_framework.test import APIClient

from apps.content.models import Event
from apps.gamification.models import MiniGame, ShopProduct


@pytest.mark.django_db
def test_dashboard_localization_and_contract(auth_client):
    res_en = auth_client.get("/api/v1/dashboard/?lang=en")
    assert res_en.status_code == 200
    data = res_en.data
    assert data["name"] == "Azizbek Karimov"
    assert data["stats"]["coins"] == 2450
    assert len(data["weeklyActivity"]) == 7
    assert any(s["title"] == "Trial Interview" for s in data["services"])

    res_uz = auth_client.get("/api/v1/dashboard/?lang=uz")
    assert res_uz.status_code == 200
    assert any(s["title"] == "Sinov suhbati" for s in res_uz.data["services"])


@pytest.mark.django_db
def test_booking_slot_prevents_double_booking(auth_client, seeded_data):
    target_date = (timezone.localdate() + timedelta(days=5)).isoformat()
    res = auth_client.post(
        "/api/v1/lesson-bookings/",
        {"date": target_date, "time_slot": "15:00", "topic": "DRF Serializers"},
        format="json",
    )
    assert res.status_code == 201

    # Peer student attempts to book the exact same slot -> 409 Conflict
    peer_client = APIClient()
    peer_login = peer_client.post(
        "/api/v1/auth/login/",
        {"phone": "+998903334455", "password": "Password123!"},
        format="json",
    )
    peer_client.credentials(HTTP_AUTHORIZATION=f"Bearer {peer_login.data['access']}")
    conflict_res = peer_client.post(
        "/api/v1/lesson-bookings/",
        {"date": target_date, "time_slot": "15:00", "topic": "Overlap"},
        format="json",
    )
    assert conflict_res.status_code == 409
    assert conflict_res.data["error"]["code"] == "booking_slot_taken"


@pytest.mark.django_db
def test_mini_game_reward_and_shop_purchase(auth_client):
    game = MiniGame.objects.first()
    play_res = auth_client.post(f"/api/v1/coins/games/{game.id}/play/")
    assert play_res.status_code == 200
    assert play_res.data["new_coin_balance"] == 2450 + game.reward_coins

    # Affordable product succeeds
    affordable = ShopProduct.objects.filter(price_coins__lte=2450).first()
    initial_stock = affordable.stock
    order_res = auth_client.post(
        "/api/v1/shop/orders/",
        {
            "product_id": affordable.id,
            "size": "L",
            "branch": "PDP Academy — Chilonzor filiali",
            "phone": "90 123 45 67",
            "comment": "Rahmat!",
        },
        format="json",
    )
    assert order_res.status_code == 201
    affordable.refresh_from_db()
    assert affordable.stock == initial_stock - 1

    # Too expensive product fails cleanly
    expensive = ShopProduct.objects.filter(price_coins__gt=3000).first()
    fail_res = auth_client.post(
        "/api/v1/shop/orders/",
        {
            "product_id": expensive.id,
            "size": "M",
            "branch": "PDP Academy — Sergeli filiali",
            "phone": "+998901234567",
        },
        format="json",
    )
    assert fail_res.status_code == 400
    assert fail_res.data["error"]["code"] == "insufficient_balance"


@pytest.mark.django_db
def test_leaderboard_vacancies_events_payments_and_support(auth_client):
    # Leaderboard scopes
    for scope in ("my", "all", "filial"):
        lb = auth_client.get(f"/api/v1/rating/?scope={scope}")
        assert lb.status_code == 200
        assert "top_3" in lb.data and "my_rank" in lb.data

    # Infinite-scroll Vacancies pagination
    vac_p1 = auth_client.get("/api/v1/vacancies/?page=1&page_size=5")
    assert vac_p1.status_code == 200
    assert vac_p1.data["has_more"] is True
    assert len(vac_p1.data["results"]) == 5

    # Event registration + duplicate check
    event = Event.objects.first()
    ev_res = auth_client.post(f"/api/v1/events/{event.id}/register/")
    assert ev_res.status_code == 201
    dup_res = auth_client.post(f"/api/v1/events/{event.id}/register/")
    assert dup_res.status_code == 409

    # Wallet top-up creates PENDING intent; balance is NOT credited until verified webhook
    topup_res = auth_client.post(
        "/api/v1/payments/top-up/",
        {"amount_uzs": 250000, "method": "payme"},
        format="json",
    )
    assert topup_res.status_code == 201
    assert topup_res.data["status"] == "Kutilmoqda"
    pay_overview = auth_client.get("/api/v1/payments/")
    assert pay_overview.data["balance_uzs"] == 1450000

    # Support modal ticket
    ticket_res = auth_client.post(
        "/api/v1/support/tickets/",
        {"topic": "suggestion", "message": "Dark mode uchun rahmat!"},
        format="json",
    )
    assert ticket_res.status_code == 201

    # Global search
    search_res = auth_client.get("/api/v1/search/?q=React")
    assert search_res.status_code == 200
    assert len(search_res.data["lessons"]) >= 1
