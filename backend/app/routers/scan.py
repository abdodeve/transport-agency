from datetime import UTC, datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from app.db import get_session
from app.deps import require_pro
from app.models import Shipment, ShipmentStatus, User
from app.schemas import ScanIn, ScanPreview, ShipmentOut
from app.services import pros, transitions
from app.services.notifier import Notifier, get_notifier
from app.services.transitions import TransitionError

router = APIRouter(prefix="/scan", tags=["scan"])


def _today():
    return datetime.now(UTC).date()


def _resolve(session: Session, token: str) -> tuple[Shipment, str]:
    """Return (shipment, action) for a token, or raise 404."""
    shipment = session.exec(
        select(Shipment).where(Shipment.pickup_token == token)
    ).first()
    if shipment is not None:
        shipment = transitions.sync_in_transit(session, shipment, _today())
        if shipment.status == ShipmentStatus.created:
            return shipment, "pickup"
        if shipment.status in (ShipmentStatus.picked_up, ShipmentStatus.in_transit):
            return shipment, "arrive"
        return shipment, "none"
    shipment = session.exec(
        select(Shipment).where(Shipment.handover_token == token)
    ).first()
    if shipment is None:
        raise HTTPException(404, "Unknown token")
    if shipment.status == ShipmentStatus.available_at_agency:
        return shipment, "deliver"
    return shipment, "none"


def _check_location(session: Session, pro: User, shipment: Shipment, action: str) -> None:
    location = {
        "pickup": shipment.origin_location_id,
        "arrive": shipment.destination_location_id,
        "deliver": shipment.destination_location_id,
    }.get(action)
    if location is not None and location not in pros.location_ids(session, pro):
        raise HTTPException(403, "Wrong location")


@router.get("/{token}", response_model=ScanPreview)
def preview(
    token: str,
    pro: User = Depends(require_pro),
    session: Session = Depends(get_session),
) -> ScanPreview:
    shipment, action = _resolve(session, token)
    _check_location(session, pro, shipment, action)
    sender = session.get(User, shipment.sender_id)
    return ScanPreview(
        action=action,
        shipment=ShipmentOut(**shipment.model_dump()),
        sender_verified=bool(sender and sender.identity_verified),
    )


@router.post("/{token}", response_model=ShipmentOut)
def perform(
    token: str,
    body: ScanIn | None = None,
    pro: User = Depends(require_pro),
    session: Session = Depends(get_session),
    notifier: Notifier = Depends(get_notifier),
) -> Shipment:
    body = body or ScanIn()
    shipment, action = _resolve(session, token)
    try:
        if action == "pickup":
            if body.price is None or body.weight_kg is None:
                raise HTTPException(422, "price and weight_kg are required for pickup")
            return transitions.pickup(
                session, shipment, pro, body.price, body.weight_kg,
                body.client_verified, _today(),
            )
        if action == "arrive":
            return transitions.arrive(session, shipment, pro, _today(), notifier)
        if action == "deliver":
            return transitions.deliver(session, shipment, pro)
        raise TransitionError(409, "Nothing to do for this shipment")
    except TransitionError as exc:
        raise HTTPException(exc.status_code, exc.detail) from None
