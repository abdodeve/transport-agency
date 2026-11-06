# 09 — Scan API

Status: done · Area: backend · Blocked by: 06, 08 · Plan: Task 9

## Goal
Let a pro scan a QR token; the API works out the action from the shipment status and the pro's location.

## Scope
- `schemas.py` with `ShipmentOut`, `UserOut` (reused by issue 10).
- `GET /scan/{token}` returns `{action: pickup|arrive|deliver|none, shipment}`.
- `POST /scan/{token}` with optional `price`, `weight_kg`, `client_verified` performs the action and returns the shipment.
- `pickup_token` means pickup when `created`, arrival when `picked_up`/`in_transit`; `handover_token` means delivery when `available_at_agency`.

## Acceptance criteria
- [x] Preview of a pickup token returns action `pickup`.
- [x] Full journey works: pickup, arrive, deliver via tokens.
- [x] Unknown token returns 404; empty or 200-character garbage token returns 404, not 500.
- [x] A client role gets 403.
- [x] Pickup without a price returns 422.

## Out of scope
Mobile scanner (issue 16).
