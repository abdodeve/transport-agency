# 03 — Spike: Google login in Expo Go (throwaway)

Status: cancelled · Area: mobile · Blocked by: 02 · Plan: Task 3

> Cancelled: Google login was dropped in favour of email + password (see issue 18). Nothing to do here; the spike code has been removed.

## Goal
Find out whether Google login works in Expo Go with the current Expo SDK, before the auth issues are built.

## Scope
- On a throwaway branch, build one screen using `expo-auth-session` Google login on a real phone and obtain a Google ID token.
- Write the findings to `docs/superpowers/notes/google-login-spike.md`: works / does not work in Expo Go, the redirect configuration used, which OAuth client IDs are required (and how to create them in Google Cloud).
- If it fails: document the development-build fallback steps (the spec allows a dev build installed on testers' phones).
- Delete the throwaway code; keep only the note.

## Acceptance criteria
- [ ] The note exists and states a clear decision: Expo Go, or dev build.
- [ ] No spike code remains in the repo.

## Out of scope
Backend verification of the token (issue 06), real login screens (issue 12).
