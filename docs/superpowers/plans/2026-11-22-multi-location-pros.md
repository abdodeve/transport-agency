# Multi-location pros Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let a pro be assigned to several `AgencyLocation`s, move every authorization check onto that set, and assign `pro@pro.com` (user 4) to all locations.

**Architecture:** Add a `UserLocation` link table (composite PK `user_id` + `location_id`) and a single helper `pros.location_ids(session, user)`. Scan, transitions and shipment visibility all read that set. Remove `User.location_id` in an Alembic batch migration that copies existing values first. `UserOut` exposes `location_ids`. A small `app.assign_pro` CLI assigns locations to a pro.

**Tech Stack:** FastAPI, SQLModel, Alembic (batch mode), pytest, SQLite/Postgres, Expo/React Native (type-only change).

**Spec:** `docs/superpowers/specs/2026-11-22-multi-location-pros-design.md`

## Global Constraints

- Python is managed with `uv`; run backend commands from `backend/`.
- Backend checks: `uv run pytest` and `uv run ruff check .`.
- Mobile checks: `npx jest` and `npx tsc --noEmit` from `mobile/`.
- Schema changes go through Alembic in batch mode; no `create_all` outside tests.
- Every shipment status change stays in `backend/app/services/transitions.py`.
- No new dependencies.
- All user-visible text stays French in `mobile/src/i18n/fr.ts`; this change adds none.
- Do not commit, push or create branches (root `AGENTS.md`).
- After code changes, run `graphify update .` from the repo root.
- Do not read or write secrets; `backend/.env` stays untouched.

## Review Focus

- A pro assigned to both the origin and destination of one shipment must still get the action derived from status (`pickup` → `arrive`), not from location.
- A pro with zero locations must get 403 on scan and an empty shipment list, never a 500.
- A pro assigned only to the destination must not cancel a `created` shipment.
- Existing single-location seeded pros must keep working after the migration copies their `location_id`.
- Dummy shipments must belong to their route's agency, otherwise scanning stays impossible.

---

### Task 1: `UserLocation` model and `pros.location_ids`

**Files:**
- Modify: `backend/app/models.py` (add after `User`, around line 57)
- Create: `backend/app/services/pros.py`
- Test: `backend/tests/test_pros.py`

**Interfaces:**
- Produces:
  - `UserLocation(SQLModel, table=True)` with `user_id: int` and `location_id: int`, both `primary_key=True`, FKs to `user.id` and `agencylocation.id`, index on `location_id`.
  - `pros.location_ids(session: Session, user: User) -> set[int]` — empty for clients and for pros with no rows.
- Keeps: `User.location_id` for now; it is removed in Task 4.

- [ ] **Step 1: Write the failing tests** in `backend/tests/test_pros.py`

```python
from sqlmodel import Session

from app.models import Agency, AgencyLocation, Role, User, UserLocation
from app.services.pros import location_ids


def _locations(session: Session):
    agency = Agency(name="Agence")
    session.add(agency)
    session.commit()
    paris = AgencyLocation(agency_id=agency.id, city="Paris")
    rabat = AgencyLocation(agency_id=agency.id, city="Rabat")
    session.add_all([paris, rabat])
    session.commit()
    return paris, rabat


def test_location_ids_returns_every_assigned_location(session: Session):
    paris, rabat = _locations(session)
    pro = User(email="p@x.fr", role=Role.pro)
    session.add(pro)
    session.commit()
    session.add_all([
        UserLocation(user_id=pro.id, location_id=paris.id),
        UserLocation(user_id=pro.id, location_id=rabat.id),
    ])
    session.commit()

    assert location_ids(session, pro) == {paris.id, rabat.id}


def test_location_ids_is_empty_for_client(session: Session):
    paris, _ = _locations(session)
    client = User(email="c@x.fr", role=Role.client)
    session.add(client)
    session.commit()
    session.add(UserLocation(user_id=client.id, location_id=paris.id))
    session.commit()

    assert location_ids(session, client) == set()


def test_location_ids_is_empty_for_unassigned_pro(session: Session):
    pro = User(email="p@x.fr", role=Role.pro)
    session.add(pro)
    session.commit()

    assert location_ids(session, pro) == set()
```

- [ ] **Step 2: Run to verify it fails**

Run: `uv run pytest tests/test_pros.py -v`
Expected: collection error / `ImportError: cannot import name 'UserLocation'`.

- [ ] **Step 3: Implement the model and helper**

