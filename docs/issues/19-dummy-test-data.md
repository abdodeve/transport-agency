# 19 — Dummy test data for all tables

Status: done · Area: backend · Blocked by: 18 · Plan: new Task 19

## Goal
Add a "dummy data" seed script that populates all tables with sample data for manual testing and demo purposes. The existing `seed.py` creates agencies, locations, routes and pros; this adds client users, shipments in every status, and their events.

## Scope
- `app/seed_dummy.py`: idempotent `seed_dummy(session)`; run with `python -m app.seed_dummy`. Creates:
  - 2 client users with phone numbers, one verified (`identity_verified=True`), one not
  - 2 more client users acting as recipients
  - At least 1 shipment per status (`created`, `picked_up`, `in_transit`, `available_at_agency`, `delivered`, `cancelled`)
  - Corresponding `ShipmentEvent` rows for each non-`created` status
  - All shipments reference existing agencies, locations, routes and users from `seed.py`

## Acceptance criteria
- [x] Running `python -m app.seed_dummy` after `python -m app.seed` populates all 5 tables (User, Shipment, ShipmentEvent) without errors.
- [x] At least 6 shipments exist after seeding, covering all statuses.
- [x] Each non-`created` shipment has at least one `ShipmentEvent`.
- [x] Running `seed_dummy` twice creates no duplicates (idempotent).
- [x] Client users have real-looking names and French phone numbers (e.g. `+33611223344`).
- [x] A `delivered` shipment has a full event chain: created → picked_up → in_transit → available_at_agency → delivered.
- [x] A `cancelled` shipment was cancelled by a pro while in `created` status.

## Out of scope
Admin UI, new API endpoints, modifying the existing `seed.py`.