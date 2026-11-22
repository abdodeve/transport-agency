# Issues

Local issue tracker for the MVP. One file per issue, derived from `docs/superpowers/plans/2026-11-05-transport-agency-mvp.md` (the detailed steps, signatures and tests live there). Design: `docs/superpowers/specs/2026-11-05-transport-agency-mvp-design.md`.

Each issue has a `Status:` line (`todo` / `in progress` / `done`). Update it by hand when you start or finish an issue.

## Order

| # | Issue | Area | Blocked by |
|---|---|---|---|
| 01 | Backend skeleton, Alembic, Docker, CI | backend | none |
| 02 | Mobile skeleton, Jest, CI | mobile | 01 (shares the CI file) |
| 03 | ~~Spike: Google login in Expo Go~~ (cancelled) | mobile | 02 |
| 04 | Data model and first migration | backend | 01 |
| 05 | Phone normalisation | backend | 01 |
| 06 | Auth API | backend | 04, 05 |
| 07 | Seed script and agency API | backend | 06 |
| 08 | Shipment transition service | backend | 04 |
| 09 | Scan API | backend | 06, 08 |
| 10 | Shipment API | backend | 05, 06, 08, 09 |
| 11 | Notifications (push, invite email) | backend | 08, 10 |
| 12 | Mobile auth | mobile | 06, 18 |
| 13 | Mobile agency search and info | mobile | 07, 12 |
| 14 | Mobile create shipment and pickup QR | mobile | 10, 13 |
| 15 | Mobile shipment lists and handover QR | mobile | 10, 12 |
| 16 | Mobile pro scanner and list | mobile | 09, 10, 12 |
| 17 | Deployment and README | infra | all |
| 18 | Email + password auth (replaces Google login) | backend | 04, 06, 07 |
| 19 | Dummy test data for all tables | backend | 18 |
| 20 | Destination-first shipment creation flow | backend + mobile | 19 |
| 21 | Client home: list cities first | mobile | 20 |
| 24 | Gluestack UI redesign and product identity | mobile | none |
| 25 | Keyboard hides focused form inputs on Android | mobile | none |
| 26 | Multi-location pros | backend | 04, 09, 10 |

Suggested first sequence: 01 → 02 → 04 → 05 → 06 → 07 → 18 → 19 → 20 → 21 → the rest in numeric order (03 is cancelled; 12 needs 18).
