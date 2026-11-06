# 12 — Mobile auth (email + password login, register, phone step, role routing)

Status: done · Area: mobile · Blocked by: 06, 18 · Plan: Task 12

## Goal
Log in or register with email and password, give a phone number once, and land on the right area for the role.

## Scope
- `AuthContext` / `useAuth()`: `user`, `loading`, `signIn(email, password)`, `register(email, password, name)`, `savePhone(phone)`, `signOut()`; token kept in `expo-secure-store`.
- Screens `(auth)/login`, `(auth)/register` and `(auth)/phone`.
- Routing: signed out → login; no phone → phone step; role `client` → `(client)`; role `pro` → `(pro)`.
- Register the Expo push token with `PUT /me/push-token` after login.

## Acceptance criteria
- [x] Login screen shown when signed out, with a link to the register screen.
- [x] Wrong password (401) and existing email on register (409) show French errors.
- [x] Redirect to the phone step when the user has no phone.
- [x] Invalid phone shows a French error from the 422.
- [x] A pro user lands on the pro home.
- [x] All strings in `fr.ts`; `npx jest` and `tsc` pass.

## Out of scope
Business screens.
