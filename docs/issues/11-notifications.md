# 11 — Notifications (push on arrival, invite email)

Status: done · Area: backend · Blocked by: 08, 10 · Plan: Task 11

## Goal
Notify the recipient when the parcel is available, and invite them by email when they have no account.

## Scope
- `Notifier` protocol: `send_push(token, title, body)`, `send_invite_email(to, sender_name)`; real implementation uses the Expo push API and Resend; a `NullNotifier` when keys are absent; a fake notifier for tests.
- Invite sent on shipment creation only if the recipient email is given and no user has that phone.
- Push sent from `arrive` if the recipient has a push token.
- Notification failures are logged and never fail the request.

## Acceptance criteria
- [x] Invite sent when email given and no account; not sent when an account exists or no email was given.
- [x] Push sent on arrival to a recipient with a token.
- [x] A notifier exception does not fail the arrival scan.

## Out of scope
WhatsApp, sender notifications.
