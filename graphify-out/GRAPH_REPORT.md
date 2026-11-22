# Graph Report - transport-agency  (2026-11-22)

## Corpus Check
- 176 files · ~55,260 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: (none) 6, .example 1, .ini 1)

## Summary
- 1018 nodes · 2466 edges · 84 communities (53 shown, 31 thin omitted)
- Extraction: 85% EXTRACTED · 15% INFERRED · 0% AMBIGUOUS · INFERRED: 358 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c6aca58e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- test_shipments.py
- User
- 16 — Mobile pro scanner and list
- steps
- api
- transport-agency MVP — Design
- auth.py
- mobile_src_i18n_fr
- expo-camera@~58.0.14
- new-shipment.tsx
- Review Focus
- 03 — Spike: Google login in Expo Go (throwaway)
- 05 — Phone normalisation
- dependencies
- 07 — Seed script and agency API
- test_notifier.py
- seed
- shipments.py
- auth.test.tsx
- 13 — Mobile agency search and info (client)
- 14 — Mobile create shipment and pickup QR (client)
- 15 — Mobile shipment lists and handover QR (client)
- get_settings
- 17 — Deployment and README
- transport-agency
- get_session
- Issues
- 02 — Mobile skeleton, Jest, CI
- transport-agency-backend
- User
- User
- date
- services
- react-native-safe-area-context
- 01 — Backend skeleton, Alembic, Docker, CI
- sqlalchemy
- transitions.py
- auth.test.tsx
- StateViews.tsx
- test_scan.py
- agencies.test.tsx
- 22 — Origin city filterable dropdown in new-shipment screen
- 25 — Keyboard hides focused form inputs on Android
- normalize_phone
- scan.py
- transport-agency
- notifier.py
- 12 — Mobile auth (email + password login, register, phone step, role routing)
- AuthForm.tsx
- 21 — Client home: list cities first
- security.py
- fastapi_testclient
- 18 — Email + password auth (replaces Google login)
- 04 — Data model and first migration
- expo-notifications@~58.1.8
- 23 — Agency filterable dropdown in new-shipment screen
- @gluestack-ui/utils@^5.0.1-alpha.0
- react-native-qrcode-svg
- react-aria@^3.45.0
- 24 — Gluestack UI redesign and product identity
- react-native-web@^0.21.4
- react-stately@^3.39.0
- uniwind
- index.web.tsx
- progress.md
- scripts
- css.d.ts

## God Nodes (most connected - your core abstractions)
1. `User` - 88 edges
2. `Role` - 54 edges
3. `AgencyLocation` - 44 edges
4. `Shipment` - 42 edges
5. `Route` - 39 edges
6. `ShipmentStatus` - 38 edges
7. `UserLocation` - 38 edges
8. `seed()` - 38 edges
9. `World` - 37 edges
10. `Agency` - 33 edges

## Surprising Connections (you probably didn't know these)
- `Task 20: Destination-first shipment creation flow` --references--> `Route`  [INFERRED]
  docs/superpowers/plans/2026-11-05-transport-agency-mvp.md → backend/app/models.py
- `Scope` --references--> `Settings`  [INFERRED]
  docs/issues/01-backend-skeleton.md → backend/app/config.py
- `Scope` --references--> `client()`  [INFERRED]
  docs/issues/12-mobile-auth.md → backend/tests/conftest.py
- `Acceptance criteria` --references--> `test_shipment_roundtrip()`  [INFERRED]
  docs/issues/04-data-model.md → backend/tests/test_models.py
- `Task 8: Transition service` --references--> `Role`  [INFERRED]
  docs/superpowers/plans/2026-11-05-transport-agency-mvp.md → backend/app/models.py

## Import Cycles
- None detected.

## Communities (84 total, 31 thin omitted)

### Community 0 - "test_shipments.py"
Cohesion: 0.29
Nodes (22): auth(), test_cancel_after_pickup_returns_409(), test_cancel_created_shipment_by_sender(), test_create_requires_user_phone(), test_create_shipment_returns_pickup_token_and_status_created(), test_destination_pro_cannot_cancel_created_shipment(), test_handover_token_visible_only_to_recipient_once_it_exists(), test_invalid_phone_or_email_returns_422() (+14 more)

