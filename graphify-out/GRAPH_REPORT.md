# Graph Report - transport-agency  (2026-11-06)

## Corpus Check
- 99 files · ~26,475 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .example 1, .ini 1)

## Summary
- 868 nodes · 2157 edges · 52 communities (43 shown, 9 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 273 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `75f8ecd7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- test_shipments.py
- test_password_auth.py
- shipments.test.tsx
- steps
- api
- transport-agency MVP — Design
- security.py
- get_session
- Review Focus
- deps.py
- test_auth.py
- 03 — Spike: Google login in Expo Go (throwaway)
- 05 — Phone normalisation
- shipments.ts
- 07 — Seed script and agency API
- 08 — Shipment transition service
- auth.py
- 10 — Shipment API
- fr.ts
- auth.test.tsx
- 13 — Mobile agency search and info (client)
- 14 — Mobile create shipment and pickup QR (client)
- 15 — Mobile shipment lists and handover QR (client)
- 16 — Mobile pro scanner and list
- 17 — Deployment and README
- transport-agency
- main.py
- Issues
- 02 — Mobile skeleton, Jest, CI
- transport-agency-backend
- User
- test_transitions.py
- dependencies
- services
- expo
- new-shipment.tsx
- normalize_phone
- shipments.py
- tsconfig.json
- AuthContext.tsx
- devDependencies
- 04 — Data model and first migration
- package.json
- 12 — Mobile auth (email + password login, register, phone step, role routing)
- scripts
- expo-camera
- expo-constants
- expo-linking@~58.0.16
- expo-secure-store
- react-dom@^19.3.0
- react-native-svg@15.16.0

## God Nodes (most connected - your core abstractions)
1. `User` - 70 edges
2. `Role` - 38 edges
3. `Shipment` - 37 edges
4. `World` - 36 edges
5. `ShipmentStatus` - 34 edges
6. `AgencyLocation` - 30 edges
7. `seed()` - 29 edges
8. `TransitionError` - 29 edges
9. `Route` - 27 edges
10. `Agency` - 26 edges

## Surprising Connections (you probably didn't know these)
- `Global Constraints` --references--> `AgencyLocation`  [INFERRED]
  docs/superpowers/plans/2026-11-05-transport-agency-mvp.md → backend/app/models.py
- `Scope` --references--> `sync_in_transit()`  [INFERRED]
  docs/issues/10-shipment-api.md → backend/app/services/transitions.py
- `Acceptance criteria` --references--> `test_shipment_roundtrip()`  [INFERRED]
  docs/issues/04-data-model.md → backend/tests/test_models.py
- `Scope` --references--> `useScanAction()`  [INFERRED]
  docs/issues/16-mobile-pro-scanner.md → mobile/src/api/scan.ts
- `Task 16: Mobile pro scanner and pro list` --references--> `useScanAction()`  [INFERRED]
  docs/superpowers/plans/2026-11-05-transport-agency-mvp.md → mobile/src/api/scan.ts

## Import Cycles
- None detected.

## Communities (52 total, 9 thin omitted)

### Community 0 - "test_shipments.py"
Cohesion: 0.31
Nodes (19): auth(), test_cancel_after_pickup_returns_409(), test_cancel_created_shipment_by_sender(), test_create_requires_user_phone(), test_create_shipment_returns_pickup_token_and_status_created(), test_handover_token_visible_only_to_recipient_once_it_exists(), test_invalid_phone_or_email_returns_422(), test_locations_from_different_agencies_return_422() (+11 more)

### Community 1 - "test_password_auth.py"
Cohesion: 0.23
Nodes (17): register(), test_login_is_case_insensitive_and_trims_email(), test_login_returns_token_and_role(), test_password_is_stored_hashed_never_in_clear(), test_register_cannot_choose_the_role(), test_register_creates_client_and_returns_token(), test_register_with_existing_email_returns_409(), test_register_with_malformed_email_returns_422() (+9 more)

### Community 2 - "shipments.test.tsx"
Cohesion: 0.14
Nodes (12): ShipmentDetail(), Conventions, mobile, Tests, useAgencies(), useCancelShipment(), useCreateShipment(), useShipment() (+4 more)

### Community 3 - "steps"
Cohesion: 0.06
Nodes (37): defaults, if, needs, runs-on, steps, outputs, runs-on, steps (+29 more)

### Community 4 - "api"
Cohesion: 0.07
Nodes (26): build, depends_on, env_file, environment, ports, condition, environment, healthcheck (+18 more)

### Community 5 - "transport-agency MVP — Design"
Cohesion: 0.13
Nodes (14): Additional decisions (builder's calls, from design review), Anti-goals, Constraints and risks, Data model (outline), Goals, Intent, Left to the builder, Non-goals (deferred) (+6 more)

### Community 6 - "security.py"
Cohesion: 0.16
Nodes (6): run_migrations_offline(), run_migrations_online(), _url(), get_settings(), get_engine(), create_token()

### Community 7 - "get_session"
Cohesion: 0.18
Nodes (9): get_session(), backend, Layout, Tests, client(), seed_pro_password(), session(), Scope (+1 more)

### Community 8 - "Review Focus"
Cohesion: 0.14
Nodes (13): Global Constraints, Review Focus, Task 13: Mobile agency search and info (client), Task 14: Mobile create shipment and pickup QR (client), Task 15: Mobile shipment lists and handover QR (client), Task 16: Mobile pro scanner and pro list, Task 17: Deployment and README, Task 18: Email + password auth (replaces Google login) (+5 more)

### Community 9 - "deps.py"
Cohesion: 0.17
Nodes (8): current_user(), require_pro(), decode_token(), 06 — Auth core (JWT, current user, phone, push token), Acceptance criteria, Goal, Out of scope, Scope

### Community 10 - "test_auth.py"
Cohesion: 0.41
Nodes (10): auth(), make_user(), test_me_returns_user_for_valid_token(), test_me_with_garbage_token_returns_401(), test_me_with_token_of_deleted_user_returns_401(), test_me_without_token_returns_401(), test_put_invalid_phone_returns_422(), test_put_phone_stores_e164() (+2 more)

### Community 11 - "03 — Spike: Google login in Expo Go (throwaway)"
Cohesion: 0.33
Nodes (5): 03 — Spike: Google login in Expo Go (throwaway), Acceptance criteria, Goal, Out of scope, Scope

### Community 12 - "05 — Phone normalisation"
Cohesion: 0.33
Nodes (5): 05 — Phone normalisation, Acceptance criteria, Goal, Out of scope, Scope

### Community 13 - "shipments.ts"
Cohesion: 0.14
Nodes (21): Acceptance criteria, Task 12: Mobile auth (email + password login, register, phone step, role routing), decimal(), input, Scan(), Layout, ApiError, apiFetch() (+13 more)

### Community 14 - "07 — Seed script and agency API"
Cohesion: 0.33
Nodes (5): 07 — Seed script and agency API, Acceptance criteria, Goal, Out of scope, Scope

### Community 15 - "08 — Shipment transition service"
Cohesion: 0.40
Nodes (4): 08 — Shipment transition service, Acceptance criteria, Goal, Out of scope

### Community 16 - "auth.py"
Cohesion: 0.07
Nodes (40): list_agencies(), read_agency(), login(), read_me(), register(), set_phone(), set_push_token(), _token_out() (+32 more)

### Community 17 - "10 — Shipment API"
Cohesion: 0.33
Nodes (5): 10 — Shipment API, Acceptance criteria, Goal, Out of scope, Scope

### Community 18 - "fr.ts"
Cohesion: 0.12
Nodes (15): AgencyScreen(), Role, Shipments(), ProHome(), useShipments(), formatDateFr(), fr, agency (+7 more)

### Community 19 - "auth.test.tsx"
Cohesion: 0.30
Nodes (12): Login(), Phone(), Register(), ClientHome(), useAuth(), Button(), Field(), formStyles (+4 more)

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

### Community 26 - "main.py"
Cohesion: 0.17
Nodes (4): health(), test_health_returns_ok(), Acceptance criteria, Task 1: Backend skeleton, Alembic, Docker, CI (backend)

### Community 28 - "02 — Mobile skeleton, Jest, CI"
Cohesion: 0.40
Nodes (4): 02 — Mobile skeleton, Jest, CI, Goal, Out of scope, Scope

### Community 30 - "User"
Cohesion: 0.11
Nodes (47): Agency, AgencyLocation, Role, Route, User, seed(), headers_for_client(), names() (+39 more)

### Community 31 - "test_transitions.py"
Cohesion: 0.09
Nodes (49): Shipment, ShipmentEvent, ShipmentStatus, utcnow(), _check_location(), perform(), preview(), _resolve() (+41 more)

### Community 32 - "dependencies"
Cohesion: 0.14
Nodes (14): dependencies, expo-notifications@~58.1.8, expo-router@~58.0.30, react@19.3.0, react-native@0.88.1, react-native-qrcode-svg@^6.3.54, react-native-safe-area-context@~5.11.1, react-native-screens@~4.30.1 (+6 more)

### Community 33 - "services"
Cohesion: 0.09
Nodes (22): databases, databaseName, name, plan, user, fromDatabase, generateValue, key (+14 more)

### Community 34 - "expo"
Cohesion: 0.10
Nodes (20): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, predictiveBackGestureEnabled, expo, android (+12 more)

### Community 35 - "new-shipment.tsx"
Cohesion: 0.15
Nodes (11): NewShipmentScreen(), Options(), unique(), Agency, AgencyRoute, Location, useAgency(), shipmentErrorMessage() (+3 more)

### Community 36 - "normalize_phone"
Cohesion: 0.07
Nodes (25): Settings, normalize_phone(), test_explicit_driver_and_sqlite_urls_are_unchanged(), test_postgres_url_is_normalised_to_psycopg_driver(), test_explicit_region_overrides_default(), test_french_formats_all_normalise_to_same_e164(), test_non_numeric_input_raises_value_error(), test_valid_syntax_but_impossible_number_raises_value_error() (+17 more)

### Community 37 - "shipments.py"
Cohesion: 0.05
Nodes (28): upgrade(), cancel_shipment(), create_shipment(), get_shipment(), _is_involved(), list_shipments(), _load_for(), _send_invite() (+20 more)

### Community 38 - "tsconfig.json"
Cohesion: 0.29
Nodes (6): compilerOptions, strict, types, extends, include, expo/tsconfig.base

### Community 40 - "AuthContext.tsx"
Cohesion: 0.15
Nodes (22): RootLayout(), queryClient, AuthContext, AuthProvider(), AuthValue, routeFor(), TokenOut, User (+14 more)

### Community 41 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jest@~30.5.2, jest-expo@~58.0.14, react-test-renderer@^19.3.0, @testing-library/react-native@^14.1.0, @types/jest@30.0.0, @types/react@~19.3.0, typescript@~6.0.3 (+6 more)

### Community 42 - "04 — Data model and first migration"
Cohesion: 0.40
Nodes (4): 04 — Data model and first migration, Acceptance criteria, Goal, Out of scope

### Community 46 - "package.json"
Cohesion: 0.22
Nodes (8): expo@~58.0.23, expo-status-bar@~58.0.4, main, name, private, version, expo, expo-status-bar

### Community 47 - "12 — Mobile auth (email + password login, register, phone step, role routing)"
Cohesion: 0.29
Nodes (6): 12 — Mobile auth (email + password login, register, phone step, role routing), Acceptance criteria, Goal, Out of scope, Scope, user()

### Community 49 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, android, ios, start, web

## Knowledge Gaps
- **2 isolated node(s):** `transport-agency-backend`, `expo/tsconfig.base`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 330 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `client()` connect `get_session` to `shipments.test.tsx`, `Review Focus`, `shipments.ts`, `12 — Mobile auth (email + password login, register, phone step, role routing)`, `auth.py`?**
  _High betweenness centrality (0.155) - this node is a cross-community bridge._
- **Are the 42 inferred relationships involving `User` (e.g. with `current_user()` and `require_pro()`) actually correct?**
  _`User` has 42 INFERRED edges - model-reasoned connections that need verification._
- **What connects `transport-agency-backend`, `expo/tsconfig.base` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `shipments.test.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13725490196078433 - nodes in this community are weakly interconnected._
- **Why does `Review Focus` connect `Review Focus` to `normalize_phone`, `shipments.py`, `get_session`, `shipments.ts`, `main.py`, `test_transitions.py`?**
  _High betweenness centrality (0.141) - this node is a cross-community bridge._
- **Are the 22 inferred relationships involving `Role` (e.g. with `require_pro()` and `register()`) actually correct?**
  _`Role` has 22 INFERRED edges - model-reasoned connections that need verification._
- **Should `steps` be split into smaller, more focused modules?**
  _Cohesion score 0.06116642958748222 - nodes in this community are weakly interconnected._