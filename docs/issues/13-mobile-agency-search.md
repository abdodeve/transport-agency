# 13 — Mobile agency search and info (client)

Status: done · Area: mobile · Blocked by: 07, 12 · Plan: Task 13

## Goal
A client can search agencies by city or name and see what each one accepts and when it departs.

## Scope
- `useAgencies(q)` and `useAgency(id)` TanStack Query hooks.
- Screens `(client)/index` (search + list) and `(client)/agency/[id]` (accepted products, routes with departure and estimated arrival dates in French format).

## Acceptance criteria
- [x] Typing a query refetches and lists agencies.
- [x] The agency screen shows accepted products and route dates.
- [x] Empty results show a French empty-state message.

## Out of scope
Geolocation and maps.
