# transport-agency MVP — Design

Source requirements: `colis-tracking-agency-specs.pdf` (French, one page). Everything below that is not in the PDF was decided in conversation with the product owner, unless marked **(builder's call)**.

## Intent

Small transport agencies move parcels between cities. Today there is no shared tracking. This MVP lets a sender register a parcel, lets agency staff ("pros") scan it through its journey, and lets the recipient follow it and collect it with a QR code. The goal is a working end-to-end parcel flow, not a full product.

## Goals
- One mobile app, three kinds of use: sender, recipient (both are plain "clients") and pro.
- Complete flow: create shipment → pickup scan → in transit → arrival scan → handover scan.
- Specification-driven, built as small issues done one at a time with Claude.
- Lightweight, easy to test, deploy and maintain.

## Non-goals (deferred)
Geolocation / "near me" / maps; favourite recipients (first follow-up); WhatsApp (invite and notifications); payments; admin back-office or UI to manage agencies; extra pickup code; multiple languages; offline scanning; analytics; store builds; phone-number verification (OTP).

## Anti-goals
Anything that makes the app heavier than the flow needs: microservices, queues/schedulers, GraphQL, Redux, custom design systems, generic abstraction layers.

## Stack (decided)
- **Monorepo**: `backend/` (FastAPI) and `mobile/` (Expo managed + React Native + TypeScript, expo-router) in one repo, plus `docs/`.
- **Backend**: FastAPI, Pydantic v2, SQLModel, Alembic (batch mode so one migration set works on SQLite and Postgres), PyJWT, `argon2-cffi` (password hashing), pytest + httpx, uv + ruff. SQLite for dev/tests, Postgres for deployment, selected by `DATABASE_URL`.
- **Mobile**: `expo-camera` (QR scan), `expo-notifications` (push), `react-native-qrcode-svg`, TanStack Query, jest-expo + React Native Testing Library.
- **Infra**: Docker Compose (`db` Postgres + `api`; mobile runs on the host via Expo), GitHub Actions CI (backend job: ruff + pytest; mobile job: type-check + jest; path-filtered).
- **Email**: small notifier interface with an SMTP or Resend implementation, used for the recipient invite.
- **Deployment**: Expo Go for the app; API on a free-tier host (Render or Fly.io). No store builds.
- **UI language**: French only. Strings live in one French file; no i18n library.

## Roles and identity
- Login is **email + password** (decision changed from Google login; see issue 18). The backend verifies the password (argon2 hash) and issues its own JWT carrying the role. Clients self-register with email, password and name. There is no password reset and no email verification in the MVP.
- The **phone number** is the identity key for linking parcels to people. After the first login, the app asks the user once for their phone number. Phone numbers are not verified (no OTP); this is an accepted MVP risk: someone could register a number they do not own and see parcels addressed to it. Handover still requires the recipient's QR code.
- **Pros** are pre-registered by a seed script (by email, with an initial password taken from config). They cannot self-register: registering with a seeded pro's email is refused. A pro is assigned to **one or more agency locations**.
- There is no dev-only login bypass: tests create users and tokens directly, and local work uses the seeded accounts.

## Data model (outline)
- `Agency`; `AgencyLocation` (agency + city + address); a pro is assigned to one or more `AgencyLocation` rows via `UserLocation`.
- `Route`: per agency, origin city → destination city, with departure date and estimated arrival date; also the accepted product types for the agency. Shown to senders when choosing an agency.
- `User` (email, password hash, name, phone, role, `identity_verified` flag for clients).
- `Shipment`: sender, recipient name, recipient phone (required), recipient email (optional, used only for the invite), origin location, destination location, route/departure, status, price, weight (kg), tokens for pickup QR and handover QR.
- `ShipmentEvent`: shipment, status transition, actor, timestamp (audit log).
- Seed script creates agencies, locations, routes and pro accounts.

## Shipment flow
Statuses: `created → picked_up → in_transit → available_at_agency → delivered`, plus `cancelled`.

1. **Create** (sender): picks destination city → origin city → agency with a matching route → origin location → destination location → dated departure; enters recipient name, phone (required), email (optional). App shows a pickup QR code (opaque token).
2. **Pickup** (pro at the origin location): scans the QR, enters price and kg, ticks "client verified" if it is the client's first shipment (the flag is stored on the client and applies to all later shipments; any pro can set it). Status → `picked_up`.
3. **In transit**: automatic, driven by the route's departure date, not by a scan. **(builder's call)** Implemented lazily: a `picked_up` shipment whose departure date has passed is treated as `in_transit` when read or scanned, and the transition is recorded then. No scheduler.
4. **Arrival** (pro at the destination location): scans the parcel again. Status → `available_at_agency`; the recipient is notified (push; email invite if they have no account yet) and gets a handover QR.
5. **Handover** (pro at the destination location): scans the recipient's QR, hands over the parcel. Status → `delivered`.
6. **Cancel**: the sender may cancel only while `created`; a pro may cancel until the pickup is validated. Status → `cancelled`.

