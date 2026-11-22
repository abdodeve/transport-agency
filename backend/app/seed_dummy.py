"""Idempotent seed of dummy test data for all tables.

Run after `python -m app.seed` to populate the database with sample
shipments, events and client users for manual testing and demo purposes.
"""

import secrets

from sqlmodel import Session, select

from app.db import get_engine
from app.models import (
    Role,
    Route,
    Shipment,
    ShipmentEvent,
    ShipmentStatus,
    User,
)
from app.security import hash_password

CLIENT_PASSWORD = "client-password-123"

# email -> (name, phone, identity_verified)
CLIENTS: dict[str, tuple[str, str, bool]] = {
    "sophie.martin@example.com": ("Sophie Martin", "+33611223344", True),
    "lucas.dupont@example.com": ("Lucas Dupont", "+33622334455", False),
}

RECIPIENTS: dict[str, tuple[str, str]] = {
    "marie.koffi@example.com": ("Marie Koffi", "+33633445566"),
    "jean.nkoudou@example.com": ("Jean Nkoudou", "+33644556677"),
}


def _get_or_create_user(
    session: Session,
    email: str,
    name: str,
    phone: str,
    *,
    role: Role = Role.client,
    identity_verified: bool = False,
) -> User:
    existing = session.exec(select(User).where(User.email == email)).first()
    if existing is not None:
        return existing
    user = User(
        email=email,
        name=name,
        phone=phone,
        role=role,
        identity_verified=identity_verified,
        password_hash=hash_password(CLIENT_PASSWORD),
    )
    session.add(user)
    session.flush()
    return user


def _make_shipment(
    session: Session,
    sender: User,
    recipient_name: str,
    recipient_phone: str,
    route: Route,
    status: ShipmentStatus,
    *,
    origin_location_id: int,
    destination_location_id: int,
    events: list[tuple[ShipmentStatus | None, ShipmentStatus, User]] | None = None,
    price: str | None = "15000",
    weight_kg: float | None = 2.5,
) -> Shipment:
    """Create a shipment and its events, or return the existing one."""
    existing = session.exec(
        select(Shipment).where(
            Shipment.sender_id == sender.id,
            Shipment.route_id == route.id,
            Shipment.recipient_phone == recipient_phone,
            Shipment.status == status,
        )
    ).first()
    if existing is not None:
        return existing

    has_handover = status in (
        ShipmentStatus.available_at_agency,
        ShipmentStatus.delivered,
    )

    shipment = Shipment(
        sender_id=sender.id,
        recipient_name=recipient_name,
        recipient_phone=recipient_phone,
        origin_location_id=origin_location_id,
        destination_location_id=destination_location_id,
        route_id=route.id,
        status=status,
        price=price,
        weight_kg=weight_kg,
        pickup_token=secrets.token_urlsafe(32),
        handover_token=secrets.token_urlsafe(32) if has_handover else None,
    )
    session.add(shipment)
    session.flush()

    if events:
        for from_status, to_status, actor in events:
            existing_event = session.exec(
                select(ShipmentEvent).where(
                    ShipmentEvent.shipment_id == shipment.id,
                    ShipmentEvent.to_status == to_status,
                )
            ).first()
            if existing_event is not None:
                continue
            session.add(
                ShipmentEvent(
                    shipment_id=shipment.id,
                    from_status=from_status,
                    to_status=to_status,
                    actor_id=actor.id,
                )
            )

    return shipment


