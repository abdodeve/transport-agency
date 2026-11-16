# 20 — Destination-first shipment creation flow

Status: done · Area: backend + mobile · Blocked by: 19 · Plan: new Task 20

## Goal
Change the new-shipment flow so the sender selects the **destination city first**, then the **origin city**, then the **agency**, then the rest (locations, departure date, recipient info). Currently the user picks an agency on the search screen and arrives at a pre-selected agency in the shipment form.

## Scope

### Backend
- Extend `GET /agencies` with optional `origin_city` and `destination_city` query parameters:
  - `origin_city` filters to agencies that have a route departing from that city
  - `destination_city` filters to agencies that have a route arriving at that city
  - Both together (`?origin_city=Paris&destination_city=Dakar`) returns agencies with at least one `Route` matching that origin→destination pair, with a future departure date
- Accent- and case-insensitive matching (same `fold()` function already used)

### Mobile
- Rewrite `new-shipment.tsx` to be a multi-step form (the `?agencyId=X` parameter is no longer required; the screen may be opened directly):
  1. **Step 1 — Select destination city**: a search input with an autocomplete suggestion list directly under it, showing all served destination cities; typing filters the suggestions and pressing one selects it.
  2. **Step 2 — Select origin city**: after destination is picked, show only origin cities that have a route to that destination (across any agency).
  3. **Step 3 — Select agency**: show agencies with a matching route between the selected origin and destination. The user picks one.
  4. **Step 4 — Select origin location**: pick from the agency's locations in the chosen origin city.
  5. **Step 5 — Select destination location**: pick from the agency's locations in the chosen destination city.
  6. **Step 6 — Select departure date**: pick from available future departures.
  7. **Step 7 — Recipient info**: name, phone, optional email.
- The screen no longer requires `?agencyId=X` from the agency detail page; the existing link may keep passing it, but it is ignored.
- Update `agencies.ts` API hooks to support searching by `origin_city` and `destination_city`.
- The agency detail page is left unchanged (out of scope).

### Tests
- **Backend**: test `GET /agencies?origin_city=X&destination_city=Y` returns the correct agencies filtered by route cities.
- **Mobile**: rewrite existing `new-shipment.test.tsx` to test the new multi-step flow (step-by-step city/agency selection, submit with correct payload).

## Acceptance criteria
- [x] `GET /agencies?origin_city=Paris&destination_city=Dakar` returns only agencies with a route matching that pair.
- [x] `GET /agencies?origin_city=Yaounde&destination_city=Douala` returns the agency with a route departing Yaoundé (accent-insensitive).
- [x] `GET /agencies?destination_city=DAKAR` returns agencies with routes arriving in Dakar (case-insensitive).
- [x] Backend tests pass (`uv run pytest && uv run ruff check .`).
- [x] Mobile lets the user pick destination city, then origin city, then agency, then continue to locations/date/recipient.
- [x] Mobile submit sends the same `ShipmentCreate` payload as before.
- [x] Mobile tests pass (`npx jest && npx tsc --noEmit`).
- [x] The QR success screen works identically.
- [x] Typing in the city search filters the suggestion list under the input.
- [x] Pressing a city suggestion selects it and hides the suggestions.
- [x] A query with no matching city shows the French empty message.

## Out of scope
Backend endpoints to list all unique cities (the mobile app can collect unique cities from the `GET /agencies` response). Changing the role of the agency detail page as an entry point.