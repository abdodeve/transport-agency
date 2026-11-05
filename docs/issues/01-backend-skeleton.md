# 01 — Backend skeleton, Alembic, Docker, CI

Status: done · Area: backend · Blocked by: none · Plan: Task 1

## Goal
A running FastAPI app with config, DB session, Alembic baseline (batch mode), Docker Compose (Postgres + API) and a CI job, so every later issue runs under CI.

## Scope
- `git init` and `.gitignore`.
- `backend/` with uv, ruff, pytest; `GET /health`.
- `Settings`: `database_url`, `jwt_secret`, `env`, `google_client_id`, `default_phone_region="FR"`, `resend_api_key`.
- Alembic configured from `DATABASE_URL`, `render_as_batch=True`.
- `Dockerfile` (migrate then serve), `docker-compose.yml` (`db`, `api`), `.env.example`.
- `.github/workflows/ci.yml` with a path-filtered backend job (ruff + pytest).

## Acceptance criteria
- [x] `test_health_returns_ok` passes.
- [x] `uv run ruff check .` is clean.
- [x] `docker compose up --build` then `curl localhost:8000/health` returns `{"status":"ok"}`.
- [x] CI workflow file exists and is path-filtered to `backend/**`.

## Out of scope
Models, auth, any business endpoint.
