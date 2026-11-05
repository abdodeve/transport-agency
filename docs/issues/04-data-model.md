# 04 — Data model and first migration

Status: in progress · Area: backend · Blocked by: 01 · Plan: Task 4

## Goal
SQLModel tables for the whole MVP, the first Alembic migration, and shared test fixtures.

## Scope
- Enums `Role(client, pro)` and `ShipmentStatus(created, picked_up, in_transit, available_at_agency, delivered, cancelled)`.
- Tables: `Agency`, `AgencyLocation`, `Route`, `User`, `Shipment`, `ShipmentEvent` (fields as listed in plan Task 4 and the spec's data model). `User` has `password_hash: str | None` (no Google subject); it is included here so `0001_initial` already has it.
- Migration `0001_initial` generated with autogenerate and verified on SQLite.
- `tests/conftest.py`: `session` fixture (in-memory SQLite, tables created for tests only) and `client` fixture (`TestClient` with `get_session` overridden).

## Acceptance criteria
- [x] `test_shipment_roundtrip`: a shipment is saved and reloaded with `status == created` and its `pickup_token`.
- [x] `alembic upgrade head` succeeds on a fresh SQLite file.
- [ ] CI is green.

## Out of scope
Endpoints, seed data.
