# 14 — Mobile create shipment and pickup QR (client)

Status: done · Area: mobile · Blocked by: 10, 13 · Plan: Task 14

## Goal
A sender registers a parcel and gets a QR code for the pro to scan.

## Scope
- `useCreateShipment()` mutation.
- Screen flow: origin city → origin location → destination city (only cities the chosen agency's routes reach) → destination location → departure → recipient name, phone, optional email → submit.
- Success screen showing `react-native-qrcode-svg` with the `pickup_token`.

## Acceptance criteria
- [x] Destination cities are limited to those the chosen agency serves.
- [x] Submit is disabled until recipient name and phone are filled.
- [x] The success screen renders the QR with the pickup token.
- [x] API validation errors (422) are shown in French.

## Out of scope
Favourite recipients.
