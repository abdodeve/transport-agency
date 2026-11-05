# transport-agency

MVP for tracking parcels between transport agencies. A sender registers a parcel and gets a QR code. Agency staff scan it at pickup, arrival and handover. The recipient follows the parcel and collects it with a QR code. The app is in French.

**Status:** design, plan and issues are written; implementation has not started.

## How it works
Statuses: `created → picked_up → in_transit → available_at_agency → delivered` (or `cancelled`).
1. The sender picks an origin agency, a destination city and agency, and a dated departure, then enters the recipient (name, phone, optional email) and shows the QR code.
2. The pro at the origin scans it and enters price and weight (ticking "client verified" the first time).
3. The parcel becomes `in_transit` automatically on the departure date.
4. The pro at the destination scans it on arrival; the recipient is notified and gets a pickup QR code.
5. The pro scans the recipient's QR code and hands over the parcel.

## Repository
- `backend/`: FastAPI, SQLModel, Alembic (SQLite for dev, Postgres for production)
- `mobile/`: Expo, React Native, TypeScript
- `docs/superpowers/specs/`: design; `docs/superpowers/plans/`: implementation plan
- `docs/issues/`: one file per unit of work, with the order in `docs/issues/README.md`
- `colis-tracking-agency-specs.pdf`: original requirements (French)

## Working on it
Development is spec-driven with Claude Code, one issue at a time:

```
/transport-issue issue-1
```

Read `CLAUDE.md` for the project rules.

## Setup and running
Commands are filled in as issues land (issue 17 completes this section).

- Prerequisites: Python with [uv](https://docs.astral.sh/uv/), Node.js, Docker, the Expo Go app (or a development build, see issue 03).
- Environment: copy `.env.example` to `.env` (created by issue 01).
- Backend: `cd backend && uv run pytest`, `uv run python -m app.seed`
- Local stack: `docker compose up --build`
- Mobile: `cd mobile && npx expo start`
