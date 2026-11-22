# transport-agency

MVP for tracking parcels between transport agencies. A sender registers a parcel and gets a QR code. Agency staff scan it at pickup, arrival and handover. The recipient follows the parcel and collects it with a QR code. The app UI is in French only.

**Status:** backend and mobile app are implemented (issues 01 to 16). The deployment config and this README (issue 17) are written, but the Render deployment and the two-phone end-to-end check have not been run yet (see "End-to-end check").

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
- `render.yaml`: Render Blueprint for the API
- `docs/superpowers/specs/`: design; `docs/superpowers/plans/`: implementation plan
- `docs/issues/`: one file per unit of work, with the order in `docs/issues/README.md`
- `colis-tracking-agency-specs.pdf`: original requirements (French)

Development is spec-driven with Claude Code, one issue at a time (`/transport-issue issue-N`). Read `AGENTS.md` for the project rules.

## Prerequisites
[uv](https://docs.astral.sh/uv/), Node.js, Docker (optional), and the Expo Go app on your phone.

## Local setup

### Backend (SQLite, no Docker)
Settings are read from environment variables or from a `.env` in the current directory.
```
cd backend
uv sync
uv run alembic upgrade head
SEED_PRO_PASSWORD=choose-a-password uv run python -m app.seed
uv run python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
Check: `http://localhost:8000/health` returns `{"status":"ok"}`. You can also copy `.env.example` to `backend/.env` and fill it in instead of passing variables inline. Seeded pros: `pro.paris@example.com` (Paris) and `pro.yaounde@example.com` (Yaoundé), both with `SEED_PRO_PASSWORD`.

### Backend with Docker (Postgres)
```
cp .env.example .env     # set SEED_PRO_PASSWORD
docker compose up --build
docker compose exec api python -m app.seed
```
The API listens on port 8000 and applies migrations at start.

### Mobile
```
cd mobile
npm install
EXPO_PUBLIC_API_URL=http://<your-computer-LAN-IP>:8000 npx expo start
```
Scan the QR code with Expo Go. The phone and the computer must be on the same Wi-Fi, and `localhost` does not work from a phone: use the computer's LAN IP, or the deployed URL (for example `https://transport-api.onrender.com`). No trailing slash. The camera scanner needs a real device.

## Environment variables (see `.env.example`)
| Variable | Default | Purpose |
|---|---|---|
| `ENV` | `dev` | Environment name |
| `DATABASE_URL` | `sqlite:///./dev.db` | SQLAlchemy URL. `postgres://` and `postgresql://` are rewritten to `postgresql+psycopg://` |
| `JWT_SECRET` | dev-only value | Signs login tokens. Use a long random string in production |
| `CORS_ORIGINS` | `http://localhost:8081,http://127.0.0.1:8081` | Comma-separated browser origins allowed to call the API (Expo web). Native apps do not need CORS |
| `DEFAULT_PHONE_REGION` | `FR` | Region used to normalise phone numbers to E.164 |
| `RESEND_API_KEY` | empty | Invite emails; when empty they are skipped. Expo push needs no key |
| `RESEND_FROM` | `onboarding@resend.dev` | Sender of invite emails (domain verified in Resend) |
| `SEED_PRO_PASSWORD` | empty | Initial password of the seeded pros; required by `python -m app.seed` |

Mobile: `EXPO_PUBLIC_API_URL` is the API base URL.

## Tests
```
cd backend && uv run pytest && uv run ruff check .
cd mobile && npx jest && npx tsc --noEmit
```
Backend tests run on in-memory SQLite.

## Deployment (Render, free tier)
`render.yaml` defines a Docker web service built from `backend/Dockerfile` and a free Postgres database. `DATABASE_URL` comes from the database, `JWT_SECRET` is generated, the health check is `/health`, and `alembic upgrade head` runs in the start command (free plans have no pre-deploy command).
1. Push the repo to GitHub.
2. In Render: New > Blueprint, select the repo, apply.
3. Enter `SEED_PRO_PASSWORD` when asked (and `RESEND_API_KEY` if you want invite emails).
4. When the deploy is live, open `https://<service>.onrender.com/health`.
5. Seed the pros: run `python -m app.seed` in the service Shell if available on your plan; otherwise run it from your computer with `DATABASE_URL` set to the database's external connection string and `SEED_PRO_PASSWORD` set.
6. Start the app with `EXPO_PUBLIC_API_URL=https://<service>.onrender.com`.

The free web service sleeps after inactivity (the first request is slow), and Render's free Postgres is time-limited.

## End-to-end check
Two phones with Expo Go on the same API, seeded data. Phone A is the sender, phone B is a pro. The recipient needs a client account whose phone number equals the recipient phone entered on the parcel (use a second client account, on phone A after logging out, or on phone B).
1. Phone A: register a client account and set its phone number, then create a parcel (origin agency, destination city and agency, departure date, recipient with phone). A QR code is shown.
2. Phone B: log in as `pro.paris@example.com`, scan the QR code, enter price and weight, tick "client verified", confirm. Status: `picked_up`.
3. Wait for the departure date to pass (or set a near date). Status becomes `in_transit` automatically.
4. Phone B: log in as `pro.yaounde@example.com`, scan the parcel QR code at arrival. Status: `available_at_agency`; the recipient gets a pickup QR code.
5. Recipient account: open the parcel and show the pickup QR code; the pro scans it and confirms handover. Status: `delivered`.

Result: **Not yet run.**
