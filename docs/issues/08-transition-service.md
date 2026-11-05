# 08 — Shipment transition service

Status: todo · Area: backend · Blocked by: 04 · Plan: Task 8

## Goal
One module that owns every status change, enforcing order, role and location, and logging events.

## Scope
`app/services/transitions.py` with `TransitionError(status_code)`, `pickup`, `sync_in_transit`, `arrive`, `deliver`, `cancel` (signatures in plan Task 8). Pickup requires the pro at the origin location, price and kg, and the "client verified" flag when the sender is not yet verified (sets the flag). In transit is lazy: `picked_up` becomes `in_transit` once the route's departure date has passed. Arrival creates the handover token. Cancel: sender only while `created`; origin pro until picked up.

## Acceptance criteria
- [ ] Pickup sets `picked_up` with price and weight; sets sender `identity_verified`.
- [ ] Unverified sender without the checkbox is refused and nothing changes.
- [ ] Late pickup ends in `in_transit` with two events.
- [ ] Pickup twice returns 409 and adds no event.
- [ ] A pro at the wrong location gets 403 on pickup, arrive and deliver.
- [ ] Arrive from `created` returns 409; arrive creates the handover token; deliver before arrive returns 409.
- [ ] Cancel rules as above (409 after pickup).

## Out of scope
HTTP endpoints (issues 09, 10), notifications (issue 11).
