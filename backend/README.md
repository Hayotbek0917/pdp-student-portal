# PDP Student Portal Backend

REST and WebSocket backend for the PDP Student Portal built with Django 5, DRF, PostgreSQL, and Channels.

## Stack

- **API**: Django 5.1, Django REST Framework, SimpleJWT, `drf-spectacular`
- **Database**: PostgreSQL 16 (window functions, row-level locking, check/unique constraints)
- **Realtime**: Django Channels + Redis (`daphne` ASGI)
- **Tooling**: `uv`, `pytest-django`, `pytest-asyncio`, `ruff`

## Setup

```bash
cd backend
cp .env.example .env
uv venv .venv --python 3.12
uv pip install --python .venv/bin/python -r requirements.txt

.venv/bin/python manage.py migrate
.venv/bin/python manage.py seed_student_portal
.venv/bin/daphne -b 0.0.0.0 -p 8000 config.asgi:application
```

Using Docker Compose:

```bash
cd backend
cp .env.example .env
docker compose up --build
```

## Endpoints & Docs

- Swagger UI: `/api/docs/`
- ReDoc: `/api/redoc/`
- OpenAPI Schema: `/api/schema/`
- Health Check: `/api/v1/health/`
- Chat WebSocket: `ws://<host>/ws/chat/<room_id>/?token=<access_token>`
- Notifications WebSocket: `ws://<host>/ws/notifications/?token=<access_token>`

## Seed Accounts

- Student: `+998901234567` / `Password123!`
- Support Teacher: `+998902223344` / `Support123!`
- Main Teacher: `+998901112233` / `Teacher123!`

## Checks

```bash
cd backend
.venv/bin/ruff check .
.venv/bin/python manage.py spectacular --validate --fail-on-warn
.venv/bin/pytest -v
```

<!-- Git Flow test -->
