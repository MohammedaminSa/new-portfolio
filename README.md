# Mohammedamin Sadik — Full-Stack Portfolio & Admin CMS

A cleanly separated full-stack portfolio built with a **React + TypeScript + Tailwind CSS** frontend, a **Go + Gin** REST API backend, and **PostgreSQL** (works directly with **Supabase Postgres**).

## Project Structure

```text
Portfolio/
├── frontend/              # React 18 + Vite + TypeScript + Tailwind CSS v4
│   ├── public/            # Static assets (favicon.svg)
│   └── src/
│       ├── api/           # Typed API client (/api/*)
│       ├── components/    # Public portfolio sections + /admin editor components
│       ├── context/       # PortfolioContext (live data + fallback) & AuthContext
│       ├── data/          # TypeScript types & static fallback snapshot
│       ├── pages/         # HomePage.tsx & AdminPage.tsx
│       └── App.tsx        # Client routing (/ and /admin)
├── backend/               # Go + Gin + pgx/v5 + JWT + bcrypt REST API
│   ├── cmd/
│   │   ├── api/           # HTTP API server entrypoint (:8080)
│   │   └── seed/          # Idempotent migration + seed CLI
│   ├── internal/
│   │   ├── auth/          # HS256 JWT & bcrypt password helpers
│   │   ├── config/        # Environment variable loader
│   │   ├── db/            # pgxpool connection + embedded 001_init.sql migration
│   │   ├── handlers/      # HTTP route handlers
│   │   ├── middleware/    # RequireAuth (JWT cookie / Bearer) & CORS
│   │   ├── models/        # Shared Go domain structs
│   │   └── repository/    # Parameterized SQL queries & reorder transactions
│   ├── .env.example       # Environment variable template
│   ├── Dockerfile         # Multi-stage production Go build
│   └── go.mod
├── docker-compose.yml     # Optional local PostgreSQL 16 container
├── .gitignore
└── README.md
```

---

## Database Setup (Supabase PostgreSQL — Recommended)

Because **Supabase is backed by PostgreSQL**, it plugs directly into the Go backend with no code changes:

1. Create a new Supabase project at [supabase.com](https://supabase.com).
2. In your project dashboard, open **Connect** (or **Project Settings → Database**) and copy the **Session pooler** or **Direct connection** PostgreSQL URI (append `?sslmode=require` if not already present).
3. Copy `backend/.env.example` to `backend/.env` and fill in:
   - `DATABASE_URL` — your Supabase PostgreSQL URI
   - `JWT_SECRET` — generate with `openssl rand -hex 32`
   - `ADMIN_EMAIL` — your admin login email
   - `ADMIN_PASSWORD` — strong password (minimum 8 characters)

> **Security note:** Never commit `backend/.env` or paste real database passwords into public repos.

*(If you ever prefer a local database instead of Supabase, run `docker compose up -d` and keep the default local `DATABASE_URL` in `backend/.env.example`.)*

---

## Running Locally

### 1. Start the Backend (`backend/`)

```bash
cd backend
go mod tidy
go run ./cmd/seed    # runs 001_init.sql & seeds your initial admin + portfolio data
go run ./cmd/api     # starts API on http://localhost:8080
```

### 2. Start the Frontend (`frontend/`)

In a second terminal:

```bash
cd frontend
npm install          # only needed the first time
npm run dev          # starts UI on http://localhost:5173
```

Vite automatically proxies `/api/*` requests to `http://localhost:8080`.

- **Public portfolio:** `http://localhost:5173/`
- **Admin CMS:** `http://localhost:5173/admin` (also linked discreetly in the footer)

---

## API Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server health check |
| `GET` | `/api/portfolio` | Public | Full snapshot (`profile`, `projects`, `skillGroups`, `principles`) |
| `POST` | `/api/auth/login` | Public | Verify password (`bcrypt`), issue `HttpOnly` JWT cookie |
| `POST` | `/api/auth/logout` | Public | Clear session cookie |
| `GET` | `/api/auth/me` | Required | Current authenticated admin |
| `PUT` | `/api/auth/password` | Required | Change admin password |
| `PUT` | `/api/admin/profile` | Required | Update profile, links, ledger, and About copy |
| `GET/POST/PUT/DELETE` | `/api/admin/projects` | Required | Manage projects (`PATCH /reorder` to reorder) |
| `GET/POST/PUT/DELETE` | `/api/admin/skills` | Required | Manage skill categories (`PATCH /reorder` to reorder) |
| `GET/POST/PUT/DELETE` | `/api/admin/principles` | Required | Manage engineering principles (`PATCH /reorder` to reorder) |

---

## Production Build

```bash
# Frontend
cd frontend && npm run build

# Backend
cd backend && go build -o bin/api ./cmd/api && go build -o bin/seed ./cmd/seed
```

When deploying frontend and backend on different origins, set `VITE_API_BASE_URL` for the frontend build and configure `CORS_ALLOWED_ORIGINS` and `APP_ENV=production` on the backend.
