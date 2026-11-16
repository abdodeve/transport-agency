# 23 — Agency filterable dropdown in new-shipment screen

Status: done · Area: mobile · Blocked by: none · Plan: none (UX improvement)

## Goal
In the new-shipment screen (`new-shipment.tsx`), the "Agence" section currently shows a plain list of `Pressable` text items. Change it to a **filterable dropdown with a search input**, matching the same UX pattern as the origin/destination city inputs.

## Scope

### Mobile only
- `mobile/app/(client)/new-shipment.tsx`:
  - Replace the `<Options>` component for agency with a search input + suggestion list (same autocomplete pattern as city inputs).
  - The input shows the label "Agence" and placeholder "Rechercher par ville ou nom".
  - Typing filters the suggestion list (case-insensitive matching against agency name).
  - Pressing a suggestion selects it and shows the selected agency name; suggestions hide.
  - Selecting a new agency resets origin location, destination location, and route (same as current behaviour).
  - When no agency is selected yet, the input is empty and all agencies are shown as suggestions.
  - No matching agency shows a French empty message (`fr.agencies.empty`).
- `mobile/src/i18n/fr.ts`: reuse existing `fr.agencies.searchPlaceholder` and `fr.agencies.empty`.
- `mobile/__tests__/new-shipment.test.tsx`:
  - Update `pickRoute()` to use the agency search input.
  - Update existing agency tests and add new ones for the search/filter behaviour.

### Out of scope
- The destination city, origin city, location, date, and recipient steps (unchanged).
- Filtering agencies by route (not the current behaviour — all agencies shown).
- Backend changes (none needed).

## Acceptance criteria
- [x] Agency shows a search input + suggestion list instead of a plain text list.
- [x] Typing filters the agency suggestions (case-insensitive).
- [x] Pressing a suggestion selects it, resets downstream selections (locations, route).
- [x] No matching agency shows the French empty message.
- [x] All existing tests pass (updated for new UI).
- [x] `npx jest` and `npx tsc --noEmit` pass.