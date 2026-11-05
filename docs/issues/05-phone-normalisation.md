# 05 — Phone normalisation

Status: in progress · Area: backend · Blocked by: 01 · Plan: Task 5

## Goal
One function that turns user-typed phone numbers into E.164 so recipient linking by phone works reliably.

## Scope
- `app/phone.py`: `normalize_phone(raw: str, region: str | None = None) -> str`, region defaulting to `Settings.default_phone_region` (France). Raises `ValueError` on invalid input. Uses the `phonenumbers` library.

## Acceptance criteria
- [x] `"06 12 34 56 78"`, `"0612345678"` and `"+33612345678"` all return `"+33612345678"`.
- [x] `"abc"` raises `ValueError`.
- [ ] CI is green.

## Out of scope
OTP or any verification that the user owns the number.