Add to `backend/app/models.py` after `User`:

```python
class UserLocation(SQLModel, table=True):
    user_id: int = Field(foreign_key="user.id", primary_key=True)
    location_id: int = Field(foreign_key="agencylocation.id", primary_key=True, index=True)
```

Create `backend/app/services/pros.py`:

```python
from sqlmodel import Session, select

from app.models import Role, User, UserLocation


def location_ids(session: Session, user: User) -> set[int]:
    """Locations where this pro may act; empty for clients and unassigned pros."""
    if user.role != Role.pro:
        return set()
    rows = session.exec(
        select(UserLocation.location_id).where(UserLocation.user_id == user.id)
    ).all()
    return set(rows)
```

- [ ] **Step 4: Run to verify it passes**

Run: `uv run pytest tests/test_pros.py -v`
Expected: 3 passed.

- [ ] **Step 5: Lint**

Run: `uv run ruff check .`
Expected: no errors.

---

### Task 2: Authorization reads the location set

**Files:**
- Modify: `backend/app/services/transitions.py:33-35, 64, 102, 137, 150-152`
- Modify: `backend/app/routers/scan.py:43-50, 60`
- Modify: `backend/app/routers/shipments.py:41-49, 121-127, 138-144`
- Modify test fixtures: `backend/tests/test_transitions.py:41-56`, `backend/tests/test_scan.py:42-47`, `backend/tests/test_shipments.py:42-53`, `backend/tests/test_notifier.py:49-52`
- Test: `backend/tests/test_scan.py`, `backend/tests/test_shipments.py`

**Interfaces:**
- Consumes: `pros.location_ids(session, user)` from Task 1.
- Produces:
  - `transitions._require_pro_at(session: Session, pro: User, location_id: int) -> None`
  - `scan._check_location(session: Session, pro: User, shipment: Shipment, action: str) -> None`
  - `shipments._is_involved(session: Session, shipment: Shipment, user: User) -> bool`
- Public signatures (`pickup`, `arrive`, `deliver`, `cancel`, route handlers) do not change.

- [ ] **Step 1: Update the four test fixtures to assign locations through `UserLocation`**

In each `World`/`setup`, stop passing `location_id=` to `User(...)`; after the users are committed, add their assignments.

`backend/tests/test_transitions.py` — replace the pro creation block:

```python
        self.origin_pro = User(email="p1@x.fr", role=Role.pro)
        self.dest_pro = User(email="p2@x.fr", role=Role.pro)
        self.wrong_pro = User(email="p3@x.fr", role=Role.pro)
        session.add_all(
            [route, self.sender, self.other_client, self.origin_pro,
             self.dest_pro, self.wrong_pro]
        )
        session.commit()
        session.add_all([
            UserLocation(user_id=self.origin_pro.id, location_id=self.origin.id),
            UserLocation(user_id=self.dest_pro.id, location_id=self.dest.id),
            UserLocation(user_id=self.wrong_pro.id, location_id=self.other.id),
        ])
        session.commit()
```

Add `UserLocation` to the imports of `test_transitions.py`.

`backend/tests/test_scan.py` — same pattern:

```python
        self.origin_pro = User(email="p1@x.fr", role=Role.pro)
        self.dest_pro = User(email="p2@x.fr", role=Role.pro)
        self.wrong_pro = User(email="p3@x.fr", role=Role.pro)
        session.add_all([route, self.sender, self.origin_pro, self.dest_pro, self.wrong_pro])
        session.commit()
        session.add_all([
            UserLocation(user_id=self.origin_pro.id, location_id=self.origin.id),
            UserLocation(user_id=self.dest_pro.id, location_id=self.dest.id),
            UserLocation(user_id=self.wrong_pro.id, location_id=self.other.id),
        ])
        session.commit()
```

`backend/tests/test_shipments.py` — replace lines 46-53:

```python
        self.origin_pro = User(email="p1@x.fr", role=Role.pro)
        self.dest_pro = User(email="p2@x.fr", role=Role.pro)
        self.lyon_pro = User(email="p3@x.fr", role=Role.pro)
        session.add_all(
            [self.route, self.past_route, self.sender, self.recipient, self.stranger,
             self.no_phone, self.origin_pro, self.dest_pro, self.lyon_pro]
        )
        session.commit()
        session.add_all([
            UserLocation(user_id=self.origin_pro.id, location_id=self.origin.id),
            UserLocation(user_id=self.dest_pro.id, location_id=self.dest.id),
            UserLocation(user_id=self.lyon_pro.id, location_id=self.lyon.id),
        ])
        session.commit()
```

