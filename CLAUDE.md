# transport-agency

MVP for tracking parcels between transport agencies: a sender registers a parcel (QR code), agency pros scan it at pickup, arrival and handover, the recipient follows it and collects it. Monorepo: `backend/` (FastAPI) and `mobile/` (Expo / React Native). UI is French only.

## Source of truth (read before coding)
- Spec: `docs/superpowers/specs/2026-11-05-transport-agency-mvp-design.md`
- Plan (signatures, interfaces, tests per task): `docs/superpowers/plans/2026-11-05-transport-agency-mvp.md`
- Issues: `docs/issues/NN-*.md`, index and order in `docs/issues/README.md`
- Original requirements: `colis-tracking-agency-specs.pdf`

If code and spec disagree, stop and ask. When a decision changes, update the spec and plan too.

## Workflow
- Work one issue at a time with `/transport-issue issue-N`. Do not start the next issue.
- Test first (superpowers:test-driven-development); verify before claiming done (superpowers:verification-before-completion).
- Code scanning: use the graphify skill (`/graphify`) whenever you need to explore or scan the code, instead of reading files blindly. After any code modification, update the graph (`graphify update .`) before finishing. The graph lives in `graphify-out/`.
- Do not commit, push or create branches unless asked.
- Do not add dependencies the plan does not name without asking.

## Commands
- Backend (from `backend/`): `uv run pytest`, `uv run ruff check .`, `uv run alembic upgrade head`, `uv run python -m app.seed`
- Mobile (from `mobile/`): `npx jest`, `npx tsc --noEmit`, `npx expo start`
- Local stack: `docker compose up --build` (Postgres + API)

These commands exist only once issues 01 and 02 are done.

## Rules that must not be broken
- All user-visible text is French and lives in `mobile/src/i18n/fr.ts`. No i18n library.
- Phone numbers always go through `normalize_phone` (E.164, default region France).
- Every shipment status change goes through `backend/app/services/transitions.py`; never set `status` elsewhere.
- Statuses: `created, picked_up, in_transit, available_at_agency, delivered, cancelled`.
- A parcel travels with one agency: origin and destination locations belong to the route's agency.
- A pro belongs to exactly one `AgencyLocation`.
- Schema changes go through Alembic (batch mode, works on SQLite and Postgres). No `create_all` outside tests.
- Login is email + password only (argon2 hashes, `POST /auth/register` for clients, pros seeded). No Google login, no dev-login.
- Never commit secrets; use `.env` (see `.env.example`).

## Out of scope for the MVP
Maps and geolocation, favourite recipients, WhatsApp, payments, admin UI, OTP, store builds, schedulers and queues.
