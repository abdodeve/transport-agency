# 15 — Mobile shipment lists and handover QR (client)

Status: done · Area: mobile · Blocked by: 10, 12 · Plan: Task 15

## Goal
Senders follow their shipments; recipients see incoming parcels and get the handover QR once available.

## Scope
- Screens `(client)/shipments` (tabs: sent / incoming) and `(client)/shipment/[id]`.
- French labels for all six statuses in `fr.ts`.
- Handover QR shown to the recipient only when `handover_token` exists.
- Cancel button for the sender, visible only in `created`.

## Acceptance criteria
- [x] Sent and incoming tabs list the right shipments.
- [x] Each status shows its French label.
- [x] Incoming shipment with a handover token shows the QR; without one, no QR.
- [x] Cancel is hidden unless the status is `created`.

## Out of scope
Push-notification handling UI beyond opening the app.
