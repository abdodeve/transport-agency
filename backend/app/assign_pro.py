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
