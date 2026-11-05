# 18 — Email + password auth (replaces Google login)

Status: done · Area: backend · Blocked by: 04, 06, 07 · Plan: Task 18

## Goal
Replace Google login with a simple email + password login. Clients register themselves; pros are seeded with an initial password. The mobile screens are issue 12.

## Why
User decision (2026-11-05): no Google sign-in/sign-up, only login/password. Issue 03 (Google spike) is cancelled; spec, plan and issues 04, 06, 12 were amended.

## Scope
- `security.py`: `hash_password` / `verify_password` with `argon2-cffi` (new dependency, approved by the user).
- `POST /auth/register {email, password, name}`: creates a `client`, returns `{access_token, user}`. 409 if the email exists (including a seeded pro's). 422 for a malformed email or a password under 8 characters.
- `POST /auth/login {email, password}`: returns `{access_token, user}`. Unknown email and wrong password both return 401 with the same body.
- Emails are trimmed and lower-cased on write and on lookup.
- `Settings.seed_pro_password`; `seed` sets it as the seeded pros' initial password and fails if it is unset. Document it in `.env.example`.
- Remove Google leftovers: `Settings.google_client_id`, its line in `.env.example`, any compose reference.
- Update `backend/CLAUDE.md` if the layout changes.

## Acceptance criteria
- [x] Register creates a client and returns a token; the stored hash is not the clear password.
- [x] Register with an existing email, or a seeded pro's email, returns 409.
- [x] Register with a short password returns 422.
- [x] Login returns a token and the role; email matching is case-insensitive.
- [x] Wrong password and unknown email return the same 401.
- [x] A seeded pro logs in with the seed password and gets role `pro`.
- [x] `grep -ri google backend/ .env.example docker-compose.yml` finds nothing (outside `.venv` and `uv.lock`).
- [x] `uv run pytest` and `uv run ruff check .` pass.

## Out of scope
Mobile screens (issue 12), password reset, email verification, rate limiting, Google login, dev-login bypass.