`backend/tests/test_notifier.py` — replace `dest_pro = User(... location_id=dest.id)` with `dest_pro = User(email="p2@x.fr", role=Role.pro)`, add `dest_pro` to the commit, then add `UserLocation(user_id=dest_pro.id, location_id=dest.id)` and commit.

- [ ] **Step 2: Add the failing multi-location and no-location tests**

Append to `backend/tests/test_scan.py`:

```python
def test_pro_assigned_to_both_locations_can_pickup_then_arrive(
    client: TestClient, session: Session
):
    w = World(session)
    both = User(email="both@x.fr", role=Role.pro)
    session.add(both)
    session.commit()
    session.add_all([
        UserLocation(user_id=both.id, location_id=w.origin.id),
        UserLocation(user_id=both.id, location_id=w.dest.id),
    ])
    session.commit()

    assert client.post("/scan/pickup-tok", json=PICKUP, headers=auth(both)).status_code == 200
    assert client.get("/scan/pickup-tok", headers=auth(both)).json()["action"] == "arrive"
    assert client.post("/scan/pickup-tok", json={}, headers=auth(both)).status_code == 200

    session.refresh(w.shipment)
    handover = w.shipment.handover_token
    assert client.get(f"/scan/{handover}", headers=auth(both)).json()["action"] == "deliver"
    assert client.post(f"/scan/{handover}", json={}, headers=auth(both)).status_code == 200


def test_pro_with_no_location_gets_403(client: TestClient, session: Session):
    w = World(session)
    nobody = User(email="nobody@x.fr", role=Role.pro)
    session.add(nobody)
    session.commit()

    assert client.get("/scan/pickup-tok", headers=auth(nobody)).status_code == 403
```

Append to `backend/tests/test_shipments.py`:

```python
def test_pro_assigned_to_two_locations_sees_shipments_for_both(
    client: TestClient, session: Session
):
    w = World(session)
    both = User(email="both@x.fr", role=Role.pro)
    session.add(both)
    session.commit()
    session.add_all([
        UserLocation(user_id=both.id, location_id=w.origin.id),
        UserLocation(user_id=both.id, location_id=w.dest.id),
    ])
    session.commit()
    w.create(client)

    assert len(client.get("/shipments", headers=auth(both)).json()) == 1


def test_origin_pro_can_cancel_created_shipment(client: TestClient, session: Session):
    w = World(session)
    sid = w.create(client).json()["id"]

    assert client.post(f"/shipments/{sid}/cancel", headers=auth(w.origin_pro)).status_code == 200


def test_destination_pro_cannot_cancel_created_shipment(client: TestClient, session: Session):
    w = World(session)
    sid = w.create(client).json()["id"]

    assert client.post(f"/shipments/{sid}/cancel", headers=auth(w.dest_pro)).status_code == 403
```

Add `UserLocation` to the imports of `test_scan.py` and `test_shipments.py`.

- [ ] **Step 3: Run to verify it fails**

Run: `uv run pytest tests/test_scan.py tests/test_shipments.py tests/test_transitions.py tests/test_notifier.py -v`
Expected: FAIL — wrong-location tests and the new multi-location tests return 403/500 because the code still reads `User.location_id` (now `None`).

- [ ] **Step 4: Implement the helper calls**

`backend/app/services/transitions.py` — import `from app.services import pros`; replace `_require_pro_at`:

```python
def _require_pro_at(session: Session, pro: User, location_id: int) -> None:
    if pro.role != Role.pro or location_id not in pros.location_ids(session, pro):
        raise TransitionError(403, "Wrong role or location")
```

Update the three call sites to pass `session` first:
`_require_pro_at(session, pro, shipment.origin_location_id)` in `pickup`,
`_require_pro_at(session, pro, shipment.destination_location_id)` in `arrive` and `deliver`.

In `cancel`, replace `is_origin_pro` with:

```python
    is_origin_pro = (
        actor.role == Role.pro
        and shipment.origin_location_id in pros.location_ids(session, actor)
    )
```

`backend/app/routers/scan.py` — import `from app.services import pros`; replace `_check_location`:

