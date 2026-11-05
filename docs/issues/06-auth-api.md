# 06 — Auth core (JWT, current user, phone, push token)

Status: done · Area: backend · Blocked by: 04, 05 · Plan: Task 6

## Goal
JWT with role, the current-user dependencies, phone step and push-token storage. Login and registration are issue 18.

## Scope
- `security.py`: `create_token(user)`, `decode_token(token)` (claims `sub`, `role`).
- `deps.py`: `current_user`, `require_pro`.
- Endpoints: `GET /me`, `PUT /me/phone`, `PUT /me/push-token`.
- Tests create users and tokens directly with `create_token` (no login endpoint yet).

## Acceptance criteria
- [x] `GET /me` with a valid token returns the user; `require_pro` lets a pro token through and returns 403 for a client token.
- [x] `PUT /me/phone` with `"06 12 34 56 78"` stores `+33612345678`; invalid phone returns 422.
- [x] `GET /me` without a token returns 401.

## Out of scope
Login and registration (issue 18), mobile screens (issue 12). No Google login, no dev-login.
