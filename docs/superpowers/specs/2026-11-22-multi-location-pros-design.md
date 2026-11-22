# Multi-location pros — design

Date: 2026-11-22
Status: approved and implemented
Supersedes the "one location per pro" rule in
`docs/superpowers/specs/2026-11-05-transport-agency-mvp-design.md`.

## Intent

A pro account must be able to operate at more than one `AgencyLocation`.
The immediate need is to assign the existing pro `pro@pro.com` (user id 4)
to every agency point so scanning can be tested from any location. The
same capability also fits real agencies whose staff cover several points.

## Why

Today `User.location_id` is a single nullable FK. `scan._check_location`
and `transitions._require_pro_at` compare it to the shipment's origin
(pickup) or destination (arrival/handover), so a pro can only act at one
point. With only two pro accounts (Paris, Rabat) most seeded routes
cannot be scanned at all.

## Goals

- A pro can be assigned to 0..N `AgencyLocation` rows.
- Every authorization check uses the full set of assignments:
  - pickup at origin, arrival/handover at destination;
  - shipment visibility (list/get);
  - cancel by an origin pro.
- Existing single-location pros keep working unchanged.
- `pro@pro.com` (id 4) is assigned to all existing locations.
- Schema change ships as an Alembic migration that works on SQLite and
  Postgres (batch mode).

## Non-goals

- Assigning locations to clients (clients never have one).
- An admin UI or API to manage assignments.
- Per-location roles or permissions.
- Multiple agencies per pro (a pro may span locations of different
  agencies, which is the point; there is no extra agency-level rule).

## Approaches considered

**A. Replace `User.location_id` with a `UserLocation` link table
(recommended).** One source of truth. Migration copies existing
`location_id` values into the new table, then drops the column. Queries
become `IN (...)` over the pro's location ids. Costs: one migration, and
`UserOut` changes from `location_id` to `location_ids`.

**B. Keep `User.location_id` and add a link table.** Smaller migration,
but two sources of truth that can drift, and every reader must know
which one wins. Rejected.

**C. Store location ids in a JSON/CSV column on `user`.** No join table,
but loses FK integrity and makes `IN` filters awkward on Postgres.
Rejected.

## Chosen design (A)

### Model

- New table `UserLocation`:
  - `user_id` FK `user.id`, `location_id` FK `agencylocation.id`
  - composite primary key `(user_id, location_id)`
  - index on `location_id` for reverse lookups.
- Remove `User.location_id`.

### Authorization helper

`app/services/pros.py`:

```python
def location_ids(session: Session, user: User) -> set[int]:
    if user.role != Role.pro:
        return set()
    rows = session.exec(
        select(UserLocation.location_id).where(UserLocation.user_id == user.id)
    ).all()
    return set(rows)
```

All checks take the session and call this helper. A pro with no rows is
treated as "at no point" and gets 403.

### Call sites

- `transitions._require_pro_at(session, pro, location_id)`:
  `pro.role == Role.pro and location_id in location_ids(session, pro)`.
- `transitions.cancel`: origin pro when
  `shipment.origin_location_id in location_ids(session, actor)`.
- `scan._check_location(session, pro, shipment, action)`: same set check.
- `shipments._is_involved(session, shipment, user)`: pro is involved when
  the shipment's origin or destination is in the set.
- `shipments.list_shipments`: filter with
  `or_(Shipment.origin_location_id.in_(ids), Shipment.destination_location_id.in_(ids))`;
  an empty set returns no rows.
- `schemas.UserOut`: `location_ids: list[int]` (computed in `auth._token_out`
  and `/me`), replacing `location_id`.
- Mobile `src/auth/AuthContext.tsx` type: `location_ids: number[]`.
  No screen logic reads it.

### Migration `0003_user_locations`

- Create `userlocation` with composite PK and FK constraints.
- `INSERT INTO userlocation (user_id, location_id) SELECT id, location_id FROM user WHERE location_id IS NOT NULL`.
- Batch-drop `user.location_id` (drop FK first).
- Downgrade: re-add `location_id`, copy each user's lowest location id,
  drop `userlocation`.

### Seed / data

- `app/seed.py` creates one `UserLocation` row per seeded pro (same
  `PROS` mapping as today).
- Add `app/assign_pro.py` CLI:
  - `python -m app.assign_pro <email> --all`
  - `python -m app.assign_pro <email> --location-id 3` (repeatable)
  - Idempotent; refuses clients.
- Run `--all` for `pro@pro.com` after migrating `dev.db`.
- Fix `seed_dummy.py` to key locations by `(agency_id, city)` so dummy
  shipments stop pointing at another agency's location (separate bug
  found during diagnosis, included here because it blocks scanning).

### Tests (TDD)

- Update fixtures to create `UserLocation` rows instead of `location_id`.
- New tests:
  - a pro assigned to origin and destination can pickup then arrive;
  - a pro assigned to both can deliver the handover;
  - a pro with no location gets 403 on scan and sees no shipments;
  - `list_shipments` includes shipments for any assigned location;
  - cancel allowed for a pro assigned to the origin, refused for one
    assigned only to the destination.
- Existing scan/transition/shipment tests keep passing with the new
  helper.
- `test_password_auth` asserts `location_ids` instead of `location_id`.
- `test_agencies` seed assertion reads `UserLocation`.

### Docs

- Update the main spec (lines 33, 37, 54, 71, 73) to say "one or more
  assigned agency locations".
- Update the plan and `AGENTS.md` rule.
- Add `docs/issues/26-multi-location-pros.md` and index it.

## Left to the builder

- Exact CLI flag shape and whether `--all` also creates missing rows for
  clients (it must not).
- Whether `/me` computes `location_ids` with a query or a SQLModel
  relationship; query is simpler and avoids lazy-load surprises.
