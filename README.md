# PDP Student Portal

PDP Academy uchun **Student** va **Teacher** panellarini bog‘lovchi full-stack loyiha (REST API + real-time WebSocket).

---

## Texnologiyalar (Stack)

- **Backend (`backend/`):** Python 3.12, Django 5.1, Django REST Framework, SimpleJWT, `drf-spectacular` (Swagger/OpenAPI), Django Channels + Redis (`daphne` ASGI), PostgreSQL 16, `pytest`, `ruff`
- **Frontend (`frontend/`):** React 19, TypeScript, Vite, Tailwind CSS 4, `@tanstack/react-query` v5, Zustand, Axios, `i18next`, Framer Motion / Motion
- **Konteynerizatsiya:** Docker & Docker Compose (`postgres:16-alpine`, `redis:7-alpine`, `backend`)

---

## Loyiha strukturasi

```text
pdp-student-portal/
├── backend/
│   ├── apps/                # Django app'lar (users, academics, assessments, gamification, content, finance, communication, core)
│   ├── config/              # settings (base, local, production, test), urls, asgi
│   ├── .env.example         # Environment o'zgaruvchilar shabloni (GitHub'ga yuklanadi)
│   ├── .env                 # Haqiqiy maxfiy sozlamalar (GitHub'ga yuklanmaydi!)
│   ├── Dockerfile
│   ├── docker-compose.yml   # PostgreSQL 16 + Redis 7 + Django/Daphne ASGI
│   ├── requirements.txt
│   └── manage.py
├── frontend/
│   ├── src/                 # React sahifalar, widgets, features, shared (api, queryKeys, i18n, store)
│   ├── vite.config.ts       # /api, /ws, /media, /admin -> http://127.0.0.1:8000 proxy
│   └── package.json
├── .gitignore
└── README.md
```

---

## Kerakli dasturlar

Loyihani ishga tushirish uchun kompyuteringizda quyidagilar bo‘lishi kerak:

