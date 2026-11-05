# 02 — Mobile skeleton, Jest, CI

Status: done · Area: mobile · Blocked by: 01 · Plan: Task 2

## Goal
An Expo + TypeScript app with expo-router, a TanStack Query provider, an API client, a French strings file and a working Jest setup, plus a CI job.

## Scope
- `mobile/` from the Expo TypeScript template with expo-router.
- `src/api/client.ts`: `apiFetch<T>(path, init?)`, `setAuthToken(token | null)`, `ApiError {status, detail}`; base URL from `EXPO_PUBLIC_API_URL`.
- `src/api/queryClient.ts` and `QueryClientProvider` in `app/_layout.tsx`.
- `src/i18n/fr.ts` (French strings; no i18n library).
- jest-expo + React Native Testing Library configured.
- CI `mobile` job (npm ci, `tsc --noEmit`, jest), path-filtered to `mobile/**`.

## Acceptance criteria
- [x] Test: adds bearer token after `setAuthToken`.
- [x] Test: throws `ApiError` with status and detail on 422.
- [x] `npx jest` and `npx tsc --noEmit` pass.
- [x] App starts in Expo Go and shows a placeholder screen.

## Out of scope
Auth screens, any business screen.
