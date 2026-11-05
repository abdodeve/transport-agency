# backend

FastAPI + SQLModel + Alembic. Python managed with uv; lint with ruff. Root rules in `../CLAUDE.md` also apply. These are the planned conventions; adjust this file when the first issues set the real structure.

## Layout
- `app/main.py` app and router registration; `config.py` settings (`get_settings()`); `db.py` (`get_session` dependency)
- `app/models.py` tables and enums; `schemas.py` API models; `security.py` JWT; `deps.py` `current_user`, `require_pro`
- `app/phone.py` `normalize_phone`; `seed.py` seed script
- `app/routers/` `auth`, `agencies`, `shipments`, `scan`
- `app/services/` `transitions.py` (all status changes), `notifier.py` (push, email)
- `tests/` with `conftest.py` fixtures `session` (in-memory SQLite) and `client` (TestClient, `get_session` overridden)

## Conventions
- Routers stay thin; business rules live in `services/`.
- Raise `TransitionError(status_code)` from services; routers map it to HTTP.
- Authentication is a dependency (`current_user`, `require_pro`). Tests create users and tokens directly; passwords are hashed with argon2 (`hash_password`, `verify_password`).
- Notifier is a dependency; tests use a fake. Notification failures are logged and never fail a request.
- Dates are calendar dates compared in UTC.
- Tokens (`pickup_token`, `handover_token`) are opaque and unguessable (`secrets.token_urlsafe`).
- Visibility: `pickup_token` only to the sender, `handover_token` only to the recipient.

## Tests
- Test first. Name tests as behaviours (`test_pickup_twice_returns_409`).
- Run `uv run pytest` and `uv run ruff check .` before finishing any issue.
- Tests run on SQLite; never depend on Postgres-only features.