```python
def _check_location(session: Session, pro: User, shipment: Shipment, action: str) -> None:
    location = {
        "pickup": shipment.origin_location_id,
        "arrive": shipment.destination_location_id,
        "deliver": shipment.destination_location_id,
    }.get(action)
    if location is not None and location not in pros.location_ids(session, pro):
        raise HTTPException(403, "Wrong location")
```

Update the call in `preview` to `_check_location(session, pro, shipment, action)`.

`backend/app/routers/shipments.py` — import `from app.services import pros`; replace `_is_involved`:

```python
def _is_involved(session: Session, shipment: Shipment, user: User) -> bool:
    if user.role == Role.pro:
        ids = pros.location_ids(session, user)
        return shipment.origin_location_id in ids or shipment.destination_location_id in ids
    return user.id == shipment.sender_id or (
        user.phone is not None and user.phone == shipment.recipient_phone
    )
```

Update `_load_for` to call `_is_involved(session, shipment, user)`.

In `list_shipments`, replace the pro branch:

```python
    if user.role == Role.pro:
        ids = pros.location_ids(session, user)
        if not ids:
            return []
        query = select(Shipment).where(
            or_(
                Shipment.origin_location_id.in_(ids),
                Shipment.destination_location_id.in_(ids),
            )
        )
```

- [ ] **Step 5: Run to verify it passes**

Run: `uv run pytest -v`
Expected: all tests pass.

- [ ] **Step 6: Lint**

Run: `uv run ruff check .`
Expected: no errors.

---

### Task 3: Seed assigns locations; `assign_pro` CLI

**Files:**
- Modify: `backend/app/seed.py:92-112`
- Create: `backend/app/assign_pro.py`
- Modify: `backend/tests/test_agencies.py:143-151`
- Test: `backend/tests/test_assign_pro.py`

**Interfaces:**
- Produces:
  - `seed(session)` creates one `UserLocation` row per seeded pro, idempotently, including for pros that already exist.
  - `assign_pro.assign(session: Session, email: str, *, all_locations: bool, location_ids: list[int]) -> int` returns the number of rows added.
  - CLI: `python -m app.assign_pro <email> --all` or `--location-id N` (repeatable).
- `assign` raises `SystemExit` for an unknown user, a non-pro, or no requested location.

- [ ] **Step 1: Write the failing tests**

Append to `backend/tests/test_agencies.py` (replace the existing `test_seed_creates_two_pros_each_with_a_location` body):

```python
def test_seed_creates_two_pros_each_with_a_location(session: Session):
    seed(session)

    pros = session.exec(select(User).where(User.role == Role.pro)).all()
    assignments = {
        row.user_id: row.location_id
        for row in session.exec(select(UserLocation)).all()
    }

    assert len(pros) == 2
    assert all(pro.id in assignments for pro in pros)
    cities = {session.get(AgencyLocation, assignments[pro.id]).city for pro in pros}
    assert len(cities) == 2
```

Add `UserLocation` to the imports.

Create `backend/tests/test_assign_pro.py`:

```python
import pytest
from sqlmodel import Session

from app.assign_pro import assign
from app.models import Agency, AgencyLocation, Role, User, UserLocation
from app.services.pros import location_ids


def _world(session: Session):
    agency = Agency(name="Agence")
    session.add(agency)
    session.commit()
    paris = AgencyLocation(agency_id=agency.id, city="Paris")
    rabat = AgencyLocation(agency_id=agency.id, city="Rabat")
    session.add_all([paris, rabat])
    session.commit()
    pro = User(email="pro@pro.com", role=Role.pro)
    client = User(email="client@x.fr", role=Role.client)
    session.add_all([pro, client])
    session.commit()
    return pro, client, paris, rabat


def test_assign_all_locations_to_pro_and_is_idempotent(session: Session):
    pro, _, paris, rabat = _world(session)

    assert assign(session, "pro@pro.com", all_locations=True, location_ids=[]) == 2
    assert location_ids(session, pro) == {paris.id, rabat.id}
    assert assign(session, "pro@pro.com", all_locations=True, location_ids=[]) == 0


def test_assign_specific_locations(session: Session):
    pro, _, paris, _ = _world(session)

    assert assign(session, "pro@pro.com", all_locations=False, location_ids=[paris.id]) == 1
    assert location_ids(session, pro) == {paris.id}


def test_assign_refuses_client(session: Session):
    _, _, paris, _ = _world(session)

    with pytest.raises(SystemExit):
        assign(session, "client@x.fr", all_locations=False, location_ids=[paris.id])


def test_assign_refuses_unknown_user(session: Session):
    _world(session)

    with pytest.raises(SystemExit):
        assign(session, "nobody@x.fr", all_locations=True, location_ids=[])
```

