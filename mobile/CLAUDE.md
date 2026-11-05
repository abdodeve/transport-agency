# mobile

Expo (managed) + React Native + TypeScript, expo-router. Root rules in `../CLAUDE.md` also apply. These are the planned conventions; adjust this file when the first issues set the real structure.

## Layout
- `app/` expo-router screens: `(auth)/` login and phone, `(client)/` agency search, new shipment, shipment lists, `(pro)/` home and scanner
- `src/api/` `client.ts` (`apiFetch`, `setAuthToken`, `ApiError`), `queryClient.ts`, and one file per resource with TanStack Query hooks
- `src/auth/` `AuthContext` and `useAuth()`
- `src/i18n/fr.ts` every user-visible string
- `__tests__/` Jest + React Native Testing Library

## Conventions
- Server data goes through TanStack Query hooks (`useAgencies`, `useCreateShipment`, ...). No fetching inside components.
- Auth token is stored in `expo-secure-store`; never in AsyncStorage.
- No hardcoded French text in components; add it to `fr.ts`.
- Show API 422 errors as French messages; never show raw `detail` strings.
- QR codes: render with `react-native-qrcode-svg`; scan with `expo-camera`.
- Role routing: no user → `(auth)/login`; no phone → `(auth)/phone`; `client` → `(client)`; `pro` → `(pro)`.
- Auth is email + password (login and register screens); no Google login.

## Tests
- Test first, with Testing Library queries by text or role, not implementation details.
- Mock `expo-camera` in Jest (the camera cannot run there); test the permission-denied state explicitly.
- Run `npx jest` and `npx tsc --noEmit` before finishing any issue.
