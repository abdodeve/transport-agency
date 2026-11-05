# 10 — Shipment API

Status: todo · Area: backend · Blocked by: 05, 06, 08, 09 · Plan: Task 10

## Goal
Create and read shipments, with recipient linking by phone and the right visibility per role.

## Scope
- `POST /shipments` (client; requires phone set): validates that both locations belong to `route.agency_id`, cities match the route, departure date is not in the past, phone and email are valid.
- `GET /shipments?role=sent|incoming`: clients see sent (own) or incoming (`recipient_phone == user.phone`); `pickup_token` only for the sender, `handover_token` only for the recipient once it exists; pros see shipments whose origin or destination is their location.
- `GET /shipments/{id}` (sender, recipient or pro of an involved location, else 403) and `POST /shipments/{id}/cancel`.
- Status shown after `sync_in_transit`.

## Acceptance criteria
- [ ] Create returns a `pickup_token` and status `created`.
- [ ] Locations of different agencies, route city mismatch, and past departure each return 422.
- [ ] A recipient typed as `06 12 34 56 78` appears in the incoming list of the user registered as `+33612345678`.
- [ ] The recipient never sees `pickup_token`.
- [ ] Sender equals recipient sees the shipment in both lists.
- [ ] Unrelated client gets 403; cancel after pickup returns 409.

## Out of scope
Notifications (issue 11).
