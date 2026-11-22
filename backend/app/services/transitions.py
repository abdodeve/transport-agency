"""Single owner of every shipment status change."""

import logging
import secrets
from datetime import date
from decimal import Decimal

from sqlmodel import Session, select

from app.models import (
    Role,
    Route,
    Shipment,
    ShipmentEvent,
    ShipmentStatus,
    User,
    utcnow,
)
from app.services import pros
from app.services.notifier import Notifier

logger = logging.getLogger(__name__)


class TransitionError(Exception):
    """403 wrong role/location, 409 invalid order, 422 missing pickup data."""

    def __init__(self, status_code: int, detail: str = "") -> None:
        super().__init__(detail)
        self.status_code = status_code
        self.detail = detail


def _require_pro_at(session: Session, pro: User, location_id: int) -> None:
    if pro.role != Role.pro or location_id not in pros.location_ids(session, pro):
        raise TransitionError(403, "Wrong role or location")


def _move(
    session: Session, shipment: Shipment, to: ShipmentStatus, actor: User
) -> None:
    """Stage a status change and its event (caller commits)."""
    session.add(
        ShipmentEvent(
            shipment_id=shipment.id,
            from_status=shipment.status,
            to_status=to,
            actor_id=actor.id,
            at=utcnow(),
        )
    )
    shipment.status = to
    session.add(shipment)


def pickup(
    session: Session,
    shipment: Shipment,
    pro: User,
    price: Decimal,
    weight_kg: float,
    client_verified: bool,
    today: date,
) -> Shipment:
    _require_pro_at(session, pro, shipment.origin_location_id)
    if shipment.status != ShipmentStatus.created:
        raise TransitionError(409, "Shipment already picked up")
    sender = session.get(User, shipment.sender_id)
    if not sender.identity_verified and not client_verified:
        raise TransitionError(422, "Client verification required")
    sender.identity_verified = True
    session.add(sender)
    shipment.price = price
    shipment.weight_kg = weight_kg
    _move(session, shipment, ShipmentStatus.picked_up, pro)
    session.commit()
    return sync_in_transit(session, shipment, today, actor=pro)


def sync_in_transit(
    session: Session, shipment: Shipment, today: date, actor: User | None = None
) -> Shipment:
    if shipment.status == ShipmentStatus.picked_up:
        route = session.get(Route, shipment.route_id)
        if route.departure_date <= today:
            # Lazy transition: attribute it to the pickup actor when known,
            # else to the sender (events need an actor).
            if actor is None:
                actor = session.get(User, shipment.sender_id)
            _move(session, shipment, ShipmentStatus.in_transit, actor)
            session.commit()
    session.refresh(shipment)
    return shipment


def arrive(
    session: Session,
    shipment: Shipment,
    pro: User,
    today: date,
    notifier: Notifier | None = None,
) -> Shipment:
    _require_pro_at(session, pro, shipment.destination_location_id)
    sync_in_transit(session, shipment, today, actor=pro)
    if shipment.status not in (ShipmentStatus.picked_up, ShipmentStatus.in_transit):
        raise TransitionError(409, "Shipment cannot arrive from this status")
    shipment.handover_token = secrets.token_urlsafe(32)
    _move(session, shipment, ShipmentStatus.available_at_agency, pro)
    session.commit()
    session.refresh(shipment)
    _notify_arrival(session, shipment, notifier)
    return shipment


def _notify_arrival(
    session: Session, shipment: Shipment, notifier: Notifier | None
) -> None:
    """Best effort: a notification failure never fails the scan."""
    if notifier is None:
        return
    try:
        recipient = session.exec(
            select(User).where(
                User.phone == shipment.recipient_phone, User.push_token.is_not(None)
            )
        ).first()
        if recipient is not None:
            notifier.send_push(
                recipient.push_token,
                "Colis disponible",
                "Votre colis est arrivé à l'agence, vous pouvez venir le retirer.",
            )
    except Exception:
        logger.exception("Arrival push failed for shipment %s", shipment.id)


def deliver(session: Session, shipment: Shipment, pro: User) -> Shipment:
    _require_pro_at(session, pro, shipment.destination_location_id)
    if shipment.status != ShipmentStatus.available_at_agency:
        raise TransitionError(409, "Shipment is not available at the agency")
    _move(session, shipment, ShipmentStatus.delivered, pro)
    session.commit()
    session.refresh(shipment)
    return shipment


def cancel(
    session: Session, shipment: Shipment, actor: User, today: date
) -> Shipment:
    is_sender = actor.id == shipment.sender_id
    is_origin_pro = (
        actor.role == Role.pro
        and shipment.origin_location_id in pros.location_ids(session, actor)
    )
    if not (is_sender or is_origin_pro):
        raise TransitionError(403, "Not allowed to cancel")
    if shipment.status != ShipmentStatus.created:
        raise TransitionError(409, "Shipment can no longer be cancelled")
    _move(session, shipment, ShipmentStatus.cancelled, actor)
    session.commit()
    session.refresh(shipment)
    return shipment