- [ ] **Step 2: Run to verify it fails**

Run: `uv run pytest tests/test_agencies.py::test_seed_creates_two_pros_each_with_a_location tests/test_assign_pro.py -v`
Expected: FAIL — `UserLocation` rows missing and `app.assign_pro` does not exist.

- [ ] **Step 3: Implement the seed change**

In `backend/app/seed.py`, import `UserLocation`. Move the location lookup before the existing-user branch and ensure the assignment for both new and existing pros:

```python
    for email, (agency_name, city) in PROS.items():
        location = session.exec(
            select(AgencyLocation)
            .join(Agency, Agency.id == AgencyLocation.agency_id)
            .where(Agency.name == agency_name, AgencyLocation.city == city)
        ).one()
        pro = session.exec(select(User).where(User.email == email)).first()
        if pro is None:
            pro = User(
                email=email,
                name=f"Pro {city}",
                role=Role.pro,
                location_id=location.id,
                password_hash=hash_password(pro_password),
            )
            session.add(pro)
            session.flush()
        elif pro.password_hash is None:
            pro.password_hash = hash_password(pro_password)
            session.add(pro)
        assigned = session.exec(
            select(UserLocation).where(
                UserLocation.user_id == pro.id,
                UserLocation.location_id == location.id,
            )
        ).first()
        if assigned is None:
            session.add(UserLocation(user_id=pro.id, location_id=location.id))
```

`location_id=location.id` stays until Task 4 removes the column.

- [ ] **Step 4: Implement `backend/app/assign_pro.py`**

```python
"""Assign one or more agency locations to a pro account.

Usage:
    python -m app.assign_pro pro@pro.com --all
    python -m app.assign_pro pro@pro.com --location-id 1 --location-id 3
"""

import argparse

from sqlmodel import Session, select

from app.db import get_engine
from app.models import AgencyLocation, Role, User, UserLocation


def assign(
    session: Session,
    email: str,
    *,
    all_locations: bool,
    location_ids: list[int],
) -> int:
    user = session.exec(select(User).where(User.email == email)).first()
    if user is None:
        raise SystemExit(f"Unknown user: {email}")
    if user.role != Role.pro:
        raise SystemExit(f"{email} is not a pro")
    if all_locations:
        wanted = set(session.exec(select(AgencyLocation.id)).all())
    else:
        wanted = set(location_ids)
    if not wanted:
        raise SystemExit("No locations given")
    existing = set(
        session.exec(
            select(UserLocation.location_id).where(UserLocation.user_id == user.id)
        ).all()
    )
    added = 0
    for location_id in sorted(wanted - existing):
        session.add(UserLocation(user_id=user.id, location_id=location_id))
        added += 1
    session.commit()
    return added


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("email")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--all", action="store_true", dest="all_locations")
    group.add_argument("--location-id", type=int, action="append", dest="location_ids")
    args = parser.parse_args()
    with Session(get_engine()) as session:
        added = assign(
            session,
            args.email,
            all_locations=args.all_locations,
            location_ids=args.location_ids or [],
        )
    print(f"Assigned {added} location(s) to {args.email}")


if __name__ == "__main__":
    main()
```

- [ ] **Step 5: Run to verify it passes**

Run: `uv run pytest tests/test_agencies.py tests/test_assign_pro.py -v`
Expected: all pass.

- [ ] **Step 6: Lint**

Run: `uv run ruff check .`
Expected: no errors.

---

### Task 4: Migration, remove `User.location_id`, `UserOut.location_ids`

**Files:**
- Create: `backend/alembic/versions/0003_user_locations.py`
- Modify: `backend/app/models.py:48-57` (remove `location_id`)
- Modify: `backend/app/seed.py` (remove `location_id=location.id`)
- Modify: `backend/app/schemas.py:10-17`
- Modify: `backend/app/routers/auth.py:18-22, 56-74`
- Modify: `backend/tests/test_password_auth.py:127`
- Modify: `mobile/src/auth/AuthContext.tsx:17`
- Modify: `mobile/__tests__/auth.test.tsx:63, 151`
- Modify: `mobile/__tests__/auth-routing.test.tsx:32`