def seed_dummy(session: Session) -> None:
    """Idempotent: running it again adds nothing that already exists.

    Requires that `app.seed.seed()` has been run first (agencies, locations,
    routes and pros exist).
    """
    # Bail early if the dummy clients are already present.
    existing_clients = (
        session.exec(select(User).where(User.email.in_(list(CLIENTS.keys()))))
        .all()
    )
    if len(existing_clients) == len(CLIENTS):
        # Clients exist → assume the full dummy seed is done.
        return

    # -- Resolve existing seed data -------------------------------------------

    pro_paris = session.exec(
        select(User).where(User.email == "pro.paris@example.com")
    ).one()
    pro_yaounde = session.exec(
        select(User).where(User.email == "pro.yaounde@example.com")
    ).one()

    routes: dict[str, Route] = {
        f"{r.origin_city}->{r.destination_city}": r
        for r in session.exec(select(Route)).all()
    }

    # Location lookup: (agency, city) -> location_id
    from app.models import AgencyLocation

    location_ids: dict[tuple[int, str], int] = {
        (location.agency_id, location.city): location.id
        for location in session.exec(select(AgencyLocation)).all()
    }

    def loc(city: str, route: Route) -> int:
        return location_ids[(route.agency_id, city)]

    marseille_dakar = routes["Marseille->Dakar"]
    lyon_yaounde = routes["Lyon->Yaoundé"]
    paris_douala = routes["Paris->Douala"]
    paris_yaounde = routes["Paris->Yaoundé"]

    # -- Create client users --------------------------------------------------

    sophie = _get_or_create_user(
        session, "sophie.martin@example.com", "Sophie Martin",
        "+33611223344", identity_verified=True,
    )
    lucas = _get_or_create_user(
        session, "lucas.dupont@example.com", "Lucas Dupont",
        "+33622334455",
    )
    _get_or_create_user(
        session, "marie.koffi@example.com", "Marie Koffi",
        "+33633445566",
    )
    _get_or_create_user(
        session, "jean.nkoudou@example.com", "Jean Nkoudou",
        "+33644556677",
    )

    # -- Build shipments ------------------------------------------------------
    #
    # Route departure dates are relative to today (set in seed.py).
    # At seed time all departures are in the future, but the dummy data
    # sets status directly so the transition service is not involved.

    # 1. created — no events yet
    _make_shipment(
        session, sophie, "Marie Koffi", "+33633445566",
        marseille_dakar,
        ShipmentStatus.created,
        origin_location_id=loc("Marseille", marseille_dakar),
        destination_location_id=loc("Dakar", marseille_dakar),
        events=None,
    )

    # 2. picked_up
    _make_shipment(
        session, sophie, "Jean Nkoudou", "+33644556677",
        lyon_yaounde,
        ShipmentStatus.picked_up,
        origin_location_id=loc("Lyon", lyon_yaounde),
        destination_location_id=loc("Yaoundé", lyon_yaounde),
        events=[
            (None, ShipmentStatus.created, pro_paris),
            (ShipmentStatus.created, ShipmentStatus.picked_up, pro_paris),
        ],
    )

    # 3. in_transit
    _make_shipment(
        session, lucas, "Marie Koffi", "+33633445566",
        paris_douala,
        ShipmentStatus.in_transit,
        origin_location_id=loc("Paris", paris_douala),
        destination_location_id=loc("Douala", paris_douala),
        events=[
            (None, ShipmentStatus.created, pro_paris),
            (ShipmentStatus.created, ShipmentStatus.picked_up, pro_paris),
            (ShipmentStatus.picked_up, ShipmentStatus.in_transit, pro_paris),
        ],
    )

    # 4. available_at_agency
    _make_shipment(
        session, sophie, "Jean Nkoudou", "+33644556677",
        paris_yaounde,
        ShipmentStatus.available_at_agency,
        origin_location_id=loc("Paris", paris_yaounde),
        destination_location_id=loc("Yaoundé", paris_yaounde),
        events=[
            (None, ShipmentStatus.created, pro_paris),
            (ShipmentStatus.created, ShipmentStatus.picked_up, pro_paris),
            (ShipmentStatus.picked_up, ShipmentStatus.in_transit, pro_paris),
            (ShipmentStatus.in_transit, ShipmentStatus.available_at_agency, pro_yaounde),
        ],
    )

    # 5. delivered — full event chain
    _make_shipment(
        session, lucas, "Marie Koffi", "+33633445566",
        lyon_yaounde,
        ShipmentStatus.delivered,
        origin_location_id=loc("Lyon", lyon_yaounde),
        destination_location_id=loc("Yaoundé", lyon_yaounde),
        events=[
            (None, ShipmentStatus.created, pro_paris),
            (ShipmentStatus.created, ShipmentStatus.picked_up, pro_paris),
            (ShipmentStatus.picked_up, ShipmentStatus.in_transit, pro_paris),
            (ShipmentStatus.in_transit, ShipmentStatus.available_at_agency, pro_yaounde),
            (ShipmentStatus.available_at_agency, ShipmentStatus.delivered, pro_yaounde),
        ],
    )

    # 6. cancelled — by pro while in created
    _make_shipment(
        session, sophie, "Jean Nkoudou", "+33644556677",
        marseille_dakar,
        ShipmentStatus.cancelled,
        origin_location_id=loc("Marseille", marseille_dakar),
        destination_location_id=loc("Dakar", marseille_dakar),
        events=[
            (None, ShipmentStatus.created, pro_paris),
            (ShipmentStatus.created, ShipmentStatus.cancelled, pro_paris),
        ],
    )

    session.commit()


if __name__ == "__main__":
    with Session(get_engine()) as db_session:
        seed_dummy(db_session)
    print("Dummy seed done.")