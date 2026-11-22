import logging
import secrets
from datetime import UTC, datetime
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, or_, select

from app.db import get_session
from app.deps import current_user
from app.models import AgencyLocation, Role, Route, Shipment, User
from app.phone import normalize_phone
from app.schemas import OwnerShipmentOut, ShipmentCreate, ShipmentOut
from app.services import pros, transitions
from app.services.notifier import Notifier, get_notifier
from app.services.transitions import TransitionError

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/shipments", tags=["shipments"])


def _today():
    return datetime.now(UTC).date()


def _view(shipment: Shipment, user: User) -> dict:
    """Shipment fields plus only the tokens this user owns."""
    data = ShipmentOut(**shipment.model_dump()).model_dump()
    if user.role == Role.client:
        if user.id == shipment.sender_id:
            data["pickup_token"] = shipment.pickup_token
        if (
            shipment.handover_token
            and user.phone is not None
            and user.phone == shipment.recipient_phone
        ):
            data["handover_token"] = shipment.handover_token
    return data


def _is_involved(session: Session, shipment: Shipment, user: User) -> bool:
    if user.role == Role.pro:
        ids = pros.location_ids(session, user)
        return shipment.origin_location_id in ids or shipment.destination_location_id in ids
    return user.id == shipment.sender_id or (
        user.phone is not None and user.phone == shipment.recipient_phone
    )


def _synced(session: Session, shipment: Shipment) -> Shipment:
    return transitions.sync_in_transit(session, shipment, _today())


@router.post("", response_model=OwnerShipmentOut, response_model_exclude_unset=True)
def create_shipment(
    body: ShipmentCreate,
    user: User = Depends(current_user),
    session: Session = Depends(get_session),
    notifier: Notifier = Depends(get_notifier),
) -> dict:
    if user.role != Role.client:
        raise HTTPException(403, "Client access required")
    if not user.phone:
        raise HTTPException(422, "Phone number required before sending a parcel")
    try:
        phone = normalize_phone(body.recipient_phone)
    except ValueError:
        raise HTTPException(422, "Invalid recipient phone") from None
    route = session.get(Route, body.route_id)
    origin = session.get(AgencyLocation, body.origin_location_id)
    dest = session.get(AgencyLocation, body.destination_location_id)
    if route is None or origin is None or dest is None:
        raise HTTPException(422, "Unknown route or location")
    if origin.agency_id != route.agency_id or dest.agency_id != route.agency_id:
        raise HTTPException(422, "Locations must belong to the route's agency")
    if origin.city != route.origin_city or dest.city != route.destination_city:
        raise HTTPException(422, "Location cities do not match the route")
    if route.departure_date < _today():
        raise HTTPException(422, "Departure date is in the past")
    shipment = Shipment(
        sender_id=user.id,
        recipient_name=body.recipient_name,
        recipient_phone=phone,
        recipient_email=body.recipient_email,
        origin_location_id=origin.id,
        destination_location_id=dest.id,
        route_id=route.id,
        pickup_token=secrets.token_urlsafe(32),
    )
    session.add(shipment)
    session.commit()
    session.refresh(shipment)
    _send_invite(session, shipment, user, notifier)
    return _view(shipment, user)


def _send_invite(
    session: Session, shipment: Shipment, sender: User, notifier: Notifier
) -> None:
    """Best effort: invite a recipient who has an email but no account."""
    if not shipment.recipient_email:
        return
    try:
        has_account = session.exec(
            select(User).where(User.phone == shipment.recipient_phone)
        ).first()
        if has_account is None:
            notifier.send_invite_email(shipment.recipient_email, sender.name or sender.email)
    except Exception:
        logger.exception("Invite email failed for shipment %s", shipment.id)


@router.get("", response_model=list[OwnerShipmentOut], response_model_exclude_unset=True)
def list_shipments(
    role: Literal["sent", "incoming"] = "sent",
    user: User = Depends(current_user),
    session: Session = Depends(get_session),
) -> list[dict]:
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
    elif role == "sent":
        query = select(Shipment).where(Shipment.sender_id == user.id)
    elif user.phone:
        query = select(Shipment).where(Shipment.recipient_phone == user.phone)
    else:
        return []
    shipments = session.exec(query.order_by(Shipment.id.desc())).all()
    return [_view(_synced(session, s), user) for s in shipments]


def _load_for(session: Session, shipment_id: int, user: User) -> Shipment:
    shipment = session.get(Shipment, shipment_id)
    if shipment is None:
        raise HTTPException(404, "Shipment not found")
    if not _is_involved(session, shipment, user):
        raise HTTPException(403, "Not allowed")
    return shipment


@router.get(
    "/{shipment_id}", response_model=OwnerShipmentOut, response_model_exclude_unset=True
)
def get_shipment(
    shipment_id: int,
    user: User = Depends(current_user),
    session: Session = Depends(get_session),
) -> dict:
    shipment = _load_for(session, shipment_id, user)
    return _view(_synced(session, shipment), user)


@router.post(
    "/{shipment_id}/cancel",
    response_model=OwnerShipmentOut,
    response_model_exclude_unset=True,
)
def cancel_shipment(
    shipment_id: int,
    user: User = Depends(current_user),
    session: Session = Depends(get_session),
) -> dict:
    shipment = _load_for(session, shipment_id, user)
    shipment = _synced(session, shipment)
    try:
        shipment = transitions.cancel(session, shipment, user, _today())
    except TransitionError as exc:
        raise HTTPException(exc.status_code, exc.detail) from None
    return _view(shipment, user)
