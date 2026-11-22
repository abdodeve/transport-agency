from datetime import date, datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field, field_validator

from app.models import Role, ShipmentStatus


class UserOut(BaseModel):
    id: int
    email: str
    name: str
    phone: str | None
    role: Role
    identity_verified: bool
    location_ids: list[int]


EMAIL_PATTERN = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"


def _normalize_email(value: object) -> object:
    return value.strip().lower() if isinstance(value, str) else value


class RegisterIn(BaseModel):
    email: str = Field(pattern=EMAIL_PATTERN)
    password: str = Field(min_length=8, max_length=128)
    name: str = Field(min_length=1, max_length=100)

    _email = field_validator("email", mode="before")(_normalize_email)


class LoginIn(BaseModel):
    email: str
    password: str

    _email = field_validator("email", mode="before")(_normalize_email)


class TokenOut(BaseModel):
    access_token: str
    user: UserOut


class PhoneIn(BaseModel):
    phone: str


class PushTokenIn(BaseModel):
    token: str


class LocationOut(BaseModel):
    id: int
    city: str
    address: str


class RouteOut(BaseModel):
    id: int
    origin_city: str
    destination_city: str
    departure_date: date
    estimated_arrival_date: date


class AgencyOut(BaseModel):
    id: int
    name: str
    accepted_products: list[str]
    locations: list[LocationOut]
    routes: list[RouteOut]


class ShipmentOut(BaseModel):
    """Shipment without tokens; each token is exposed only to its owner."""

    id: int
    sender_id: int
    recipient_name: str
    recipient_phone: str
    recipient_email: str | None
    origin_location_id: int
    destination_location_id: int
    route_id: int
    status: ShipmentStatus
    price: Decimal | None
    weight_kg: float | None
    created_at: datetime


class ScanIn(BaseModel):
    price: Decimal | None = Field(default=None, gt=0, max_digits=10, decimal_places=2)
    weight_kg: float | None = Field(default=None, gt=0, le=10000)
    client_verified: bool = False


class ScanPreview(BaseModel):
    action: Literal["pickup", "arrive", "deliver", "none"]
    shipment: ShipmentOut
    sender_verified: bool = False


class ShipmentCreate(BaseModel):
    origin_location_id: int
    destination_location_id: int
    route_id: int
    recipient_name: str = Field(min_length=1, max_length=100)
    recipient_phone: str
    recipient_email: str | None = Field(default=None, pattern=EMAIL_PATTERN)

    _email = field_validator("recipient_email", mode="before")(_normalize_email)


class OwnerShipmentOut(ShipmentOut):
    """ShipmentOut plus the tokens its viewer owns.

    Always serialised with exclude_unset: a token is present only when the
    router set it for the sender (pickup_token) or recipient (handover_token).
    """

    pickup_token: str | None = None
    handover_token: str | None = None