**Interfaces:**
- Produces: `UserOut.location_ids: list[int]` (sorted); `User` no longer has `location_id`.
- Migration `0003`: create `userlocation`, copy `user.location_id`, drop the column; downgrade reverses it.

- [ ] **Step 1: Write the failing API test**

Change the assertion in `backend/tests/test_password_auth.py:127` to:

```python
    assert response.json()["user"]["location_ids"]
```

- [ ] **Step 2: Run to verify it fails**

Run: `uv run pytest tests/test_password_auth.py::test_seeded_pro_logs_in_with_seed_password -v`
Expected: FAIL — `KeyError: 'location_ids'` (response still has `location_id`).

- [ ] **Step 3: Remove `location_id` from the model and seed**

Delete the `location_id` field from `User` in `backend/app/models.py`.

Delete the `location_id=location.id,` argument from the `User(...)` call in `backend/app/seed.py`.

- [ ] **Step 4: Change `UserOut` and the auth responses**

`backend/app/schemas.py` — replace `location_id: int | None` with:

```python
    location_ids: list[int]
```

`backend/app/routers/auth.py` — import `from app.services import pros` and add:

```python
def _user_out(session: Session, user: User) -> UserOut:
    return UserOut(
        id=user.id,
        email=user.email,
        name=user.name,
        phone=user.phone,
        role=user.role,
        identity_verified=user.identity_verified,
        location_ids=sorted(pros.location_ids(session, user)),
    )


def _token_out(session: Session, user: User) -> TokenOut:
    return TokenOut(access_token=create_token(user), user=_user_out(session, user))
```

Update the callers: `return _token_out(session, user)` in `register` and `login`.

Change `read_me` and `set_phone` to return `UserOut`:

```python
@router.get("/me", response_model=UserOut)
def read_me(
    user: User = Depends(current_user),
    session: Session = Depends(get_session),
) -> UserOut:
    return _user_out(session, user)
```

```python
@router.put("/me/phone", response_model=UserOut)
def set_phone(
    body: PhoneIn,
    user: User = Depends(current_user),
    session: Session = Depends(get_session),
) -> UserOut:
    ...
    return _user_out(session, user)
```

- [ ] **Step 5: Run the backend tests**

Run: `uv run pytest -v`
Expected: all pass.

- [ ] **Step 6: Write the migration**

Create `backend/alembic/versions/0003_user_locations.py`:

```python
"""multi-location pros

Revision ID: 0003
Revises: 0002
Create Date: 2026-11-22
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0003"
down_revision: Union[str, Sequence[str], None] = "0002"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "userlocation",
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("location_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["user.id"]),
        sa.ForeignKeyConstraint(["location_id"], ["agencylocation.id"]),
        sa.PrimaryKeyConstraint("user_id", "location_id"),
    )
    op.create_index(
        "ix_userlocation_location_id", "userlocation", ["location_id"], unique=False
    )
    op.execute(
        'INSERT INTO userlocation (user_id, location_id) '
        'SELECT id, location_id FROM "user" WHERE location_id IS NOT NULL'
    )
    with op.batch_alter_table("user", schema=None) as batch_op:
        batch_op.drop_column("location_id")


def downgrade() -> None:
    with op.batch_alter_table("user", schema=None) as batch_op:
        batch_op.add_column(sa.Column("location_id", sa.Integer(), nullable=True))
        batch_op.create_foreign_key(
            "fk_user_location_id", "agencylocation", ["location_id"], ["id"]
        )
    op.execute(
        'UPDATE "user" SET location_id = ('
        "SELECT MIN(userlocation.location_id) FROM userlocation "
        'WHERE userlocation.user_id = "user".id)'
    )
    op.drop_index("ix_userlocation_location_id", table_name="userlocation")
    op.drop_table("userlocation")
```

- [ ] **Step 7: Verify the migration on a copy of the dev database**

Run from `backend/`:

```powershell
Copy-Item dev.db dev-migration-check.db
$env:DATABASE_URL = "sqlite:///./dev-migration-check.db"
uv run alembic upgrade head
uv run python -c "import sqlite3; c=sqlite3.connect('dev-migration-check.db'); print([r[1] for r in c.execute('pragma table_info(user)')]); print(c.execute('select count(*) from userlocation').fetchone()[0])"
uv run alembic downgrade 0002
uv run alembic upgrade head
Remove-Item dev-migration-check.db
Remove-Item Env:DATABASE_URL
```

Expected: `user` columns no longer include `location_id`; `userlocation` has one row per existing pro with a location; downgrade/upgrade both succeed.

