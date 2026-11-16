# 21 — Client home: list cities first

Status: done · Area: mobile · Blocked by: 20 · Plan: new Task 21

## Goal
As a client, the first screen lists the **cities served** by the agencies (searchable), instead of the agencies themselves. Tapping a city shows the agencies that serve it; tapping an agency keeps the existing detail → "Envoyer un colis" flow.

## Scope
- `mobile/app/(client)/index.tsx`:
  - On mount, fetch all agencies (`useAgencies('')`) and derive the unique served cities from their `locations`.
  - Step 1: a search input (`fr.agencies.citySearchPlaceholder`) plus a list of served cities. Typing filters the city list (accent- and case-insensitive). No match shows a French empty message.
  - Step 2: tapping a city fetches `GET /agencies?city=<city>` (new `useAgenciesByCity` hook) and lists the agencies serving it, with a way to change the city.
  - Tapping an agency still navigates to `/agency/[id]` (unchanged).
  - Keep the "Mes colis" link and the sign-out button.
- `mobile/src/api/agencies.ts`: add `useAgenciesByCity(city: string)`, enabled only when a city is selected.
- `mobile/src/i18n/fr.ts`: add the French strings for the city step (`citySearchPlaceholder`, `chooseCity`, `agenciesInCity`, `changeCity`, `noCity`).
- Tests: rewrite the `ClientHome` tests in `mobile/__tests__/agencies.test.tsx`.

## Acceptance criteria
- [x] The client home lists served cities and does not list agency names before a city is chosen.
- [x] The cities are unique and come from the agencies' locations.
- [x] Typing filters the city list, accent- and case-insensitively (`lyon` matches `Lyon`, `yaounde` matches `Yaoundé`).
- [x] Tapping a city calls `GET /agencies?city=<city>` and lists the agencies that serve it.
- [x] Selecting another city is possible from the agency list.
- [x] Empty states are shown in French (no city match, no agency in the city).
- [x] The agency detail screen and its "send a parcel" entry point are unchanged.
- [x] `npx jest` and `npx tsc --noEmit` pass.

## Out of scope
Backend changes (the `city` filter already exists), the new-shipment flow (issue 20), the pro screens and the agency detail screen. Changing the pro list.