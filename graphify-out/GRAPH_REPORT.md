# Graph Report - transport-agency  (2026-11-16)

## Corpus Check
- 112 files · ~31,328 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .example 1, .ini 1)

## Summary
- 934 nodes · 2239 edges · 67 communities (48 shown, 19 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 256 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1b55465c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- test_shipments.py
- User
- scan.tsx
- steps
- api
- transport-agency MVP — Design
- services/agencies.py
- new-shipment.test.tsx
- schemas.py
- get_session
- apiFetch
- 03 — Spike: Google login in Expo Go (throwaway)
- 05 — Phone normalisation
- package.json
- 07 — Seed script and agency API
- test_scan.py
- auth.py
- 10 — Shipment API
- shipments.ts
- auth.test.tsx
- 13 — Mobile agency search and info (client)
- 14 — Mobile create shipment and pickup QR (client)
- 15 — Mobile shipment lists and handover QR (client)
- 16 — Mobile pro scanner and list
- 17 — Deployment and README
- transport-agency
- Issues
- 02 — Mobile skeleton, Jest, CI
- transport-agency-backend
- User
- User
- services
- expo
- 20 — Destination-first shipment creation flow
- tsconfig.json
- AuthContext.tsx
- test_scan.py
- fr.ts
- 22 — Origin city filterable dropdown in new-shipment screen
- env.py
- normalize_phone
- transport-agency
- test_notifier.py
- 12 — Mobile auth (email + password login, register, phone step, role routing)
- db.py
- 0002_initial_schema.py
- 21 — Client home: list cities first
- Conventions
- 18 — Email + password auth (replaces Google login)
- 08 — Shipment transition service
- 09 — Scan API
- 23 — Agency filterable dropdown in new-shipment screen
- 04 — Data model and first migration

## God Nodes (most connected - your core abstractions)
1. `User` - 70 edges
2. `Shipment` - 39 edges
3. `Role` - 37 edges
4. `World` - 36 edges
5. `ShipmentStatus` - 35 edges
6. `seed()` - 34 edges
7. `TransitionError` - 29 edges
8. `AgencyLocation` - 28 edges
9. `Route` - 28 edges
10. `World` - 26 edges

## Surprising Connections (you probably didn't know these)
- `Global Constraints` --references--> `AgencyLocation`  [INFERRED]
  docs/superpowers/plans/2026-11-05-transport-agency-mvp.md → backend/app/models.py
- `Scope` --references--> `ShipmentEvent`  [INFERRED]
  docs/issues/19-dummy-test-data.md → backend/app/models.py
- `Acceptance criteria` --references--> `ShipmentCreate`  [INFERRED]
  docs/issues/20-destination-first-flow.md → backend/app/schemas.py
- `Scope` --references--> `sync_in_transit()`  [INFERRED]
  docs/issues/10-shipment-api.md → backend/app/services/transitions.py
- `Scope` --references--> `useCreateShipment()`  [INFERRED]
  docs/issues/14-mobile-create-shipment.md → mobile/src/api/shipments.ts

## Import Cycles
- None detected.

## Communities (67 total, 19 thin omitted)

### Community 0 - "test_shipments.py"
Cohesion: 0.31
Nodes (19): auth(), test_cancel_after_pickup_returns_409(), test_cancel_created_shipment_by_sender(), test_create_requires_user_phone(), test_create_shipment_returns_pickup_token_and_status_created(), test_handover_token_visible_only_to_recipient_once_it_exists(), test_invalid_phone_or_email_returns_422(), test_locations_from_different_agencies_return_422() (+11 more)

### Community 1 - "User"
Cohesion: 0.10
Nodes (25): current_user(), require_pro(), decode_token(), register(), test_login_is_case_insensitive_and_trims_email(), test_login_returns_token_and_role(), test_password_is_stored_hashed_never_in_clear(), test_register_cannot_choose_the_role() (+17 more)

### Community 2 - "scan.tsx"
Cohesion: 0.30
Nodes (10): decimal(), input, Scan(), path(), ScanAction, scanErrorMessage(), ScanInput, ScanPreview (+2 more)

### Community 3 - "steps"
Cohesion: 0.06
Nodes (37): defaults, if, needs, runs-on, steps, outputs, runs-on, steps (+29 more)

### Community 4 - "api"
Cohesion: 0.07
Nodes (26): build, depends_on, env_file, environment, ports, condition, environment, healthcheck (+18 more)

### Community 5 - "transport-agency MVP — Design"
Cohesion: 0.14
Nodes (13): Additional decisions (builder's calls, from design review), Anti-goals, Constraints and risks, Goals, Intent, Left to the builder, Non-goals (deferred), Recipient linking (+5 more)

### Community 6 - "services/agencies.py"
Cohesion: 0.18
Nodes (9): health(), list_agencies(), read_agency(), AgencyOut, get_agency(), _locations(), search_agencies(), _to_out() (+1 more)

### Community 7 - "new-shipment.test.tsx"
Cohesion: 0.20
Nodes (9): NewShipmentScreen(), normalize(), Options(), unique(), shipmentErrorMessage(), created, nordExpress, Post (+1 more)

### Community 8 - "schemas.py"
Cohesion: 0.27
Nodes (10): LocationOut, LoginIn, PhoneIn, PushTokenIn, RegisterIn, RouteOut, ScanIn, ScanPreview (+2 more)

### Community 9 - "get_session"
Cohesion: 0.39
Nodes (6): Layout, get_session(), client(), session(), Scope, Task 4: Data model, first migration, test fixtures

### Community 10 - "apiFetch"
Cohesion: 0.14
Nodes (18): Acceptance criteria, Scope, Task 12: Mobile auth (email + password login, register, phone step, role routing), Layout, Agency, AgencyRoute, Location, useAgenciesByCity() (+10 more)

### Community 11 - "03 — Spike: Google login in Expo Go (throwaway)"
Cohesion: 0.33
Nodes (5): 03 — Spike: Google login in Expo Go (throwaway), Acceptance criteria, Goal, Out of scope, Scope

### Community 12 - "05 — Phone normalisation"
Cohesion: 0.33
Nodes (5): 05 — Phone normalisation, Acceptance criteria, Goal, Out of scope, Scope

### Community 13 - "package.json"
Cohesion: 0.05
Nodes (52): dependencies, expo@~58.0.23, expo-camera@~58.0.14, expo-constants@~58.0.15, expo-linking@~58.0.16, expo-notifications@~58.1.8, expo-router@~58.0.30, expo-secure-store@~58.0.2 (+44 more)

### Community 14 - "07 — Seed script and agency API"
Cohesion: 0.33
Nodes (5): 07 — Seed script and agency API, Acceptance criteria, Goal, Out of scope, Scope

### Community 15 - "test_scan.py"
Cohesion: 0.50
Nodes (12): auth(), test_client_role_gets_403(), test_double_deliver_scan_returns_409(), test_double_pickup_scan_is_rejected_and_adds_no_event(), test_empty_or_200_character_garbage_token_returns_404_not_500(), test_full_journey_pickup_then_arrive_then_deliver_via_tokens(), test_pickup_without_price_returns_422(), test_preview_exposes_sender_verified_flag() (+4 more)

### Community 16 - "auth.py"
Cohesion: 0.20
Nodes (11): Conventions, login(), read_me(), register(), set_phone(), set_push_token(), _token_out(), TokenOut (+3 more)

### Community 17 - "10 — Shipment API"
Cohesion: 0.33
Nodes (5): 10 — Shipment API, Acceptance criteria, Goal, Out of scope, Scope

### Community 18 - "shipments.ts"
Cohesion: 0.13
Nodes (15): Conventions, mobile, Tests, ShipmentDetail(), CreatedShipment, Shipment, ShipmentCreateInput, ShipmentStatus (+7 more)

### Community 19 - "auth.test.tsx"
Cohesion: 0.26
Nodes (14): Login(), Phone(), Register(), ClientHome(), normalize(), useAgencies(), useAuth(), Button() (+6 more)

### Community 20 - "13 — Mobile agency search and info (client)"
Cohesion: 0.33
Nodes (5): 13 — Mobile agency search and info (client), Acceptance criteria, Goal, Out of scope, Scope

### Community 21 - "14 — Mobile create shipment and pickup QR (client)"
Cohesion: 0.33
Nodes (5): 14 — Mobile create shipment and pickup QR (client), Acceptance criteria, Goal, Out of scope, Scope

### Community 22 - "15 — Mobile shipment lists and handover QR (client)"
Cohesion: 0.33
Nodes (5): 15 — Mobile shipment lists and handover QR (client), Acceptance criteria, Goal, Out of scope, Scope

### Community 23 - "16 — Mobile pro scanner and list"
Cohesion: 0.33
Nodes (5): 16 — Mobile pro scanner and list, Acceptance criteria, Goal, Out of scope, Scope

### Community 24 - "17 — Deployment and README"
Cohesion: 0.33
Nodes (5): 17 — Deployment and README, Acceptance criteria, Goal, Out of scope, Scope

### Community 25 - "transport-agency"
Cohesion: 0.15
Nodes (12): Backend (SQLite, no Docker), Backend with Docker (Postgres), Deployment (Render, free tier), End-to-end check, Environment variables (see `.env.example`), How it works, Local setup, Mobile (+4 more)

### Community 28 - "02 — Mobile skeleton, Jest, CI"
Cohesion: 0.40
Nodes (4): 02 — Mobile skeleton, Jest, CI, Goal, Out of scope, Scope

### Community 30 - "User"
Cohesion: 0.12
Nodes (31): _get_or_create_user(), _make_shipment(), seed_dummy(), seed(), headers_for_client(), names(), test_agency_detail_lists_products_as_list(), test_city_filter_keeps_only_agencies_with_a_location_there() (+23 more)

### Community 31 - "User"
Cohesion: 0.07
Nodes (67): Agency, AgencyLocation, Role, Route, Shipment, ShipmentEvent, ShipmentStatus, User (+59 more)

### Community 33 - "services"
Cohesion: 0.09
Nodes (22): databases, databaseName, name, plan, user, fromDatabase, generateValue, key (+14 more)

### Community 34 - "expo"
Cohesion: 0.10
Nodes (20): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, predictiveBackGestureEnabled, expo, android (+12 more)

### Community 37 - "20 — Destination-first shipment creation flow"
Cohesion: 0.18
Nodes (9): fold(), 20 — Destination-first shipment creation flow, Acceptance criteria, Backend, Goal, Mobile, Out of scope, Scope (+1 more)

### Community 38 - "tsconfig.json"
Cohesion: 0.29
Nodes (6): compilerOptions, strict, types, extends, include, expo/tsconfig.base

### Community 40 - "AuthContext.tsx"
Cohesion: 0.14
Nodes (16): RootLayout(), queryClient, AuthProvider(), routeFor(), AuthGate(), Gated(), mockApi(), mockReplace (+8 more)

### Community 43 - "test_scan.py"
Cohesion: 0.07
Nodes (38): Settings, create_token(), auth(), make_user(), test_me_returns_user_for_valid_token(), test_me_with_garbage_token_returns_401(), test_me_with_token_of_deleted_user_returns_401(), test_me_without_token_returns_401() (+30 more)

### Community 44 - "fr.ts"
Cohesion: 0.13
Nodes (16): AgencyScreen(), Role, Shipments(), ProHome(), useAgency(), useShipments(), formatDateFr(), fr (+8 more)

### Community 45 - "22 — Origin city filterable dropdown in new-shipment screen"
Cohesion: 0.29
Nodes (6): 22 — Origin city filterable dropdown in new-shipment screen, Acceptance criteria, Goal, Mobile only, Out of scope, Scope

### Community 46 - "env.py"
Cohesion: 0.31
Nodes (5): run_migrations_offline(), run_migrations_online(), _url(), get_settings(), get_engine()

### Community 49 - "normalize_phone"
Cohesion: 0.33
Nodes (5): normalize_phone(), test_explicit_region_overrides_default(), test_french_formats_all_normalise_to_same_e164(), test_non_numeric_input_raises_value_error(), test_valid_syntax_but_impossible_number_raises_value_error()

### Community 51 - "transport-agency"
Cohesion: 0.25
Nodes (7): Commands, graphify, Out of scope for the MVP, Rules that must not be broken, Source of truth (read before coding), transport-agency, Workflow

### Community 52 - "test_notifier.py"
Cohesion: 0.07
Nodes (28): CompositeNotifier, ExpoPush, get_notifier(), NullEmail, NullNotifier, _post_json(), ResendEmail, arrival() (+20 more)

### Community 53 - "12 — Mobile auth (email + password login, register, phone step, role routing)"
Cohesion: 0.29
Nodes (6): 12 — Mobile auth (email + password login, register, phone step, role routing), Acceptance criteria, Goal, Out of scope, Scope, user()

### Community 57 - "21 — Client home: list cities first"
Cohesion: 0.40
Nodes (4): 21 — Client home: list cities first, Acceptance criteria, Goal, Out of scope

### Community 60 - "18 — Email + password auth (replaces Google login)"
Cohesion: 0.33
Nodes (5): 18 — Email + password auth (replaces Google login), Acceptance criteria, Goal, Out of scope, Why

### Community 61 - "08 — Shipment transition service"
Cohesion: 0.40
Nodes (4): 08 — Shipment transition service, Acceptance criteria, Goal, Out of scope

### Community 62 - "09 — Scan API"
Cohesion: 0.33
Nodes (5): 09 — Scan API, Acceptance criteria, Goal, Out of scope, Scope

### Community 63 - "23 — Agency filterable dropdown in new-shipment screen"
Cohesion: 0.25
Nodes (7): 23 — Agency filterable dropdown in new-shipment screen, Acceptance criteria, Goal, Mobile only, Out of scope, Scope, pickRoute()

### Community 64 - "04 — Data model and first migration"
Cohesion: 0.40
Nodes (4): 04 — Data model and first migration, Acceptance criteria, Goal, Out of scope

## Knowledge Gaps
- **2 isolated node(s):** `transport-agency-backend`, `expo/tsconfig.base`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 371 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `client()` connect `get_session` to `apiFetch`, `test_scan.py`, `auth.py`, `shipments.ts`, `12 — Mobile auth (email + password login, register, phone step, role routing)`, `db.py`?**
  _High betweenness centrality (0.159) - this node is a cross-community bridge._
- **Are the 40 inferred relationships involving `User` (e.g. with `current_user()` and `require_pro()`) actually correct?**
  _`User` has 40 INFERRED edges - model-reasoned connections that need verification._
- **What connects `transport-agency-backend`, `expo/tsconfig.base` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `User` be split into smaller, more focused modules?**
  _Cohesion score 0.10128205128205128 - nodes in this community are weakly interconnected._
- **Why does `Review Focus` connect `test_scan.py` to `get_session`, `apiFetch`, `test_notifier.py`, `User`?**
  _High betweenness centrality (0.134) - this node is a cross-community bridge._
- **Are the 22 inferred relationships involving `Shipment` (e.g. with `_check_location()` and `perform()`) actually correct?**
  _`Shipment` has 22 INFERRED edges - model-reasoned connections that need verification._
- **Should `steps` be split into smaller, more focused modules?**
  _Cohesion score 0.06116642958748222 - nodes in this community are weakly interconnected._