- **Git** — kodni yuklab olish uchun
- **Node.js 20+** va **npm** — frontend uchun ([nodejs.org](https://nodejs.org/))
- **Docker Desktop** — Docker usuli uchun ([docker.com](https://www.docker.com/products/docker-desktop/))
- *(Ixtiyoriy — agar Docker'siz ishlatmoqchi bo‘lsangiz)* **Python 3.12**, **PostgreSQL 16**, **Redis 7**, va **`uv`**

---

## 1-usul: Docker bilan ishga tushirish (boshidan, tavsiya etiladi)

Bu usulda PostgreSQL, Redis va Backend avtomatik tarzda bitta buyruq bilan ishga tushadi.

### 1-qadam: Docker'ni o‘rnatish

- **macOS (Apple Silicon / Intel):**
  1. [Docker Desktop](https://www.docker.com/products/docker-desktop/) ni yuklab oling (M1/M2/M3/M4 uchun *Apple Silicon*, eski Mac uchun *Intel*).
  2. `.dmg` faylni oching va **Docker** ilovasini **Applications** papkasiga tortib tashlang.
  3. **Docker Desktop** ilovasini ishga tushiring va yuqori panelda kit ikonkasida *"Engine running"* (yashil) bo‘lguncha kuting.

- **Windows 10/11:**
  1. Avval terminalda (PowerShell — Administrator sifatida) WSL2 ni o‘rnating:
     ```powershell
     wsl --install
     ```
     Kompyuterni qayta ishga tushiring.
  2. [Docker Desktop for Windows](https://www.docker.com/products/docker-desktop/) ni yuklab olib o‘rnating (*Use WSL 2 instead of Hyper-V* belgilangan bo‘lsin).
  3. **Docker Desktop** ni ochib, *Engine running* bo‘lguncha kuting.

- **Linux (Ubuntu / Debian):**
  ```bash
  curl -fsSL https://get.docker.com | sh
  sudo usermod -aG docker $USER
  newgrp docker
  ```

### 2-qadam: Docker ishlayotganini tekshirish

Terminalda quyidagi buyruqlarni yozing:

```bash
docker --version
docker compose version
docker info
```

Xatolik chiqmasdan versiyalar chiqsa — Docker tayyor.

### 3-qadam: Loyihani yuklab olish

```bash
git clone https://github.com/Hayotbek0917/pdp-student-portal.git
cd pdp-student-portal
```

### 4-qadam: `backend/.env` faylini yaratish

> **Muhim:** `docker-compose.yml` fayli `backend/.env` faylini o‘qiydi. Bu faylsiz konteyner ishga tushmaydi!

**macOS / Linux:**
```bash
cd backend
cp .env.example .env
```

**Windows (PowerShell):**
```powershell
cd backend
Copy-Item .env.example .env
```

Endi `backend/.env` faylini ochib, kamida quyidagi 2 ta qiymatni o‘zgartiring:

1. `DJANGO_SECRET_KEY` — tasodifiy uzun kalit yozing. Generatsiya qilish uchun:
   ```bash
   python3 -c "import secrets; print(secrets.token_urlsafe(48))"
   ```
   *(Agar Python o‘rnatilmagan bo‘lsa, `openssl rand -base64 48` yoki shunga o‘xshash 50+ belgili random satr yozing.)*
2. `POSTGRES_PASSWORD` — o‘zingiz xohlagan lokal parol yozing (masalan, `postgres` yoki murakkabroq parol).

> Eslatma: Docker ichida `POSTGRES_HOST=postgres`, `REDIS_URL=redis://redis:6379/0`, `CHANNEL_REDIS_URL=redis://redis:6379/1` qiymatlarini `docker-compose.yml` **o‘zi avtomatik** almashtiradi. Ularni `.env` da qo‘lda o‘zgartirishingiz shart emas.

### 5-qadam: Backend, PostgreSQL va Redis'ni Docker'da ishga tushirish

`backend/` papkasining ichida turgan holda yozing:

```bash
docker compose up --build
```

Bu buyruq nimalarni avtomatik bajaradi:
1. `pdp_portal_postgres` (PostgreSQL 16) konteynerini ko‘taradi (`5432`-port).
2. `pdp_portal_redis` (Redis 7) konteynerini ko‘taradi (`6379`-port).
3. Ikkalasi tayyor (*healthy*) bo‘lishini kutadi.
4. `pdp_portal_backend` image'ini build qiladi.
5. `python manage.py migrate` — bazadagi barcha jadvallarni yaratadi.
6. `python manage.py seed_student_portal` — demo/boshlang‘ich ma'lumotlarni yuklaydi (faqat `RUN_SEED=true` bo‘lganda, default `true`).
7. `daphne -b 0.0.0.0 -p 8000 config.asgi:application` — REST + WebSocket serverini `http://localhost:8000` da ishga tushiradi.

Agar terminalni band qilmasdan **background** da ishlatmoqchi bo‘lsangiz:

```bash
docker compose up --build -d
```

Seed ma'lumotlarsiz (bo‘sh baza bilan) ishga tushirish uchun:

```bash
RUN_SEED=false docker compose up --build
```

**Windows (PowerShell):**
```powershell
$env:RUN_SEED="false"; docker compose up --build
```

Ishlayotganini tekshirish:
```bash
docker compose ps
curl http://localhost:8000/api/v1/health/
```

### 6-qadam: Frontend'ni ishga tushirish

**Yangi terminal** oching, loyiha ildizidan (`pdp-student-portal/`) `frontend` papkasiga kiring:

```bash
cd frontend
npm install
npm run dev
```

Brauzerda oching: **http://localhost:5173**

> `frontend/vite.config.ts` barcha `/api`, `/ws`, `/media` va `/admin` so‘rovlarni avtomatik ravishda `http://127.0.0.1:8000` ga yo‘naltiradi (proxy).

---

## Docker uchun foydali buyruqlar

Barchasi `backend/` papkasi ichida bajariladi:

```bash
# Konteynerlar holatini ko'rish
docker compose ps

# Backend loglarini real-time ko'rish
docker compose logs -f backend

# Hamma servislar logini ko'rish
docker compose logs -f

# Konteynerlarni to'xtatish (bazadagi ma'lumotlar saqlanadi)
docker compose down

# Konteynerlarni va PostgreSQL/Redis volume'larini TO'LIQ o'chirib tozalash (DIQQAT: hamma DB ma'lumot o'chadi!)
docker compose down -v

# Faqat backendni qayta ishga tushirish
docker compose restart backend

# Kod/kutubxona o'zgargandan keyin qayta build qilish
docker compose up --build -d

# Docker ichida yangi migratsiya yaratish va qo'llash
docker compose exec backend python manage.py makemigrations
docker compose exec backend python manage.py migrate

# Seed buyrug'ini qayta ishlatish
docker compose exec backend python manage.py seed_student_portal

# Django admin superuser yaratish
docker compose exec backend python manage.py createsuperuser

# Django shell ochish
docker compose exec backend python manage.py shell

# Backend testlarini Docker ichida ishga tushirish
docker compose exec backend pytest -v

# PostgreSQL psql konsoliga kirish
docker compose exec postgres psql -U postgres -d pdp_student_portal

# Redis CLI ga kirish
docker compose exec redis redis-cli
```

---

## 2-usul: Docker'siz (lokal) ishga tushirish

### 1-qadam: PostgreSQL 16 va Redis 7 ni ishga tushirish

**macOS (Homebrew):**
```bash
brew install postgresql@16 redis
brew services start postgresql@16
brew services start redis
createdb pdp_student_portal
```

**Ubuntu / Debian:**
```bash
sudo apt update
sudo apt install -y postgresql redis-server
sudo systemctl enable --now postgresql redis-server
sudo -u postgres createdb pdp_student_portal
```

**Windows:**
- PostgreSQL 16 ni [postgresql.org](https://www.postgresql.org/download/windows/) dan o‘rnating va `pgAdmin` yoki `createdb` bilan `pdp_student_portal` bazasini yarating.
- Redis o‘rnatilmagan bo‘lsa, `backend/.env` da `USE_INMEMORY_CHANNELS=True` qilib vaqtincha xotirada ishlatishingiz mumkin.

### 2-qadam: `backend/.env` ni sozlash

```bash
cd backend
cp .env.example .env
```

`backend/.env` ichida quyidagilarni to‘ldiring:
- `DJANGO_SECRET_KEY` — uzun random kalit
- `POSTGRES_DB=pdp_student_portal`
- `POSTGRES_USER=postgres`
- `POSTGRES_PASSWORD=<sizning_lokal_postgres_parolingiz>`
- `POSTGRES_HOST=127.0.0.1`
- `POSTGRES_PORT=5432`
- `REDIS_URL=redis://127.0.0.1:6379/0`
- `CHANNEL_REDIS_URL=redis://127.0.0.1:6379/1`

### 3-qadam: Python virtual muhit va paketlarni o‘rnatish

**Variant A — `uv` bilan (tezroq, tavsiya etiladi):**
```bash
cd backend
uv venv .venv --python 3.12
uv pip install --python .venv/bin/python -r requirements.txt
```

**Variant B — standart `venv` bilan:**
```bash
cd backend
python3.12 -m venv .venv
source .venv/bin/activate        # Windows PowerShell: .venv\Scripts\Activate.ps1
pip install --upgrade pip
pip install -r requirements.txt
```

### 4-qadam: Migratsiya, Seed va Backend server

```bash
cd backend

# Migratsiyalarni qo'llash
.venv/bin/python manage.py migrate

# Demo ma'lumotlarni yuklash
.venv/bin/python manage.py seed_student_portal

# Serverni ishga tushirish (REST + WebSocket qo'llab-quvvatlaydi!)
.venv/bin/daphne -b 0.0.0.0 -p 8000 config.asgi:application
```

*(Windows'da `.venv/bin/...` o‘rniga `.venv\Scripts\...` yozing.)*

> Eslatma: WebSocket (chat va notification'lar) ishlashi uchun `manage.py runserver` emas, **`daphne`** dan foydalaning.

### 5-qadam: Frontend'ni ishga tushirish

**Yangi terminalda:**
```bash
cd frontend
npm install
npm run dev
```

Brauzerda oching: **http://localhost:5173**

---

## Muhim URL manzillar

| Xizmat | Manzil |
| :--- | :--- |
| **Frontend (React/Vite)** | http://localhost:5173 |
| **Backend API (v1)** | http://localhost:8000/api/v1/ |
| **Health Check** | http://localhost:8000/api/v1/health/ |
| **Swagger UI** *(faqat `DEBUG=True` / `ENABLE_SWAGGER=True`)* | http://localhost:8000/api/docs/ |
| **ReDoc** | http://localhost:8000/api/redoc/ |
| **OpenAPI Schema** | http://localhost:8000/api/schema/ |
| **Django Admin** | http://localhost:8000/admin/ |
| **Chat WebSocket** | `ws://localhost:8000/ws/chat/<room_id>/?token=<access_token>` |
| **Notifications WebSocket** | `ws://localhost:8000/ws/notifications/?token=<access_token>` |

> Production muhitida (`config.settings.production`) `DJANGO_DEBUG=False` va `ENABLE_SWAGGER=False` qilingan — API dokumentatsiya tashqi foydalanuvchilarga yopiq.

---

## Seed (demo) akkauntlar

`python manage.py seed_student_portal` buyrug‘i quyidagi asosiy lokal test akkauntlarini yaratadi:

| Rol | Telefon raqam | Parol |
| :--- | :--- | :--- |
| **Student** | `+998901234567` | `Password123!` |
| **Main Teacher** | `+998901112233` | `Teacher123!` |
| **Support Teacher** | `+998902223344` | `Support123!` |

*(Faqat lokal ishlab chiqish va test uchun!)*

---

## Tekshiruvlar, Lint va Testlar

### Backend
```bash
cd backend
.venv/bin/python manage.py check
.venv/bin/python manage.py makemigrations --check --dry-run
.venv/bin/ruff check .
.venv/bin/python manage.py spectacular --validate --fail-on-warn
.venv/bin/pytest -v
```

### Frontend
```bash
cd frontend
npm run lint
npx tsc --noEmit -p tsconfig.app.json
npm run build
npm run preview
```

---

## Xavfsizlik va `.env` qoidalari

- `backend/.env` fayli `.gitignore` ga qo‘shilgan — uni **HECH QACHON** GitHub'ga yuklamang.
- Yangi muhit o‘zgaruvchisi qo‘shsangiz, qiymatini `.env` ga, namunasini va izohini esa `backend/.env.example` ga yozing (`[MAXFIY - GitHub'ga yuklamang!]`).
- Commit va push qilishdan oldin doim `git status` bilan yangi yaratilgan fayllar qolib ketmaganini va maxfiy fayllar qo‘shilmaganini tekshiring:
  ```bash
  git status
  ```

---

## Tez-tez uchraydigan muammolar (Troubleshooting)

1. **`env file .../backend/.env not found`**
   - `backend/` ichida `.env` yaratilmagan. `cd backend && cp .env.example .env` ni bajarib, `DJANGO_SECRET_KEY` va `POSTGRES_PASSWORD` ni to‘ldiring.

2. **`Cannot connect to the Docker daemon`**
   - Docker Desktop ishga tushirilmagan. Ilovani ochib *Engine running* bo‘lguncha kuting.

3. **`port is already allocated` (`5432`, `6379`, `8000`)**
   - Lokal PostgreSQL/Redis yoki eski `runserver`/`daphne` portni band qilib turibdi.
   - macOS/Linux'da band qilgan jarayonni ko‘rish:
     ```bash
     lsof -i :8000
     lsof -i :5432
     lsof -i :6379
     ```
   - Lokal Postgres/Redis'ni vaqtincha to‘xtatish (macOS):
     ```bash
     brew services stop postgresql@16
     brew services stop redis
     ```

4. **Frontend'da `/api/v1/...` 404 yoki 500 bermoqda**
   - Port `8000` da eski/boshqa loyihaning backend'i ishlab turgan bo‘lishi mumkin. Uni to‘xtatib, joriy `backend/` dan qayta ishga tushiring (`docker compose up --build` yoki `daphne`).

5. **Docker (Linux) da `media/` yoki `staticfiles/` ga yozishda `PermissionError`**
   - `Dockerfile` da konteyner `appuser` foydalanuvchisidan ishlaydi. Papka egasini tekshiring yoki `mkdir -p backend/media backend/staticfiles && chmod -R u+rwX backend/media backend/staticfiles` qiling.

6. **Docker'da bazani noldan tozalab qayta ko‘tarish kerak**
   ```bash
   cd backend
   docker compose down -v
   docker compose up --build
   ```

7. **Vercel'da frontend build `failure` bo‘ldi**
   - Odatda lokalda yaratilgan yangi `.ts/.tsx` fayllar `git add` qilinmay qolib ketganda yuz beradi (`Cannot find module ...`). `git status` da `??` (untracked) fayllar borligini tekshirib, hammasini commit & push qiling.

8. **Login parol to‘g‘ri, lekin eski user ma'lumotlari ko‘rinyapti**
   - Brauzer `localStorage` ni tozalang yoki logout qilib qayta kiring (logout/login vaqtida React Query keshi avtomatik tozalanadi).
