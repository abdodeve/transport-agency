# 16 — Mobile pro scanner and list

Status: todo · Area: mobile · Blocked by: 09, 10, 12 · Plan: Task 16

## Goal
A pro scans a QR code and completes pickup, arrival or handover, and sees the shipments of their location.

## Scope
- `useScanPreview(token)` and `useScanAction()` over `GET/POST /scan/{token}`.
- Scan screen using `expo-camera`: after a scan, show the pickup form (price, kg, "client vérifié" checkbox only when the sender is not yet verified) or a single confirm button for arrival or handover.
- Pro home listing shipments of the assigned location.

## Acceptance criteria
- [ ] Camera permission denied shows a French message and a retry button.
- [ ] A pickup token shows the price and kg form.
- [ ] The verified checkbox is hidden when the sender is already verified.
- [ ] Arrival and handover show only a confirm button.
- [ ] Unknown token (404) shows a French error and allows scanning again.

## Out of scope
Offline scanning.
