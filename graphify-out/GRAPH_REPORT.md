# Graph Report - transport-agency  (2026-11-05)

## Corpus Check
- 35 files · ~9,263 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 4, .example 1, .ini 1)

## Summary
- 247 nodes · 236 edges · 30 communities (27 shown, 3 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- env.py
- Review Focus
- Settings
- backend
- api
- transport-agency MVP — Design
- get_session
- healthcheck
- transport-agency
- transport-issue
- 02 — Mobile skeleton, Jest, CI
- 03 — Spike: Google login in Expo Go (throwaway)
- 05 — Phone normalisation
- 06 — Auth API
- 07 — Seed script and agency API
- 08 — Shipment transition service
- 09 — Scan API
- 10 — Shipment API
- 11 — Notifications (push on arrival, invite email)
- 12 — Mobile auth (Google login, phone step, role routing)
- 13 — Mobile agency search and info (client)
- 14 — Mobile create shipment and pickup QR (client)
- 15 — Mobile shipment lists and handover QR (client)
- 16 — Mobile pro scanner and list
- 17 — Deployment and README
- transport-agency
- mobile
- Issues
- transport-agency-backend

## God Nodes (most connected - your core abstractions)
1. `Review Focus` - 18 edges
2. `transport-agency MVP — Design` - 14 edges
3. `get_settings()` - 7 edges
4. `get_session()` - 7 edges
5. `Settings` - 6 edges
6. `api` - 6 edges
7. `transport-issue` - 6 edges
8. `transport-agency` - 6 edges
9. `db` - 5 edges
10. `healthcheck` - 5 edges

## Surprising Connections (you probably didn't know these)
- `Scope` --references--> `Settings`  [INFERRED]
  docs/issues/01-backend-skeleton.md → backend/app/config.py
- `Task 6: Auth API` --references--> `Settings`  [INFERRED]
  docs/superpowers/plans/2026-11-05-transport-agency-mvp.md → backend/app/config.py
- `Scope` --references--> `get_session()`  [INFERRED]
  docs/issues/04-data-model.md → backend/app/db.py
- `Task 1: Backend skeleton, Alembic, Docker, CI (backend)` --references--> `get_session()`  [INFERRED]
  docs/superpowers/plans/2026-11-05-transport-agency-mvp.md → backend/app/db.py
- `Task 4: Data model, first migration, test fixtures` --references--> `get_session()`  [INFERRED]
  docs/superpowers/plans/2026-11-05-transport-agency-mvp.md → backend/app/db.py

## Import Cycles
- None detected.

## Communities (30 total, 3 thin omitted)

### Community 0 - "env.py"
Cohesion: 0.14
Nodes (5): run_migrations_offline(), run_migrations_online(), _url(), get_settings(), get_engine()

### Community 1 - "Review Focus"
Cohesion: 0.11
Nodes (17): Global Constraints, Review Focus, Task 10: Shipment API, Task 11: Notifications (push on arrival, email invite), Task 12: Mobile auth (Google login, phone step, role routing), Task 13: Mobile agency search and info (client), Task 14: Mobile create shipment and pickup QR (client), Task 15: Mobile shipment lists and handover QR (client) (+9 more)

### Community 2 - "Settings"
Cohesion: 0.12
Nodes (10): Settings, health(), test_health_returns_ok(), 01 — Backend skeleton, Alembic, Docker, CI, Acceptance criteria, Goal, Out of scope, Scope (+2 more)

### Community 3 - "backend"
Cohesion: 0.12
Nodes (15): defaults, runs-on, steps, run, jobs, backend, name, on (+7 more)

### Community 4 - "api"
Cohesion: 0.13
Nodes (14): build, depends_on, env_file, environment, ports, condition, db, path (+6 more)

### Community 5 - "transport-agency MVP — Design"
Cohesion: 0.13
Nodes (14): Additional decisions (builder's calls, from design review), Anti-goals, Constraints and risks, Data model (outline), Goals, Intent, Left to the builder, Non-goals (deferred) (+6 more)

### Community 6 - "get_session"
Cohesion: 0.14
Nodes (11): get_session(), backend, Conventions, Layout, Tests, 04 — Data model and first migration, Acceptance criteria, Goal (+3 more)

### Community 7 - "healthcheck"
Cohesion: 0.17
Nodes (12): environment, healthcheck, image, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, interval (+4 more)

### Community 8 - "transport-agency"
Cohesion: 0.29
Nodes (6): Commands, Out of scope for the MVP, Rules that must not be broken, Source of truth (read before coding), transport-agency, Workflow

### Community 9 - "transport-issue"
Cohesion: 0.29
Nodes (6): 1. Load, 2. Build, 3. Close, Red flags, Rules, transport-issue

### Community 10 - "02 — Mobile skeleton, Jest, CI"
Cohesion: 0.33
Nodes (5): 02 — Mobile skeleton, Jest, CI, Acceptance criteria, Goal, Out of scope, Scope

### Community 11 - "03 — Spike: Google login in Expo Go (throwaway)"
Cohesion: 0.33
Nodes (5): 03 — Spike: Google login in Expo Go (throwaway), Acceptance criteria, Goal, Out of scope, Scope

### Community 12 - "05 — Phone normalisation"
Cohesion: 0.33
Nodes (5): 05 — Phone normalisation, Acceptance criteria, Goal, Out of scope, Scope

### Community 13 - "06 — Auth API"
Cohesion: 0.33
Nodes (5): 06 — Auth API, Acceptance criteria, Goal, Out of scope, Scope

### Community 14 - "07 — Seed script and agency API"
Cohesion: 0.33
Nodes (5): 07 — Seed script and agency API, Acceptance criteria, Goal, Out of scope, Scope

### Community 15 - "08 — Shipment transition service"
Cohesion: 0.33
Nodes (5): 08 — Shipment transition service, Acceptance criteria, Goal, Out of scope, Scope

### Community 16 - "09 — Scan API"
Cohesion: 0.33
Nodes (5): 09 — Scan API, Acceptance criteria, Goal, Out of scope, Scope

### Community 17 - "10 — Shipment API"
Cohesion: 0.33
Nodes (5): 10 — Shipment API, Acceptance criteria, Goal, Out of scope, Scope

### Community 18 - "11 — Notifications (push on arrival, invite email)"
Cohesion: 0.33
Nodes (5): 11 — Notifications (push on arrival, invite email), Acceptance criteria, Goal, Out of scope, Scope

### Community 19 - "12 — Mobile auth (Google login, phone step, role routing)"
Cohesion: 0.33
Nodes (5): 12 — Mobile auth (Google login, phone step, role routing), Acceptance criteria, Goal, Out of scope, Scope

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
Cohesion: 0.33
Nodes (5): How it works, Repository, Setup and running, transport-agency, Working on it

### Community 26 - "mobile"
Cohesion: 0.40
Nodes (4): Conventions, Layout, mobile, Tests

## Knowledge Gaps
- **1 isolated node(s):** `transport-agency-backend`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 176 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Review Focus` connect `Review Focus` to `Settings`, `get_session`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `get_session()` (e.g. with `Layout` and `Scope`) actually correct?**
  _`get_session()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `transport-agency-backend` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `env.py` be split into smaller, more focused modules?**
  _Cohesion score 0.14210526315789473 - nodes in this community are weakly interconnected._
- **Why does `Task 1: Backend skeleton, Alembic, Docker, CI (backend)` connect `Settings` to `Review Focus`, `get_session`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `Settings` (e.g. with `Scope` and `Task 1: Backend skeleton, Alembic, Docker, CI (backend)`) actually correct?**
  _`Settings` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `Review Focus` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._