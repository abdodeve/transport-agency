from datetime import UTC, date, datetime
from decimal import Decimal
from enum import StrEnum

from sqlmodel import Field, SQLModel


def utcnow() -> datetime:
    return datetime.now(UTC)


class Role(StrEnum):
    client = "client"
    pro = "pro"


class ShipmentStatus(StrEnum):
    created = "created"
    picked_up = "picked_up"
    in_transit = "in_transit"
    available_at_agency = "available_at_agency"
    delivered = "delivered"
    cancelled = "cancelled"


class Agency(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    name: str
    accepted_products: str = ""


class AgencyLocation(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    agency_id: int = Field(foreign_key="agency.id", index=True)
    city: str = Field(index=True)
    address: str = ""


class Route(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    agency_id: int = Field(foreign_key="agency.id", index=True)
    origin_city: str
    destination_city: str
    departure_date: date
    estimated_arrival_date: date


class User(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    email: str = Field(unique=True, index=True)
    password_hash: str | None = None
    name: str = ""
    phone: str | None = Field(default=None, index=True)
    role: Role = Role.client
    identity_verified: bool = False
    push_token: str | None = None


class UserLocation(SQLModel, table=True):
    user_id: int = Field(foreign_key="user.id", primary_key=True)
    location_id: int = Field(foreign_key="agencylocation.id", primary_key=True, index=True)


class Shipment(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    sender_id: int = Field(foreign_key="user.id", index=True)
    recipient_name: str
    recipient_phone: str = Field(index=True)
    recipient_email: str | None = None
    origin_location_id: int = Field(foreign_key="agencylocation.id")
    destination_location_id: int = Field(foreign_key="agencylocation.id")
    route_id: int = Field(foreign_key="route.id")
    status: ShipmentStatus = ShipmentStatus.created
    price: Decimal | None = None
    weight_kg: float | None = None
    pickup_token: str = Field(unique=True, index=True)
    handover_token: str | None = Field(default=None, unique=True, index=True)
    created_at: datetime = Field(default_factory=utcnow)


class ShipmentEvent(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    shipment_id: int = Field(foreign_key="shipment.id", index=True)
    from_status: ShipmentStatus | None = None
    to_status: ShipmentStatus
    actor_id: int = Field(foreign_key="user.id")
    at: datetime = Field(default_factory=utcnow)
