# 26 — Multi-location pros

Status: done

Design: `docs/superpowers/specs/2026-11-22-multi-location-pros-design.md`
Plan: Task 26 in `docs/superpowers/plans/2026-11-05-transport-agency-mvp.md`

## Scope

- `UserLocation` link table replaces `User.location_id`.
- `pros.location_ids` is the only authorization source for scan,
  transitions, shipment visibility and cancel.
- `UserOut.location_ids`.
- Alembic `0003` copies existing assignments then drops `location_id`.
- `python -m app.assign_pro <email> --all`.
- `seed_dummy` keys locations by `(agency_id, city)`.