- [ ] **Step 8: Apply the migration to `dev.db`**

Run from `backend/`:

```powershell
uv run alembic upgrade head
```

Expected: succeeds; `dev.db` now has `userlocation` and no `user.location_id`.

- [ ] **Step 9: Update the mobile type and mocks**

`mobile/src/auth/AuthContext.tsx`: replace `location_id: number | null;` with `location_ids: number[];`.

`mobile/__tests__/auth.test.tsx`: replace `location_id: null,` with `location_ids: [],`; replace `location_id: 3` with `location_ids: [3]`.

`mobile/__tests__/auth-routing.test.tsx`: replace `location_id: null,` with `location_ids: [],`.

- [ ] **Step 10: Run the mobile checks**

Run from `mobile/`: `npx jest` and `npx tsc --noEmit`
Expected: all pass.

- [ ] **Step 11: Lint and full backend suite**

Run from `backend/`: `uv run pytest` and `uv run ruff check .`
Expected: all pass.

---

### Task 5: Fix `seed_dummy` location lookup

**Files:**
- Modify: `backend/app/seed_dummy.py:159-165, 193-271`
- Test: `backend/tests/test_seed_dummy.py`

**Interfaces:**
- Consumes: `seed(session)` from `app.seed`; `seed_dummy(session)`.
- Produces: dummy shipments whose origin and destination belong to the route's agency.

- [ ] **Step 1: Write the failing test**

Create `backend/tests/test_seed_dummy.py`:

```python
from sqlmodel import Session, select

from app.models import AgencyLocation, Route, Shipment
from app.seed import seed
from app.seed_dummy import seed_dummy


def test_dummy_shipments_belong_to_their_route_agency(session: Session):
    seed(session)
    seed_dummy(session)

    shipments = session.exec(select(Shipment)).all()
    assert shipments
    for shipment in shipments:
        route = session.get(Route, shipment.route_id)
        origin = session.get(AgencyLocation, shipment.origin_location_id)
        destination = session.get(AgencyLocation, shipment.destination_location_id)
        assert origin.agency_id == route.agency_id
        assert destination.agency_id == route.agency_id
```

- [ ] **Step 2: Run to verify it fails**

Run: `uv run pytest tests/test_seed_dummy.py -v`
Expected: FAIL — at least one shipment points at another agency's location.

- [ ] **Step 3: Key locations by agency and city**

In `backend/app/seed_dummy.py`, replace the `location_ids` block:

```python
    location_ids: dict[tuple[int, str], int] = {
        (loc.agency_id, loc.city): loc.id  # type: ignore[assignment]
        for loc in session.exec(select(AgencyLocation)).all()
    }

    def loc(city: str, route: Route) -> int:
        return location_ids[(route.agency_id, city)]
```

At the top of the shipment-building section, bind the routes to local names:

```python
    marseille_dakar = routes["Marseille->Dakar"]
    lyon_yaounde = routes["Lyon->Yaoundé"]
    paris_douala = routes["Paris->Douala"]
    paris_yaounde = routes["Paris->Yaoundé"]
```

Replace each `routes["..."]` and `location_ids["..."]` in the six `_make_shipment` calls with the bound route and `loc(city, route)`, for example:

```python
    _make_shipment(
        session, sophie, "Marie Koffi", "+33633445566",
        marseille_dakar,
        ShipmentStatus.created,
        origin_location_id=loc("Marseille", marseille_dakar),
        destination_location_id=loc("Dakar", marseille_dakar),
        events=None,
    )
```

Apply the same change to the other five calls (`Lyon`/`Yaoundé`, `Paris`/`Douala`, `Paris`/`Yaoundé`).

- [ ] **Step 4: Run to verify it passes**

Run: `uv run pytest tests/test_seed_dummy.py -v`
Expected: PASS.

- [ ] **Step 5: Lint and full backend suite**

Run: `uv run pytest` and `uv run ruff check .`
Expected: all pass.

---

### Task 6: Update the spec, plan, AGENTS.md and issue tracker

**Files:**
- Modify: `docs/superpowers/specs/2026-11-05-transport-agency-mvp-design.md:33, 37, 54, 71`
- Modify: `docs/superpowers/plans/2026-11-05-transport-agency-mvp.md` (add Task 26 at the end)
- Modify: `AGENTS.md` (root, "Rules that must not be broken")
- Create: `docs/issues/26-multi-location-pros.md`
- Modify: `docs/issues/README.md`

