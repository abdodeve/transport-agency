# Graph Report - transport-agency  (2026-11-17)

## Corpus Check
- 163 files · ~48,450 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 1, .ini 1)

## Summary
- 1323 nodes · 3163 edges · 85 communities (67 shown, 18 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 291 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e7c64e65`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- test_shipments.py
- test_password_auth.py
- scan.ts
- steps
- api
- transport-agency MVP — Design
- security.py
- fr.ts
- icon/index.tsx
- client
- test_auth.py
- 03 — Spike: Google login in Expo Go (throwaway)
- 05 — Phone normalisation
- dependencies
- 07 — Seed script and agency API
- icon/index.web.tsx
- auth.py
- 10 — Shipment API
- fr.ts
- auth.test.tsx
- 13 — Mobile agency search and info (client)
- 14 — Mobile create shipment and pickup QR (client)
- 15 — Mobile shipment lists and handover QR (client)
- @gluestack-ui/utils
- 17 — Deployment and README
- transport-agency
- form-control/index.tsx
- Issues
- ApiError
- transport-agency-backend
- seed
- test_transitions.py
- package.json
- services
- expo
- shipments.py
- tsconfig.json
- AuthContext.tsx
- react
- Review Focus
- shipment/[id].tsx
- 22 — Origin city filterable dropdown in new-shipment screen
- package.json
- scripts
- main.py
- expo-constants
- expo-linking@~58.0.16
- expo-secure-store
- get_settings
- react-native
- 21 — Client home: list cities first
- test_auth.py
- scan.tsx
- 18 — Email + password auth (replaces Google login)
- toast/index.tsx
- UserOut
- 23 — Agency filterable dropdown in new-shipment screen
- (client)/index.tsx
- badge/index.tsx
- config.py
- 24 — Gluestack UI redesign and product identity
- alert/index.tsx
- current_user
- uniwind
- @gluestack-ui/core
- StateViews.tsx
- scripts
- Icon
- uniwind-types.d.ts
- Icon
- css.d.ts
- expo-notifications
- accessClassName

## God Nodes (most connected - your core abstractions)
1. `User` - 74 edges
2. `react` - 50 edges
3. `Role` - 40 edges
4. `Shipment` - 39 edges
5. `ShipmentStatus` - 37 edges
6. `World` - 36 edges
7. `Text` - 35 edges
8. `seed()` - 34 edges
9. `@gluestack-ui/utils` - 34 edges
10. `Route` - 33 edges

## Surprising Connections (you probably didn't know these)
- `Scope` --references--> `Settings`  [INFERRED]
  docs/issues/01-backend-skeleton.md → backend/app/config.py
- `Global Constraints` --references--> `AgencyLocation`  [INFERRED]
  docs/superpowers/plans/2026-11-05-transport-agency-mvp.md → backend/app/models.py
- `Scope` --references--> `sync_in_transit()`  [INFERRED]
  docs/issues/10-shipment-api.md → backend/app/services/transitions.py
- `Acceptance criteria` --references--> `test_shipment_roundtrip()`  [INFERRED]
  docs/issues/04-data-model.md → backend/tests/test_models.py
- `Scope` --references--> `useCreateShipment()`  [INFERRED]
  docs/issues/14-mobile-create-shipment.md → src/api/shipments.ts

## Import Cycles
- None detected.

## Communities (85 total, 18 thin omitted)

### Community 0 - "test_shipments.py"
Cohesion: 0.31
Nodes (19): auth(), test_cancel_after_pickup_returns_409(), test_cancel_created_shipment_by_sender(), test_create_requires_user_phone(), test_create_shipment_returns_pickup_token_and_status_created(), test_handover_token_visible_only_to_recipient_once_it_exists(), test_invalid_phone_or_email_returns_422(), test_locations_from_different_agencies_return_422() (+11 more)

### Community 1 - "test_password_auth.py"
Cohesion: 0.20
Nodes (18): decode_token(), register(), test_login_is_case_insensitive_and_trims_email(), test_login_returns_token_and_role(), test_password_is_stored_hashed_never_in_clear(), test_register_cannot_choose_the_role(), test_register_creates_client_and_returns_token(), test_register_with_existing_email_returns_409() (+10 more)

### Community 2 - "scan.ts"
Cohesion: 0.15
Nodes (12): 16 — Mobile pro scanner and list, Acceptance criteria, Goal, Out of scope, Scope, Task 16: Mobile pro scanner and pro list, path(), ScanAction (+4 more)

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
Cohesion: 0.18
Nodes (13): list_agencies(), read_agency(), AgencyOut, LocationOut, PushTokenIn, RouteOut, ScanIn, ScanPreview (+5 more)

### Community 7 - "fr.ts"
Cohesion: 0.09
Nodes (13): fr, ShipmentStatus, STYLE, brand, nordExpress, transSud, created, nordExpress (+5 more)

### Community 8 - "icon/index.tsx"
Cohesion: 0.03
Nodes (58): AddIcon, AlertCircleIcon, ArrowDownIcon, ArrowLeftIcon, ArrowRightIcon, ArrowUpIcon, AtSignIcon, BellIcon (+50 more)

### Community 9 - "client"
Cohesion: 0.18
Nodes (10): client(), seed_pro_password(), session(), 04 — Data model and first migration, Acceptance criteria, Goal, Out of scope, Scope (+2 more)

### Community 10 - "test_auth.py"
Cohesion: 0.22
Nodes (10): Task 12: Mobile auth (email + password login, register, phone step, role routing), Agency, AgencyRoute, Location, useAgenciesByCity(), useAgenciesByRoute(), apiFetch(), detailFrom() (+2 more)

### Community 11 - "03 — Spike: Google login in Expo Go (throwaway)"
Cohesion: 0.33
Nodes (5): 03 — Spike: Google login in Expo Go (throwaway), Acceptance criteria, Goal, Out of scope, Scope

### Community 12 - "05 — Phone normalisation"
Cohesion: 0.33
Nodes (5): 05 — Phone normalisation, Acceptance criteria, Goal, Out of scope, Scope

### Community 13 - "dependencies"
Cohesion: 0.06
Nodes (34): dependencies, expo-camera@~58.0.14, expo-constants@~58.0.15, @expo/html-elements@^0.12.5, expo-router@~58.0.30, expo-secure-store@~58.0.2, expo-status-bar@~58.0.4, @gluestack-ui/utils@^5.0.1-alpha.0 (+26 more)

### Community 14 - "07 — Seed script and agency API"
Cohesion: 0.33
Nodes (5): 07 — Seed script and agency API, Acceptance criteria, Goal, Out of scope, Scope

### Community 15 - "icon/index.web.tsx"
Cohesion: 0.04
Nodes (56): AddIcon, AlertCircleIcon, ArrowDownIcon, ArrowLeftIcon, ArrowRightIcon, ArrowUpIcon, AtSignIcon, BellIcon (+48 more)

### Community 16 - "auth.py"
Cohesion: 0.15
Nodes (14): login(), read_me(), register(), set_phone(), set_push_token(), _token_out(), LoginIn, PhoneIn (+6 more)

### Community 17 - "10 — Shipment API"
Cohesion: 0.33
Nodes (5): 10 — Shipment API, Acceptance criteria, Goal, Out of scope, Scope

### Community 18 - "fr.ts"
Cohesion: 0.15
Nodes (14): Conventions, NewShipmentScreen(), normalize(), unique(), useAgencies(), CreatedShipment, ShipmentCreateInput, shipmentErrorMessage() (+6 more)

### Community 19 - "auth.test.tsx"
Cohesion: 0.37
Nodes (7): Login(), Phone(), Register(), useAuth(), Field(), FormLink(), Screen()

### Community 20 - "13 — Mobile agency search and info (client)"
Cohesion: 0.33
Nodes (5): 13 — Mobile agency search and info (client), Acceptance criteria, Goal, Out of scope, Scope

### Community 21 - "14 — Mobile create shipment and pickup QR (client)"
Cohesion: 0.33
Nodes (5): 14 — Mobile create shipment and pickup QR (client), Acceptance criteria, Goal, Out of scope, Scope

### Community 22 - "15 — Mobile shipment lists and handover QR (client)"
Cohesion: 0.33
Nodes (5): 15 — Mobile shipment lists and handover QR (client), Acceptance criteria, Goal, Out of scope, Scope

### Community 23 - "@gluestack-ui/utils"
Cohesion: 0.06
Nodes (37): Box, IBoxProps, Box, IBoxProps, boxStyle, Card, ICardProps, cardStyle (+29 more)

### Community 24 - "17 — Deployment and README"
Cohesion: 0.33
Nodes (5): 17 — Deployment and README, Acceptance criteria, Goal, Out of scope, Scope

### Community 25 - "transport-agency"
Cohesion: 0.15
Nodes (12): Backend (SQLite, no Docker), Backend with Docker (Postgres), Deployment (Render, free tier), End-to-end check, Environment variables (see `.env.example`), How it works, Local setup, Mobile (+4 more)

### Community 26 - "form-control/index.tsx"
Cohesion: 0.09
Nodes (29): FormControl, FormControlError, FormControlErrorIcon, formControlErrorIconStyle, formControlErrorStyle, FormControlErrorText, formControlErrorTextStyle, FormControlHelper (+21 more)

### Community 28 - "ApiError"
Cohesion: 0.17
Nodes (9): 02 — Mobile skeleton, Jest, CI, Acceptance criteria, Goal, Out of scope, Scope, Layout, mobile, Tests (+1 more)

### Community 30 - "seed"
Cohesion: 0.16
Nodes (36): Agency, AgencyLocation, Route, seed(), headers_for_client(), names(), test_agency_detail_lists_products_as_list(), test_city_filter_keeps_only_agencies_with_a_location_there() (+28 more)

### Community 31 - "test_transitions.py"
Cohesion: 0.05
Nodes (75): Role, Shipment, ShipmentEvent, ShipmentStatus, User, utcnow(), _check_location(), perform() (+67 more)

### Community 32 - "package.json"
Cohesion: 0.11
Nodes (24): expo-linking@~58.0.16, devDependencies, babel-plugin-module-resolver@^5.0.0, jest@~30.5.2, jest-expo@~58.0.14, react-test-renderer@^19.3.0, tailwindcss@^4.1.18, @testing-library/react-native@^14.1.0 (+16 more)

### Community 33 - "services"
Cohesion: 0.09
Nodes (22): databases, databaseName, name, plan, user, fromDatabase, generateValue, key (+14 more)

### Community 34 - "expo"
Cohesion: 0.08
Nodes (25): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, predictiveBackGestureEnabled, expo, android (+17 more)

### Community 37 - "shipments.py"
Cohesion: 0.17
Nodes (10): ShipmentCreate, fold(), 20 — Destination-first shipment creation flow, Acceptance criteria, Backend, Goal, Mobile, Out of scope (+2 more)

### Community 38 - "tsconfig.json"
Cohesion: 0.25
Nodes (7): compilerOptions, paths, strict, types, extends, include, expo/tsconfig.base

### Community 40 - "AuthContext.tsx"
Cohesion: 0.15
Nodes (19): RootLayout(), queryClient, AuthContext, AuthProvider(), AuthValue, routeFor(), TokenOut, User (+11 more)

### Community 41 - "react"
Cohesion: 0.14
Nodes (21): Button(), Button, ButtonGroup, buttonGroupStyle, ButtonIcon, buttonIconStyle, ButtonSpinner, buttonSpinnerStyle (+13 more)

### Community 43 - "Review Focus"
Cohesion: 0.12
Nodes (15): Global Constraints, Review Focus, Task 10: Shipment API, Task 13: Mobile agency search and info (client), Task 14: Mobile create shipment and pickup QR (client), Task 15: Mobile shipment lists and handover QR (client), Task 17: Deployment and README, Task 20: Destination-first shipment creation flow (+7 more)

### Community 44 - "shipment/[id].tsx"
Cohesion: 0.25
Nodes (22): AgencyScreen(), QrBlock(), ShipmentDetail(), Role, Shipments(), ProHome(), useAgency(), useCancelShipment() (+14 more)

### Community 45 - "22 — Origin city filterable dropdown in new-shipment screen"
Cohesion: 0.29
Nodes (6): 22 — Origin city filterable dropdown in new-shipment screen, Acceptance criteria, Goal, Mobile only, Out of scope, Scope

### Community 46 - "package.json"
Cohesion: 0.47
Nodes (3): run_migrations_offline(), run_migrations_online(), _url()

### Community 49 - "scripts"
Cohesion: 0.33
Nodes (5): normalize_phone(), test_explicit_region_overrides_default(), test_french_formats_all_normalise_to_same_e164(), test_non_numeric_input_raises_value_error(), test_valid_syntax_but_impossible_number_raises_value_error()

### Community 50 - "main.py"
Cohesion: 0.14
Nodes (8): health(), test_health_returns_ok(), 01 — Backend skeleton, Alembic, Docker, CI, Acceptance criteria, Goal, Out of scope, Scope, Task 1: Backend skeleton, Alembic, Docker, CI (backend)

### Community 51 - "expo-constants"
Cohesion: 0.25
Nodes (7): Commands, graphify, Out of scope for the MVP, Rules that must not be broken, Source of truth (read before coding), transport-agency, Workflow

### Community 52 - "expo-linking@~58.0.16"
Cohesion: 0.06
Nodes (29): upgrade(), CompositeNotifier, ExpoPush, get_notifier(), NullEmail, NullNotifier, _post_json(), ResendEmail (+21 more)

### Community 53 - "expo-secure-store"
Cohesion: 0.29
Nodes (6): 12 — Mobile auth (email + password login, register, phone step, role routing), Acceptance criteria, Goal, Out of scope, Scope, user()

### Community 54 - "get_settings"
Cohesion: 0.21
Nodes (6): backend, Layout, Tests, get_settings(), get_engine(), get_session()

### Community 55 - "react-native"
Cohesion: 0.14
Nodes (21): IInputFieldProps, IInputIconProps, IInputProps, IInputSlotProps, Input, InputField, inputFieldStyle, InputIcon (+13 more)

### Community 57 - "21 — Client home: list cities first"
Cohesion: 0.33
Nodes (5): 21 — Client home: list cities first, Acceptance criteria, Goal, Out of scope, Scope

### Community 58 - "test_auth.py"
Cohesion: 0.25
Nodes (12): auth(), make_user(), test_me_returns_user_for_valid_token(), test_me_with_garbage_token_returns_401(), test_me_with_token_of_deleted_user_returns_401(), test_me_without_token_returns_401(), test_put_invalid_phone_returns_422(), test_put_phone_stores_e164() (+4 more)

### Community 59 - "scan.tsx"
Cohesion: 0.17
Nodes (11): decimal(), Scan(), scanErrorMessage(), useScanPreview(), FormError(), FormHint(), mockPermission, mockRequestPermission (+3 more)

### Community 60 - "18 — Email + password auth (replaces Google login)"
Cohesion: 0.33
Nodes (5): 18 — Email + password auth (replaces Google login), Acceptance criteria, Goal, Out of scope, Why

### Community 61 - "toast/index.tsx"
Cohesion: 0.16
Nodes (15): react-native-reanimated@4.7.1, AnimatedView, IToastDescriptionProps, IToastProps, IToastTitleProps, Root, StyledAnimatedView, Toast (+7 more)

### Community 62 - "UserOut"
Cohesion: 0.29
Nodes (6): UserOut, 09 — Scan API, Acceptance criteria, Goal, Out of scope, Scope

### Community 63 - "23 — Agency filterable dropdown in new-shipment screen"
Cohesion: 0.25
Nodes (7): 23 — Agency filterable dropdown in new-shipment screen, Acceptance criteria, Goal, Mobile only, Out of scope, Scope, pickRoute()

### Community 64 - "(client)/index.tsx"
Cohesion: 0.36
Nodes (12): BackLink(), CityRow(), CitySearch(), ClientHome(), Footer(), normalize(), IPressableProps, Pressable (+4 more)

### Community 65 - "badge/index.tsx"
Cohesion: 0.21
Nodes (12): react-native-svg@15.16.0, Badge(), BadgeIcon, badgeIconStyle, badgeStyle, badgeTextStyle, ContextView, IBadgeIconProps (+4 more)

### Community 66 - "config.py"
Cohesion: 0.21
Nodes (3): Settings, test_explicit_driver_and_sqlite_urls_are_unchanged(), test_postgres_url_is_normalised_to_psycopg_driver()

### Community 67 - "24 — Gluestack UI redesign and product identity"
Cohesion: 0.17
Nodes (11): 24 — Gluestack UI redesign and product identity, Acceptance criteria, Context (inspected), Goal, Out of scope, Product identity, Redesign, Rules to respect (+3 more)

### Community 68 - "alert/index.tsx"
Cohesion: 0.23
Nodes (11): Alert, AlertIcon, alertIconStyle, alertStyle, AlertText, alertTextStyle, IAlertIconProps, IAlertProps (+3 more)

### Community 69 - "current_user"
Cohesion: 0.22
Nodes (8): Conventions, current_user(), require_pro(), 06 — Auth core (JWT, current user, phone, push token), Acceptance criteria, Goal, Out of scope, Scope

### Community 70 - "uniwind"
Cohesion: 0.25
Nodes (7): config, { getDefaultConfig }, { withUniwindConfig }, expo@~58.0.23, uniwind@^1.13.2, expo, uniwind

### Community 71 - "@gluestack-ui/core"
Cohesion: 0.32
Nodes (5): @gluestack-ui/core@^5.0.0-alpha.0, GluestackUIProvider(), ModeType, script(), @gluestack-ui/core

### Community 72 - "StateViews.tsx"
Cohesion: 0.39
Nodes (5): Center, ICenterProps, Spinner, spinnerStyle, StyledActivityIndicator

### Community 73 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, android, ios, start, web

### Community 74 - "Icon"
Cohesion: 0.50
Nodes (4): createIconUI(), Icon, iconStyle, StyledUIIcon

### Community 76 - "Icon"
Cohesion: 0.67
Nodes (3): Icon, iconStyle, UIIcon

## Knowledge Gaps
- **2 isolated node(s):** `transport-agency-backend`, `expo/tsconfig.base`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 560 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `fr.ts`, `icon/index.tsx`, `dependencies`, `icon/index.web.tsx`, `fr.ts`, `auth.test.tsx`, `@gluestack-ui/utils`, `form-control/index.tsx`, `package.json`, `AuthContext.tsx`, `shipment/[id].tsx`, `react-native`, `scan.tsx`, `toast/index.tsx`, `(client)/index.tsx`, `badge/index.tsx`, `alert/index.tsx`, `@gluestack-ui/core`, `StateViews.tsx`?**
  _High betweenness centrality (0.220) - this node is a cross-community bridge._
- **Are the 44 inferred relationships involving `User` (e.g. with `current_user()` and `require_pro()`) actually correct?**
  _`User` has 44 INFERRED edges - model-reasoned connections that need verification._
- **What connects `transport-agency-backend`, `expo/tsconfig.base` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `steps` be split into smaller, more focused modules?**
  _Cohesion score 0.06116642958748222 - nodes in this community are weakly interconnected._
- **Why does `client()` connect `client` to `test_auth.py`, `auth.py`, `fr.ts`, `expo-secure-store`, `get_settings`?**
  _High betweenness centrality (0.214) - this node is a cross-community bridge._
- **Are the 23 inferred relationships involving `Role` (e.g. with `require_pro()` and `register()`) actually correct?**
  _`Role` has 23 INFERRED edges - model-reasoned connections that need verification._
- **Should `api` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._