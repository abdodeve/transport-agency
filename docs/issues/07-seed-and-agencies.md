# 07 — Seed script and agency API

Status: done · Area: backend · Blocked by: 06 · Plan: Task 7

## Goal
Seed agencies, locations, routes and pro accounts, and expose agency search for clients.

## Scope
- `app/seed.py`: idempotent `seed(session)`; run with `python -m app.seed`. Creates 2 agencies, locations in at least 3 cities, routes with future dates, 2 pro users.
- `GET /agencies?q=&city=` and `GET /agencies/{id}`; each agency includes locations, accepted products and upcoming routes (departure date >= today). `q` matches agency or city name, case- and accent-insensitive. Auth required.

## Acceptance criteria
- [x] `q="yaounde"` finds a location in "Yaoundé".
- [x] Agency name search is case-insensitive.
- [x] Past routes are excluded.
- [x] Seeding twice creates no duplicates.
- [x] Unauthenticated request returns 401.

## Out of scope
Admin UI, geolocation search.