All transitions go through one service function that enforces allowed order and who may perform each step (including that a pro may only act at one of their assigned locations).

## Recipient linking
A shipment is linked to the recipient by phone number. If the recipient has no account, an invite email is sent (when an email was given). When someone registers with that phone number, the shipment appears in their list. Pickup QR is shown to the sender; handover QR is shown to the recipient once the parcel is available.

## Screens (outline)
- Auth: email + password login, client registration, phone-number step.
- Client: agency search (text, by city) and agency info (accepted products, routes with departure and arrival dates); create shipment; my sent shipments; my incoming parcels with status and handover QR.
- Pro: scanner with context-dependent action (pickup form with price/kg/verified; arrival; handover); list of shipments for their assigned locations.

## Additional decisions (builder's calls, from design review)
- **QR tokens**: two separate opaque tokens per shipment. The pickup token is shown to the sender and is valid for the pickup scan only (and pro cancel). The handover token is created on arrival and shown to the recipient. The scan endpoint infers the action from the shipment's current status plus the pro's assigned locations; the pro does not choose it. The arrival scan identifies the parcel by the pickup token, but only a pro at the destination location can trigger it.
- **Late pickup**: pickup after the departure date is accepted; the shipment moves to `picked_up` then immediately counts as `in_transit`, with both events logged.
- **Dates**: departure and arrival are calendar dates, compared in UTC.
- **Visibility**: a recipient sees a parcel (status only) from creation, matched by phone. Sender and recipient may be the same person.
- **Notifications**: push to the recipient on arrival only. No sender notifications.
- **`identity_verified`**: gates nothing. It is shown to pros so they know whether to tick the box at pickup.
- **Pro permissions**: a pro sees and scans shipments whose origin or destination is one of their assigned locations. Only a pro assigned to the origin location may cancel.
- **Agency search**: matches city and agency names, case- and accent-insensitive.
- **One agency per parcel (delegated decision)**: origin and destination locations always belong to the same agency, because routes belong to one agency. Sender flow: destination city → origin city (only origins that reach that destination) → agency with a matching route → origin location → destination location → a dated departure from that agency's list. The shipment is bound to the chosen departure at creation. Agency changes mid-journey are out of scope.
- **Phone format (delegated decision)**: numbers are normalised to E.164 on input and on matching; default country is France (+33) when no country code is typed. The default is a single config value.
- **Login method (changed)**: Google login was dropped in favour of email + password (user decision). Issue 03 (Google spike) is cancelled; Expo Go is enough for the app.

## Constraints and risks
- Password accounts: no reset flow and no brute-force protection in the MVP (accepted risk; a forgotten password needs a manual database fix).
- Unverified phone numbers (above).
- Alembic with SQLite needs batch mode.

## Left to the builder
Exact table/column names, endpoint shapes, screen layout and styling, QR token format (must be opaque and unguessable), choice between SMTP and Resend, directory details inside `backend/` and `mobile/`, issue breakdown (an early foundation issue should set up CI, Compose and the Alembic baseline).
