# 22 — Origin city filterable dropdown in new-shipment screen

Status: done · Area: mobile · Blocked by: none · Plan: none (UX improvement)

## Goal
In the new-shipment screen (`new-shipment.tsx`), the "Ville de départ" (origin city) section currently shows a plain list of `Pressable` text items. Change it to a **filterable dropdown with a search input**, matching the same UX pattern as the destination city ("Ville d'arrivée") input above it.

## Scope

### Mobile only
- `mobile/app/(client)/new-shipment.tsx`:
  - Replace the `<Options>` component for origin city with a search input + suggestion list (same autocomplete pattern as destination city).
  - The input shows the label "Ville de départ" and placeholder "Rechercher une ville".
  - Typing filters the suggestion list (accent- and case-insensitive), using the existing `normalize()` function.
  - Pressing a suggestion selects it and shows the selected city name in the input.
  - When no origin city is selected yet, the input is empty and all origin cities are shown as suggestions.
  - No matching city shows the French empty message.
  - Selecting a new origin city resets agency, origin location, destination location, and route (same as current behaviour).
- `mobile/src/i18n/fr.ts`: no new strings needed (`searchCity` and `noCityFound` already exist under `shipment`).
- `mobile/__tests__/new-shipment.test.tsx`:
  - Update existing origin-city tests and add new ones for the search/filter behaviour.

### Out of scope
- The destination city step (unchanged).
- The agency, location, date, and recipient steps (unchanged).
- Backend changes (none needed).
- Any other screen.

## Acceptance criteria
- [x] Origin city shows a search input + suggestion list instead of a plain text list.
- [x] Typing filters the origin city suggestions (accent/case-insensitive).
- [x] Pressing a suggestion selects it, resets downstream selections (agency, locations, route).
- [x] No matching origin city shows the French empty message.
- [x] All existing tests pass (updated for new UI).
- [x] `npx jest` and `npx tsc --noEmit` pass.