### Community 1 - "User"
Cohesion: 0.23
Nodes (17): register(), test_login_is_case_insensitive_and_trims_email(), test_login_returns_token_and_role(), test_password_is_stored_hashed_never_in_clear(), test_register_cannot_choose_the_role(), test_register_creates_client_and_returns_token(), test_register_with_existing_email_returns_409(), test_register_with_malformed_email_returns_422() (+9 more)

### Community 2 - "16 — Mobile pro scanner and list"
Cohesion: 0.33
Nodes (5): 16 — Mobile pro scanner and list, Acceptance criteria, Goal, Out of scope, Scope

### Community 3 - "steps"
Cohesion: 0.06
Nodes (37): defaults, if, needs, runs-on, steps, outputs, runs-on, steps (+29 more)

### Community 4 - "api"
Cohesion: 0.07
Nodes (26): build, depends_on, env_file, environment, ports, condition, environment, healthcheck (+18 more)

### Community 5 - "transport-agency MVP — Design"
Cohesion: 0.14
Nodes (13): Additional decisions (builder's calls, from design review), Anti-goals, Constraints and risks, Goals, Intent, Left to the builder, Non-goals (deferred), Recipient linking (+5 more)

### Community 6 - "auth.py"
Cohesion: 0.07
Nodes (43): list_agencies(), read_agency(), login(), read_me(), register(), set_phone(), set_push_token(), _token_out() (+35 more)

### Community 7 - "mobile_src_i18n_fr"
Cohesion: 0.27
Nodes (3): expo-router@~58.0.30, brand, expo-router

### Community 8 - "expo-camera@~58.0.14"
Cohesion: 0.20
Nodes (6): expo-camera@~58.0.14, react-native-screens@~4.30.1, react-native-worklets@0.13.0, expo-camera, react-native-screens, react-native-worklets

### Community 9 - "new-shipment.tsx"
Cohesion: 0.10
Nodes (13): NewShipmentScreen(), normalize(), unique(), fr, Autocomplete(), FieldLabel(), OptionList(), OptionRow() (+5 more)

### Community 10 - "Review Focus"
Cohesion: 0.12
Nodes (15): Review Focus, Task 13: Mobile agency search and info (client), Task 14: Mobile create shipment and pickup QR (client), Task 15: Mobile shipment lists and handover QR (client), Task 16: Mobile pro scanner and pro list, Task 17: Deployment and README, Task 20: Destination-first shipment creation flow, Task 21: Client home lists cities first (+7 more)

### Community 11 - "03 — Spike: Google login in Expo Go (throwaway)"
Cohesion: 0.33
Nodes (5): 03 — Spike: Google login in Expo Go (throwaway), Acceptance criteria, Goal, Out of scope, Scope

### Community 12 - "05 — Phone normalisation"
Cohesion: 0.33
Nodes (5): 05 — Phone normalisation, Acceptance criteria, Goal, Out of scope, Scope

### Community 13 - "dependencies"
Cohesion: 0.09
Nodes (23): dependencies, expo-constants@~58.0.15, @expo/html-elements@^0.12.5, expo-linking@~58.0.16, expo-status-bar@~58.0.4, @legendapp/motion@^2.5.3, react@19.3.0, react-dom@19.3.0 (+15 more)

### Community 14 - "07 — Seed script and agency API"
Cohesion: 0.33
Nodes (5): 07 — Seed script and agency API, Acceptance criteria, Goal, Out of scope, Scope

### Community 15 - "test_notifier.py"
Cohesion: 0.13
Nodes (21): NullNotifier, arrival(), auth(), body(), create(), FakeNotifier, test_email_goes_through_resend_when_key_is_set(), test_invite_failure_does_not_fail_creation() (+13 more)

### Community 17 - "seed"
Cohesion: 0.29
Nodes (21): seed(), headers_for_client(), names(), test_agency_detail_lists_products_as_list(), test_city_filter_keeps_only_agencies_with_a_location_there(), test_destination_filter_is_case_insensitive(), test_no_filter_returns_all_agencies(), test_origin_and_destination_filters_keep_only_matching_agencies() (+13 more)

### Community 18 - "shipments.py"
Cohesion: 0.25
Nodes (12): cancel_shipment(), create_shipment(), get_shipment(), _is_involved(), list_shipments(), _load_for(), _send_invite(), _synced() (+4 more)

### Community 19 - "auth.test.tsx"
Cohesion: 0.44
Nodes (7): Login(), Register(), Button(), Field(), FormError(), FormLink(), Screen()

### Community 20 - "13 — Mobile agency search and info (client)"
Cohesion: 0.33
Nodes (5): 13 — Mobile agency search and info (client), Acceptance criteria, Goal, Out of scope, Scope

### Community 21 - "14 — Mobile create shipment and pickup QR (client)"
Cohesion: 0.33
Nodes (5): 14 — Mobile create shipment and pickup QR (client), Acceptance criteria, Goal, Out of scope, Scope

### Community 22 - "15 — Mobile shipment lists and handover QR (client)"
Cohesion: 0.33
Nodes (5): 15 — Mobile shipment lists and handover QR (client), Acceptance criteria, Goal, Out of scope, Scope

### Community 23 - "get_settings"
Cohesion: 0.15
Nodes (5): run_migrations_offline(), run_migrations_online(), _url(), get_settings(), health()

### Community 24 - "17 — Deployment and README"
Cohesion: 0.33
Nodes (5): 17 — Deployment and README, Acceptance criteria, Goal, Out of scope, Scope

### Community 25 - "transport-agency"
Cohesion: 0.15
Nodes (12): Backend (SQLite, no Docker), Backend with Docker (Postgres), Deployment (Render, free tier), End-to-end check, Environment variables (see `.env.example`), How it works, Local setup, Mobile (+4 more)

### Community 26 - "get_session"
Cohesion: 0.24
Nodes (7): Layout, get_session(), client(), seed_pro_password(), session(), Scope, Task 4: Data model, first migration, test fixtures

### Community 28 - "02 — Mobile skeleton, Jest, CI"
Cohesion: 0.20
Nodes (10): 02 — Mobile skeleton, Jest, CI, Acceptance criteria, Goal, Out of scope, Scope, Task 12: Mobile auth (email + password login, register, phone step, role routing), ApiError, apiFetch() (+2 more)

### Community 30 - "User"
Cohesion: 0.06
Nodes (61): Rules that must not be broken, assign(), main(), get_engine(), Agency, AgencyLocation, Role, Route (+53 more)

### Community 31 - "User"
Cohesion: 0.08
Nodes (48): ShipmentStatus, perform(), arrive(), cancel(), deliver(), _move(), _notify_arrival(), pickup() (+40 more)

### Community 32 - "date"
Cohesion: 0.13
Nodes (21): devDependencies, babel-plugin-module-resolver@^5.0.0, jest@~30.5.2, jest-expo@~58.0.14, react-test-renderer@19.3.0, tailwindcss@^4.1.18, @types/jest@30.0.0, @types/react@~19.3.0 (+13 more)

### Community 33 - "services"
Cohesion: 0.09
Nodes (22): databases, databaseName, name, plan, user, fromDatabase, generateValue, key (+14 more)

### Community 37 - "01 — Backend skeleton, Alembic, Docker, CI"
Cohesion: 0.25
Nodes (7): test_health_returns_ok(), 01 — Backend skeleton, Alembic, Docker, CI, Acceptance criteria, Goal, Out of scope, Scope, Task 1: Backend skeleton, Alembic, Docker, CI (backend)

### Community 38 - "sqlalchemy"
Cohesion: 0.27
Nodes (3): upgrade(), downgrade(), upgrade()

### Community 40 - "auth.test.tsx"
Cohesion: 0.12
Nodes (19): expo-secure-store@~58.0.2, queryClient, AuthContext, AuthProvider(), AuthValue, routeFor(), TokenOut, useAuth() (+11 more)

### Community 41 - "StateViews.tsx"
Cohesion: 0.12
Nodes (8): @testing-library/react-native@^14.1.0, GluestackUIProvider(), ModeType, EmptyState(), ErrorState(), STATUSES, react, @testing-library/react-native

### Community 43 - "test_scan.py"
Cohesion: 0.20
Nodes (20): Settings, create_token(), test_explicit_driver_and_sqlite_urls_are_unchanged(), test_postgres_url_is_normalised_to_psycopg_driver(), auth(), test_client_role_gets_403(), test_double_deliver_scan_returns_409(), test_double_pickup_scan_is_rejected_and_adds_no_event() (+12 more)

### Community 45 - "22 — Origin city filterable dropdown in new-shipment screen"
Cohesion: 0.29
Nodes (6): 22 — Origin city filterable dropdown in new-shipment screen, Acceptance criteria, Goal, Mobile only, Out of scope, Scope

### Community 46 - "25 — Keyboard hides focused form inputs on Android"
Cohesion: 0.25
Nodes (7): 25 — Keyboard hides focused form inputs on Android, Acceptance criteria, Context (inspected), Goal, Mobile only, Out of scope, Scope

### Community 49 - "normalize_phone"
Cohesion: 0.33
Nodes (5): normalize_phone(), test_explicit_region_overrides_default(), test_french_formats_all_normalise_to_same_e164(), test_non_numeric_input_raises_value_error(), test_valid_syntax_but_impossible_number_raises_value_error()

### Community 50 - "scan.py"
Cohesion: 0.23
Nodes (7): _check_location(), preview(), _resolve(), _today(), OwnerShipmentOut, ShipmentOut, Task 10: Shipment API

### Community 51 - "transport-agency"
Cohesion: 0.29
Nodes (6): Commands, graphify, Out of scope for the MVP, Source of truth (read before coding), transport-agency, Workflow

### Community 52 - "notifier.py"
Cohesion: 0.16
Nodes (6): CompositeNotifier, ExpoPush, get_notifier(), NullEmail, _post_json(), ResendEmail

### Community 53 - "12 — Mobile auth (email + password login, register, phone step, role routing)"
Cohesion: 0.33
Nodes (5): 12 — Mobile auth (email + password login, register, phone step, role routing), Acceptance criteria, Goal, Out of scope, Scope

### Community 55 - "AuthForm.tsx"
Cohesion: 0.20
Nodes (5): keyboardAvoidingBehavior(), Option, Screen(), StyledSafeAreaView, react-native

### Community 57 - "21 — Client home: list cities first"
Cohesion: 0.33
Nodes (5): 21 — Client home: list cities first, Acceptance criteria, Goal, Out of scope, Scope

### Community 58 - "security.py"
Cohesion: 0.11
Nodes (21): backend, Conventions, Tests, current_user(), require_pro(), decode_token(), auth(), make_user() (+13 more)

### Community 60 - "18 — Email + password auth (replaces Google login)"
Cohesion: 0.29
Nodes (6): 18 — Email + password auth (replaces Google login), Acceptance criteria, Goal, Out of scope, Scope, Why

### Community 61 - "04 — Data model and first migration"
Cohesion: 0.40
Nodes (4): 04 — Data model and first migration, Acceptance criteria, Goal, Out of scope

### Community 63 - "23 — Agency filterable dropdown in new-shipment screen"
Cohesion: 0.25
Nodes (7): 23 — Agency filterable dropdown in new-shipment screen, Acceptance criteria, Goal, Mobile only, Out of scope, Scope, pickRoute()

### Community 67 - "24 — Gluestack UI redesign and product identity"
Cohesion: 0.15
Nodes (12): 24 — Gluestack UI redesign and product identity, Acceptance criteria, Context (inspected), Decisions and packages (approved by the user), Goal, Out of scope, Product identity, Redesign (+4 more)

### Community 70 - "uniwind"
Cohesion: 0.25
Nodes (7): config, { getDefaultConfig }, { withUniwindConfig }, expo@~58.0.23, uniwind@^1.13.2, expo, uniwind

### Community 71 - "index.web.tsx"
Cohesion: 0.29
Nodes (3): @gluestack-ui/core@^5.0.0-alpha.0, ModeType, @gluestack-ui/core

### Community 73 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, android, ios, start, web

## Knowledge Gaps
- **1 isolated node(s):** `transport-agency-backend`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 393 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `user()` connect `User` to `auth.test.tsx`, `auth.py`?**
  _High betweenness centrality (0.204) - this node is a cross-community bridge._
- **Are the 47 inferred relationships involving `User` (e.g. with `assign()` and `current_user()`) actually correct?**
  _`User` has 47 INFERRED edges - model-reasoned connections that need verification._
- **What connects `transport-agency-backend` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `steps` be split into smaller, more focused modules?**
  _Cohesion score 0.06116642958748222 - nodes in this community are weakly interconnected._
- **Why does `Approaches considered` connect `User` to `auth.py`?**
  _High betweenness centrality (0.149) - this node is a cross-community bridge._
- **Are the 33 inferred relationships involving `Role` (e.g. with `assign()` and `require_pro()`) actually correct?**
  _`Role` has 33 INFERRED edges - model-reasoned connections that need verification._
- **Should `api` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._