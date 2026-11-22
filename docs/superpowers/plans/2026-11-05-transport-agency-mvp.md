# transport-agency MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use subagent-driven-development (recommended) or executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A mobile app and API where a sender registers a parcel, agency pros scan it through pickup, transit, arrival and handover, and the recipient follows and collects it.

**Architecture:** Monorepo with `backend/` (FastAPI + SQLModel, Alembic, SQLite dev / Postgres prod) and `mobile/` (Expo + React Native + TypeScript, expo-router, TanStack Query). The mobile app calls a REST/JSON API with a JWT issued after an email + password login. All shipment status changes go through one service module.

**Tech Stack:** FastAPI, Pydantic v2, SQLModel, Alembic, PyJWT, argon2-cffi, phonenumbers, pytest + httpx, uv + ruff; Expo, expo-router, expo-camera, expo-notifications, expo-secure-store, react-native-qrcode-svg, TanStack Query, jest-expo + React Native Testing Library; Docker Compose; GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-11-05-transport-agency-mvp-design.md` (read it first; this plan does not repeat it).

## Global Constraints

- UI language is French only; all user-visible strings live in `mobile/src/i18n/fr.ts`. No i18n library.
- Login is email + password only; the backend verifies the argon2 hash and issues its own JWT carrying the role. Clients self-register; pros are seeded rows (matched by email) with an initial password. No Google login, no dev-login bypass.
- Phone numbers are normalised to E.164, default region France (`+33`) from one config value `default_phone_region`.
- Statuses: `created, picked_up, in_transit, available_at_agency, delivered, cancelled`.
- A pro belongs to exactly one assigned `AgencyLocation`.
- Origin and destination locations of a shipment belong to the same agency; the shipment is bound to one dated departure (`Route`) at creation.
- Dates are calendar dates compared in UTC.
- `DATABASE_URL` selects SQLite or Postgres. Alembic runs in batch mode. No `create_all` outside tests.
- Two opaque, unguessable QR tokens per shipment (`pickup_token`, `handover_token`); the scan endpoint infers the action from status plus the pro's location.
- Out of scope: maps/geolocation, favourites, WhatsApp, payments, admin UI, OTP, store builds, schedulers/queues.

## Review Focus

1. Phone typed as `06 12 34 56 78`, `0612345678` or `+33612345678` must all match the same user (Task 5, Task 7).
2. Scanning the same QR twice (double tap) must not create a second transition or duplicate event (Task 8).
3. A pro scanning at a location other than the shipment's current-step location is refused with 403 (Task 8).
4. Unknown or malformed QR token returns 404, never a 500 (Task 9).
5. Camera permission denied shows a French message with a way to retry, not a blank screen (Task 16).

---

### Task 1: Backend skeleton, Alembic, Docker, CI (backend)

**Files:**
- Create: `backend/pyproject.toml`, `backend/app/main.py`, `backend/app/config.py`, `backend/app/db.py`, `backend/alembic.ini`, `backend/alembic/env.py`, `backend/Dockerfile`, `backend/tests/test_health.py`, `docker-compose.yml`, `.env.example`, `.github/workflows/ci.yml`, `.gitignore`, `README.md`

**Interfaces:**
- Produces: `app.config.Settings` (fields `database_url: str`, `jwt_secret: str`, `env: str = "dev"`, `default_phone_region: str = "FR"`, `resend_api_key: str | None`) and `get_settings() -> Settings`; `app.db.get_session()` FastAPI dependency yielding a `sqlmodel.Session`; `app.main.app`.

- [ ] **Step 1: `git init`, add `.gitignore` (Python, node, `.env`, `*.db`).**
- [ ] **Step 2: Write failing test** `test_health_returns_ok`: `TestClient(app).get("/health").json() == {"status": "ok"}`.
- [ ] **Step 3: Run** `cd backend && uv run pytest` — expect FAIL (no app).
- [ ] **Step 4: Implement** the files above. Alembic `env.py` reads `DATABASE_URL` from `Settings`, uses `SQLModel.metadata`, `render_as_batch=True`. Dockerfile entrypoint runs `alembic upgrade head` then uvicorn. Compose has `db` (Postgres) and `api` services.
- [ ] **Step 5: Run** `uv run pytest && uv run ruff check .` — expect PASS; `docker compose up --build` then `curl localhost:8000/health` returns `{"status":"ok"}`.
- [ ] **Step 6: CI** `ci.yml` with `backend` job (uv sync, ruff, pytest), path-filtered to `backend/**`. Commit.

### Task 2: Mobile skeleton, Jest, CI (mobile)

**Files:**
- Create: `mobile/` (Expo TS template with expo-router), `mobile/src/api/client.ts`, `mobile/src/api/queryClient.ts`, `mobile/src/i18n/fr.ts`, `mobile/app/_layout.tsx`, `mobile/__tests__/api-client.test.ts`; Modify: `.github/workflows/ci.yml`

**Interfaces:**
- Produces: `apiFetch<T>(path: string, init?: RequestInit): Promise<T>` (prefixes `EXPO_PUBLIC_API_URL`, adds `Authorization: Bearer <token>` from `setAuthToken(token: string | null)`, throws `ApiError {status: number; detail: string}` on non-2xx); `fr` default export (object of strings); `_layout.tsx` wraps the app in `QueryClientProvider`.

- [ ] **Step 1: Write failing tests** in `api-client.test.ts` (mock `global.fetch`): `adds bearer token after setAuthToken` (header equals `Bearer abc`); `throws ApiError with status and detail on 422`.
- [ ] **Step 2: Run** `cd mobile && npx jest` — expect FAIL.
- [ ] **Step 3: Implement** as per Interfaces; configure jest-expo + React Native Testing Library.
- [ ] **Step 4: Run** `npx jest && npx tsc --noEmit` — expect PASS.
- [ ] **Step 5: CI** add `mobile` job (npm ci, tsc, jest), path-filtered to `mobile/**`. Commit.

### Task 3: ~~Spike — Google login in Expo Go~~ (CANCELLED: Google login dropped, see Task 18)

**Files:** none. The throwaway spike code is removed.

- [ ] **Step 1:** On a branch, build a throwaway screen with `expo-auth-session` Google login in Expo Go on a real phone; obtain a Google ID token.
- [ ] **Step 2:** Record in the note: works / does not work in Expo Go, redirect config used, and the required OAuth client IDs. If it fails, record the dev-build fallback steps (spec allows it).
- [ ] **Step 3:** Delete the throwaway code; commit only the note. Later auth tasks (6, 12) follow the note.

### Task 4: Data model, first migration, test fixtures

**Files:**
- Create: `backend/app/models.py`, `backend/alembic/versions/0001_initial.py`, `backend/tests/conftest.py`, `backend/tests/test_models.py`

**Interfaces:**
- Produces enums `Role(client, pro)`, `ShipmentStatus` (values per constraints). SQLModel tables: `Agency(id, name, accepted_products: str)`; `AgencyLocation(id, agency_id, city, address)`; `Route(id, agency_id, origin_city, destination_city, departure_date: date, estimated_arrival_date: date)`; `User(id, email unique, password_hash: str|None, name, phone: str|None, role: Role, identity_verified: bool=False, push_token: str|None)`; `UserLocation(user_id, location_id)`; `Shipment(id, sender_id, recipient_name, recipient_phone, recipient_email|None, origin_location_id, destination_location_id, route_id, status, price: Decimal|None, weight_kg: float|None, pickup_token unique, handover_token unique|None, created_at)`; `ShipmentEvent(id, shipment_id, from_status|None, to_status, actor_id, at: datetime)`.
- `conftest.py` fixtures: `session` (in-memory SQLite, tables created for tests only) and `client` (`TestClient` with `get_session` overridden).

- [ ] **Step 1: Write failing test** `test_shipment_roundtrip`: insert agency, two locations, route, client user, shipment; reload shipment and assert `status == ShipmentStatus.created` and `pickup_token` persisted.
- [ ] **Step 2: Run** `uv run pytest tests/test_models.py` — FAIL.
- [ ] **Step 3: Implement** models; generate `0001_initial` via `alembic revision --autogenerate`; check it applies on SQLite (`alembic upgrade head`).
- [ ] **Step 4: Run** pytest — PASS. Commit.

### Task 5: Phone normalisation

**Files:** Create `backend/app/phone.py`, `backend/tests/test_phone.py`

**Interfaces:**
- Produces: `normalize_phone(raw: str, region: str | None = None) -> str` returning E.164 (region defaults to `Settings.default_phone_region`); raises `ValueError` on invalid numbers.

- [ ] **Step 1: Write failing tests:** `normalize_phone("06 12 34 56 78") == "+33612345678"`, `normalize_phone("0612345678") == "+33612345678"`, `normalize_phone("+33612345678") == "+33612345678"`, `normalize_phone("abc")` raises `ValueError`.
- [ ] **Step 2: Run** — FAIL. **Step 3: Implement** with the `phonenumbers` library. **Step 4: Run** — PASS. Commit.

### Task 6: Auth core (JWT, current user, phone, push token)

**Files:** Create `backend/app/security.py`, `backend/app/deps.py`, `backend/app/routers/auth.py`, `backend/tests/test_auth.py`; Modify `backend/app/main.py`

**Interfaces:**
- Consumes: `User`, `normalize_phone`, `Settings`.
- Produces: `create_token(user: User) -> str` / `decode_token(token: str) -> dict` (claims `sub`, `role`); deps `current_user() -> User`, `require_pro() -> User`; endpoints `GET /me -> UserOut`, `PUT /me/phone {phone} -> UserOut` (422 on invalid), `PUT /me/push-token {token} -> 204`.

- [ ] **Step 1: Write failing tests (users and tokens are created directly with `create_token`; login endpoints come in Task 18):** `me returns the user for a valid token`; `put phone stores E.164` (sends `"06 12 34 56 78"`, expects `+33612345678`); `invalid phone returns 422`; `me without token returns 401`; `pro token passes require_pro, client token gets 403`.
- [ ] **Step 2: Run** — FAIL. **Step 3: Implement.** **Step 4: Run** — PASS. Commit.

### Task 7: Seed script and agency API

**Files:** Create `backend/app/seed.py`, `backend/app/routers/agencies.py`, `backend/tests/test_agencies.py`; Modify `main.py`

**Interfaces:**
- Produces: `seed(session: Session) -> None` (idempotent: 2 agencies, locations in at least 3 cities, routes with future dates, 2 pro users); `python -m app.seed` entrypoint; `GET /agencies?q=&city=` -> `list[AgencyOut]` (each with `locations`, `accepted_products`, and `routes[{id, origin_city, destination_city, departure_date, estimated_arrival_date}]`, only routes with departure date >= today); `GET /agencies/{id}`. `q` matches agency or city name, case- and accent-insensitive. All endpoints require auth.

- [ ] **Step 1: Write failing tests:** `search by accented city matches unaccented query` (`q="yaounde"` finds "Yaoundé"); `search matches agency name case-insensitively`; `past routes are excluded`; `seed twice creates no duplicates`; `unauthenticated returns 401`.
- [ ] **Step 2: Run** — FAIL. **Step 3: Implement.** Accent-insensitive match: normalise with `unicodedata` in Python (data volume is small). **Step 4: Run** — PASS. Commit.

### Task 8: Transition service

**Files:** Create `backend/app/services/transitions.py`, `backend/tests/test_transitions.py`

**Interfaces:**
- Consumes: models, `Role`.
- Produces: `class TransitionError(Exception)` with `status_code: int` (403 wrong role/location, 409 invalid order); `pickup(session, shipment, pro, price, weight_kg, client_verified, today) -> Shipment` (pro location must equal origin; if the sender is not `identity_verified` then `client_verified` must be true and sets the flag; then calls `sync_in_transit`); `sync_in_transit(session, shipment, today) -> Shipment` (if `picked_up` and `route.departure_date <= today` → `in_transit`, event logged); `arrive(session, shipment, pro, today)` (from `picked_up`/`in_transit`; pro at destination; creates `handover_token`; → `available_at_agency`); `deliver(session, shipment, pro)` (from `available_at_agency`; pro at destination; → `delivered`); `cancel(session, shipment, actor, today)` (sender only while `created`; or pro at origin until `picked_up`; otherwise 409). Every change writes a `ShipmentEvent`.

- [ ] **Step 1: Write failing tests:** `pickup sets picked_up with price and weight`; `pickup of unverified sender without checkbox raises 422-class error and changes nothing`; `pickup sets sender identity_verified`; `late pickup ends in in_transit with two events`; `pickup twice raises 409 and adds no event` (Review Focus 2); `pro at wrong location gets 403 on pickup, arrive and deliver` (Review Focus 3); `arrive from created raises 409`; `arrive creates handover_token`; `deliver before arrive raises 409`; `sender cancel allowed in created, 409 after pickup`; `origin pro cancel allowed in created only`.
- [ ] **Step 2: Run** — FAIL. **Step 3: Implement** as a single module; each function loads status, checks, writes event, commits. **Step 4: Run** — PASS. Commit.

### Task 9: Scan API

**Files:** Create `backend/app/routers/scan.py`, `backend/app/schemas.py` (defines `ShipmentOut`, `UserOut`, reused by Task 10), `backend/tests/test_scan.py`; Modify `main.py`

**Interfaces:**
- Consumes: Task 8 functions, `require_pro`.
- Produces: `GET /scan/{token} -> ScanPreview{action: "pickup"|"arrive"|"deliver"|"none", shipment: ShipmentOut}` and `POST /scan/{token} {price?, weight_kg?, client_verified?} -> ShipmentOut`. A `pickup_token` resolves to `pickup` when status is `created`, `arrive` when `picked_up`/`in_transit` (after `sync_in_transit`); a `handover_token` resolves to `deliver` when `available_at_agency`. `TransitionError` maps to its status code.

- [ ] **Step 1: Write failing tests:** `preview of pickup token returns action pickup`; `full journey pickup then arrive then deliver via tokens`; `unknown token returns 404`; `empty or 200-character garbage token returns 404 not 500` (Review Focus 4); `client role gets 403`; `pickup without price returns 422`.
- [ ] **Step 2: Run** — FAIL. **Step 3: Implement.** **Step 4: Run** — PASS. Commit.

### Task 10: Shipment API

**Files:** Create `backend/app/routers/shipments.py`, `backend/tests/test_shipments.py`; Modify `main.py`, `schemas.py`

**Interfaces:**
- Consumes: `normalize_phone`, `sync_in_transit`, `cancel`.
- Produces: `POST /shipments {origin_location_id, destination_location_id, route_id, recipient_name, recipient_phone, recipient_email?} -> ShipmentOut` (client role, requires user phone set; 422 if both locations are not of `route.agency_id`, cities don't match the route, departure date in the past, or invalid phone/email); `GET /shipments?role=sent|incoming` (client: sent = own; incoming = `recipient_phone == user.phone`; includes `pickup_token` only for the sender and `handover_token` only for the recipient when it exists; pro: shipments whose origin or destination is one of the pro's locations); `GET /shipments/{id}` (sender, recipient or pro of an involved location, else 403); `POST /shipments/{id}/cancel -> ShipmentOut`. `ShipmentOut` exposes status after `sync_in_transit`.

- [ ] **Step 1: Write failing tests:** `create shipment returns pickup_token and status created`; `locations from different agencies return 422`; `route cities mismatch returns 422`; `past departure returns 422`; `recipient phone typed as 06 12 34 56 78 appears in incoming list of user registered as +33612345678` (Review Focus 1); `recipient cannot see pickup_token`; `sender sees own shipment with status in_transit after departure date`; `sender equals recipient sees it in both lists`; `unrelated client gets 403`; `cancel after pickup returns 409`.
- [ ] **Step 2: Run** — FAIL. **Step 3: Implement.** **Step 4: Run** — PASS. Commit.

### Task 11: Notifications (push on arrival, email invite)

**Files:** Create `backend/app/services/notifier.py`, `backend/tests/test_notifier.py`; Modify `routers/shipments.py` and `services/transitions.py`

**Interfaces:**
- Produces: `class Notifier(Protocol)` with `send_push(token: str, title: str, body: str) -> None` and `send_invite_email(to: str, sender_name: str) -> None`; `get_notifier()` dependency returning `ExpoPushResendNotifier` (Expo push HTTP API, Resend HTTP API) or a `NullNotifier` when keys are absent; tests use a `FakeNotifier` recording calls. Invite is sent on shipment creation only if `recipient_email` is given and no user with that phone exists. Push is sent in `arrive` if the recipient has a `push_token`; failure to notify is logged and never fails the scan.

- [ ] **Step 1: Write failing tests:** `invite sent when recipient has email and no account`; `no invite when account exists`; `no invite when no email`; `push sent on arrival to recipient with token`; `notifier exception does not fail arrive`.
- [ ] **Step 2: Run** — FAIL. **Step 3: Implement.** **Step 4: Run** — PASS. Commit.

### Task 12: Mobile auth (email + password login, register, phone step, role routing)

**Files:** Create `mobile/src/auth/AuthContext.tsx`, `mobile/app/(auth)/login.tsx`, `mobile/app/(auth)/register.tsx`, `mobile/app/(auth)/phone.tsx`, `mobile/__tests__/auth.test.tsx`; Modify `mobile/app/_layout.tsx`, `fr.ts`

**Interfaces:**
- Consumes: `apiFetch`, `setAuthToken`, backend `/auth/login`, `/auth/register` (Task 18), `/me`, `/me/phone`.
- Produces: `useAuth() -> {user: User|null, loading: boolean, signIn(email: string, password: string): Promise<void>, register(email: string, password: string, name: string): Promise<void>, savePhone(phone: string): Promise<void>, signOut(): void}`; token stored with `expo-secure-store`; routing: no user → `(auth)/login`; user without phone → `(auth)/phone`; role `client` → `(client)`; role `pro` → `(pro)`.

- [ ] **Step 1: Write failing tests (RNTL, API mocked):** `shows login screen when signed out`; `wrong password shows French error from 401`; `register with existing email shows French error from 409`; `redirects to phone step when user has no phone`; `invalid phone shows French error from 422`; `pro user lands on pro home`.
- [ ] **Step 2: Run** — FAIL. **Step 3: Implement.** **Step 4: Run** `npx jest && npx tsc --noEmit` — PASS. Commit.

### Task 13: Mobile agency search and info (client)

**Files:** Create `mobile/src/api/agencies.ts`, `mobile/app/(client)/index.tsx`, `mobile/app/(client)/agency/[id].tsx`, `mobile/__tests__/agencies.test.tsx`

**Interfaces:**
- Produces: `useAgencies(q: string)` and `useAgency(id: number)` (TanStack Query hooks over `GET /agencies`); the info screen lists accepted products and routes with departure and estimated arrival dates formatted in French.

- [ ] **Step 1: Write failing tests:** `typing a query refetches and lists agencies`; `agency screen shows accepted products and route dates`; `empty result shows French empty-state text`.
- [ ] **Step 2–4:** run (FAIL), implement, run (PASS). Commit.

### Task 14: Mobile create shipment and pickup QR (client)

**Files:** Create `mobile/app/(client)/new-shipment.tsx`, `mobile/src/api/shipments.ts`, `mobile/__tests__/new-shipment.test.tsx`

**Interfaces:**
- Produces: `useCreateShipment()` mutation; screen flow per spec: origin city → origin location → destination city (only cities the agency's routes reach) → location → departure → recipient name, phone, optional email → submit; on success shows `react-native-qrcode-svg` encoding `pickup_token`.

- [ ] **Step 1: Write failing tests:** `destination cities are limited to the chosen agency's routes`; `pressing submit on an incomplete form stays enabled, lists the missing fields in French and does not post`; `success screen renders QR with the pickup token` (mock QR component, assert `value` prop).
- [ ] **Step 2–4:** run (FAIL), implement, run (PASS). Commit.

### Task 15: Mobile shipment lists and handover QR (client)

**Files:** Create `mobile/app/(client)/shipments.tsx`, `mobile/app/(client)/shipment/[id].tsx`, `mobile/__tests__/shipments.test.tsx`; Modify `fr.ts` (French status labels)

- [ ] **Step 1: Write failing tests:** `sent and incoming tabs list the right shipments`; `each status shows its French label`; `incoming shipment with handover_token shows QR`; `incoming shipment without handover_token shows no QR`; `sender can cancel only in created status` (button hidden otherwise).
- [ ] **Step 2–4:** run (FAIL), implement, run (PASS). Commit.

### Task 16: Mobile pro scanner and pro list

**Files:** Create `mobile/app/(pro)/index.tsx`, `mobile/app/(pro)/scan.tsx`, `mobile/src/api/scan.ts`, `mobile/__tests__/scan.test.tsx`

**Interfaces:**
- Produces: `useScanPreview(token)` / `useScanAction()` over `GET/POST /scan/{token}`; the scan screen reads a QR with `expo-camera`, calls preview, then shows: pickup form (price, kg, "client vérifié" checkbox shown only when the sender is not verified), or a confirm button for arrival / handover. The pro home lists shipments of the pro's assigned locations.

- [ ] **Step 1: Write failing tests:** `camera permission denied shows French message and a retry button` (Review Focus 5); `scanned pickup token shows price and kg form`; `verified checkbox hidden when sender already verified`; `arrive action shows confirm button only`; `404 on unknown token shows French error and allows rescanning`.
- [ ] **Step 2–4:** run (FAIL), implement (mock `expo-camera`), run (PASS). Commit.

### Task 17: Deployment and README

**Files:** Create `render.yaml` (or Fly equivalent), update `README.md`

- [ ] **Step 1:** Add free-tier deploy config for the API (Postgres, `alembic upgrade head` on start, env vars from `.env.example`).
- [ ] **Step 2:** README: local setup (`uv`, `docker compose up`, `python -m app.seed`, `npx expo start`), env vars, how to run tests.
- [ ] **Step 3: Verify manually:** with the seeded data and two phones in Expo Go, run the full journey: create → pickup → (departure date passes) → arrival → handover. Record the result in the PR description. Commit.

### Task 18: Email + password auth (replaces Google login)

**Files:** Modify `backend/app/security.py`, `backend/app/routers/auth.py`, `backend/app/config.py`, `backend/app/seed.py`, `backend/pyproject.toml`, `.env.example`; Create `backend/tests/test_password_auth.py`

**Interfaces:**
- Consumes: `User` (with `password_hash`), `create_token`, `Settings`, `seed`.
- Produces: `hash_password(plain: str) -> str` / `verify_password(plain: str, hashed: str) -> bool` (argon2-cffi `PasswordHasher`); endpoints `POST /auth/register {email, password, name} -> {access_token, user}` (creates a `client`; 409 if the email exists, including a seeded pro's; 422 if the email is malformed or the password is under 8 characters) and `POST /auth/login {email, password} -> {access_token, user}` (401 with the same message for unknown email and wrong password). Emails are stored and compared lower-cased and trimmed. `Settings.seed_pro_password: str | None`; `seed` sets it as the initial password of the seeded pros and fails if it is unset. `Settings.google_client_id` is removed.

- [ ] **Step 1: Write failing tests:** `register creates client and returns token`; `register with existing email returns 409`; `register with seeded pro email returns 409`; `register with short password returns 422`; `login returns token and role`; `login is case-insensitive on email`; `wrong password and unknown email both return 401 with the same body`; `seeded pro can log in with the seed password and gets role pro`; `password is stored hashed, never in clear`.
- [ ] **Step 2: Run** — FAIL. **Step 3: Implement** (add `argon2-cffi`; remove Google bits from code, `.env.example` and compose). **Step 4: Run** `uv run pytest && uv run ruff check .` — PASS. Commit.

### Task 20: Destination-first shipment creation flow

**Files:** Modify `backend/app/services/agencies.py`, `backend/app/routers/agencies.py`, `backend/tests/test_agencies.py`, `mobile/src/api/agencies.ts`, `mobile/app/(client)/new-shipment.tsx`, `mobile/__tests__/new-shipment.test.tsx`, `mobile/src/i18n/fr.ts`

**Interfaces:**
- Produces: `search_agencies(session, q, city, origin_city, destination_city)` where `origin_city` / `destination_city` keep only agencies with a future `Route` matching that city, fold-insensitive; `GET /agencies?origin_city=&destination_city=`.
- Produces (mobile): `useAgenciesByRoute(originCity: string, destinationCity: string)` over `GET /agencies?origin_city=…&destination_city=…`.
- `new-shipment.tsx` becomes a standalone screen (no required `agencyId`): destination city → origin city → agency → origin location → destination location → departure date → recipient name/phone/email. The destination step is an autocomplete: a text input with a suggestion list directly under it; typing filters it and pressing a suggestion selects that city (French empty message when nothing matches).

- [ ] **Step 1: Write failing backend tests:** `origin and destination filters keep only agencies with a matching route`; `origin filter is accent-insensitive`; `destination filter is case-insensitive`; `a route in the past does not match the filters`.
- [ ] **Step 2: Run** `cd backend && uv run pytest tests/test_agencies.py` — FAIL.
- [ ] **Step 3: Implement** the filters. **Step 4: Run** pytest — PASS.
- [ ] **Step 5: Write failing mobile tests:** `destination cities list all served cities`; `origin cities are limited to those reaching the destination`; `agency list is limited to matching routes`; `submit sends the same ShipmentCreate payload`; `success screen renders the pickup QR`.
- [ ] **Step 6: Run** `cd mobile && npx jest __tests__/new-shipment.test.tsx` — FAIL.
- [ ] **Step 7: Implement** the multi-step flow and French strings. **Step 8: Run** `npx jest && npx tsc --noEmit` — PASS.

### Task 21: Client home lists cities first

**Files:** Modify `mobile/app/(client)/index.tsx`, `mobile/src/api/agencies.ts`, `mobile/src/i18n/fr.ts`, `mobile/__tests__/agencies.test.tsx`

**Interfaces:**
- Produces (mobile): `useAgenciesByCity(city: string)` over `GET /agencies?city=…`, enabled only when a city is selected.
- Client home step 1 derives unique served cities from all agencies' `locations`, offers a searchable city list (accent/case-insensitive), and shows a French empty state when nothing matches.
- Step 2 lets the client pick a city, fetches the agencies serving it, lists them, and offers "Changer de ville"; agency detail and its send entry point are unchanged.

- [ ] **Step 1: Write failing tests:** `client home lists served cities and not agencies`; `typing filters cities ignoring case and accents`; `tapping a city lists the agencies that serve it`; `changing the city returns to the city list`; `a city without agencies shows the French empty state`.
- [ ] **Step 2: Run** `cd mobile && npx jest __tests__/agencies.test.tsx` — FAIL.
- [ ] **Step 3: Implement** the city-first home and French strings. **Step 4: Run** `npx jest && npx tsc --noEmit` — PASS.

### Task 26: Multi-location pros

**Files:** Modify `backend/app/models.py`, `backend/app/services/pros.py`, `backend/app/services/transitions.py`, `backend/app/routers/scan.py`, `backend/app/routers/shipments.py`, `backend/app/schemas.py`, `backend/app/routers/auth.py`, `backend/app/seed.py`, `backend/app/seed_dummy.py`, `mobile/src/auth/AuthContext.tsx`; Create `backend/app/assign_pro.py`, `backend/alembic/versions/0003_user_locations.py`, `backend/tests/test_pros.py`, `backend/tests/test_assign_pro.py`, `backend/tests/test_seed_dummy.py`

**Interfaces:**
- Produces: `UserLocation(user_id, location_id)` composite PK; `pros.location_ids(session, user) -> set[int]`; `UserOut.location_ids: list[int]`; `assign_pro.assign(session, email, *, all_locations, location_ids) -> int`; CLI `python -m app.assign_pro <email> --all`.

- [ ] **Step 1–5:** TDD the model, helper, authorization call sites, seed, migration and CLI. **Step 6:** run `uv run python -m pytest` and `uv run ruff check .`, then `npx jest --runInBand` and `npx tsc --noEmit` — PASS. **Step 7:** run `uv run python -m alembic upgrade head` and `uv run python -m app.assign_pro pro@pro.com --all`.
