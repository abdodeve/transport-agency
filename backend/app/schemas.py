from datetime import date

from pydantic import BaseModel, Field, field_validator

from app.models import Role


class UserOut(BaseModel):
    id: int
    email: str
    name: str
    phone: str | None
    role: Role
    identity_verified: bool
    location_id: int | None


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
