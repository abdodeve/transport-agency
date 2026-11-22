# 25 — Keyboard hides focused form inputs on Android

Status: in progress · Area: mobile · Blocked by: none · Plan: none (bug fix)

## Goal
On Android, focusing a text field located low on a form (for example "Nom du destinataire" in the new-shipment screen) opens the software keyboard **on top of** the field: the user cannot see what is being typed. Every form screen must keep the focused field visible above the keyboard.

## Context (inspected)
- Every screen goes through the shared shell `mobile/src/ui/Screen.tsx`, which wraps its content in a `KeyboardAvoidingView` with:
  `behavior={Platform.OS === 'ios' ? 'padding' : undefined}` → **no behaviour on Android**.
- Expo SDK 58 runs apps edge-to-edge (Android 15+): the `adjustResize` soft-input mode no longer resizes the window, so the OS does not lift the content either. Both mechanisms are missing on Android.
- No screen implements its own keyboard handling: `Screen.tsx` is the only place to fix, so the fix covers auth screens (login/register/phone) and the client/pro screens.
- The overflowing forms are `new-shipment` (recipient name/phone/email at the bottom of a long form) and the auth forms.
- `app.json` has no `android.softwareKeyboardLayoutMode`; adding native config is not required by this fix.

## Scope

### Mobile only
- `mobile/src/ui/Screen.tsx`: enable keyboard avoidance on Android by giving `KeyboardAvoidingView` a defined `behavior` (keep `padding` on iOS, use `height` on Android). Layout, scrolling, safe areas and max width stay unchanged.
- `mobile/__tests__/screen-keyboard.test.tsx` (new): regression test rendering `Screen` with `Platform.OS = 'android'` and asserting the `KeyboardAvoidingView` has a defined behaviour (and `padding` on iOS).

### Out of scope
- New dependencies (for example `react-native-keyboard-controller`), development builds, native project changes.
- Changing `app.json` / `windowSoftInputMode`.
- Redesigning forms or moving fields.

## Acceptance criteria
- [x] On Android, `Screen` renders a `KeyboardAvoidingView` with a defined behaviour (`height`), so the content shrinks when the keyboard opens. (`__tests__/screen-keyboard.test.tsx`, 3 cases)
- [x] On iOS, the behaviour stays `padding`. (`__tests__/screen-keyboard.test.tsx`)
- [ ] Manual check on Android: focusing "Nom du destinataire" keeps the field visible above the keyboard, and the form can still be scrolled/submitted.
- [x] `cd mobile && npx jest && npx tsc --noEmit` pass. (10 suites, 77 tests; tsc clean)
- [ ] `graphify update .` run after the code change.