- [ ] **Step 1: Update the main spec**

- Line 33: replace "A pro belongs to exactly **one assigned agency location**." with "A pro is assigned to **one or more agency locations**."
- Line 37: replace "a pro is assigned to one `AgencyLocation`." with "a pro is assigned to one or more `AgencyLocation` rows via `UserLocation`."
- Line 54: replace "a pro may only act at their assigned location" with "a pro may only act at one of their assigned locations".
- Line 71: replace "their assigned location" with "one of their assigned locations".

- [ ] **Step 2: Update the root `AGENTS.md`**

Replace "A pro belongs to exactly one `AgencyLocation`." with "A pro is assigned to one or more `AgencyLocation`s through `UserLocation`."

- [ ] **Step 3: Add Task 26 to the plan**

Append:

```markdown
### Task 26: Multi-location pros

**Files:** Modify `backend/app/models.py`, `backend/app/services/pros.py`, `backend/app/services/transitions.py`, `backend/app/routers/scan.py`, `backend/app/routers/shipments.py`, `backend/app/schemas.py`, `backend/app/routers/auth.py`, `backend/app/seed.py`, `backend/app/seed_dummy.py`, `mobile/src/auth/AuthContext.tsx`; Create `backend/app/assign_pro.py`, `backend/alembic/versions/0003_user_locations.py`, `backend/tests/test_pros.py`, `backend/tests/test_assign_pro.py`, `backend/tests/test_seed_dummy.py`

**Interfaces:**
- Produces: `UserLocation(user_id, location_id)` composite PK; `pros.location_ids(session, user) -> set[int]`; `UserOut.location_ids: list[int]`; `assign_pro.assign(session, email, *, all_locations, location_ids) -> int`; CLI `python -m app.assign_pro <email> --all`.

- [ ] **Step 1–5:** TDD the model, helper, authorization call sites, seed, migration and CLI. **Step 6:** `uv run pytest && uv run ruff check .` and `npx jest && npx tsc --noEmit` — PASS. **Step 7:** run `uv run alembic upgrade head` and `uv run python -m app.assign_pro pro@pro.com --all`.
```

- [ ] **Step 4: Add the issue file and index row**

Create `docs/issues/26-multi-location-pros.md`:

```markdown
# 26 — Multi-location pros

Status: in progress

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
```

Add to the order table in `docs/issues/README.md`:

```markdown
| 26 | Multi-location pros | backend | 04, 09, 10 |
```

- [ ] **Step 5: Update the graph**

Run from the repo root: `graphify update .`
Expected: completes without errors.

---

### Task 7: Assign user 4 to every location and verify

**Files:** none (data change only).

- [ ] **Step 1: Confirm the migration is applied**

Run from `backend/`: `uv run alembic current`
Expected: `0003` (head).

- [ ] **Step 2: Assign all locations to `pro@pro.com`**

Run from `backend/`: `uv run python -m app.assign_pro pro@pro.com --all`
Expected: `Assigned N location(s) to pro@pro.com`.

- [ ] **Step 3: Verify the assignment count**

Run from `backend/`:

```powershell
uv run python -c "from sqlmodel import Session, select; from app.db import get_engine; from app.models import AgencyLocation, User, UserLocation; s=Session(get_engine()); u=s.exec(select(User).where(User.email=='pro@pro.com')).one(); n=len(s.exec(select(UserLocation).where(UserLocation.user_id==u.id)).all()); t=len(s.exec(select(AgencyLocation)).all()); print(f'{n}/{t}'); assert n==t"
```

Expected: `N/N`, no assertion error.

- [ ] **Step 4: Verify scanning is now allowed**

Run from `backend/`:

```powershell
uv run python -c "from sqlmodel import Session, select; from app.db import get_engine; from app.models import Shipment, User; from app.services import pros; s=Session(get_engine()); u=s.exec(select(User).where(User.email=='pro@pro.com')).one(); ids=pros.location_ids(s, u); print(sorted(ids)); print([x.id for x in s.exec(select(Shipment)).all() if x.origin_location_id in ids or x.destination_location_id in ids])"
```

Expected: all location ids, and the shipments visible to that pro.

- [ ] **Step 5: Full verification**

Run from `backend/`: `uv run pytest` and `uv run ruff check .`
Run from `mobile/`: `npx jest` and `npx tsc --noEmit`
Expected: all pass.
