import unicodedata
from datetime import UTC, date, datetime

from sqlmodel import Session, select

from app.models import Agency, AgencyLocation, Route
from app.schemas import AgencyOut, LocationOut, RouteOut


def fold(text: str) -> str:
    """Lower-case and strip accents so 'Yaoundé' and 'yaounde' compare equal."""
    decomposed = unicodedata.normalize("NFKD", text)
    return "".join(c for c in decomposed if not unicodedata.combining(c)).casefold().strip()


def _today() -> date:
    return datetime.now(UTC).date()


def _locations(session: Session, agency_id: int) -> list[AgencyLocation]:
    return list(
        session.exec(select(AgencyLocation).where(AgencyLocation.agency_id == agency_id)).all()
    )


def _to_out(session: Session, agency: Agency, locations: list[AgencyLocation]) -> AgencyOut:
    routes = session.exec(
        select(Route)
        .where(Route.agency_id == agency.id, Route.departure_date >= _today())
        .order_by(Route.departure_date)
    ).all()
    return AgencyOut(
        id=agency.id,
        name=agency.name,
        accepted_products=[p.strip() for p in agency.accepted_products.split(",") if p.strip()],
        locations=[LocationOut.model_validate(loc, from_attributes=True) for loc in locations],
        routes=[RouteOut.model_validate(r, from_attributes=True) for r in routes],
    )


def search_agencies(
    session: Session,
    q: str | None,
    city: str | None,
    origin_city: str | None = None,
    destination_city: str | None = None,
) -> list[AgencyOut]:
    """Data volume is small, so matching is done in Python to stay accent-insensitive."""
    results = []
    for agency in session.exec(select(Agency).order_by(Agency.name)).all():
        locations = _locations(session, agency.id)
        if q and not (
            fold(q) in fold(agency.name) or any(fold(q) in fold(loc.city) for loc in locations)
        ):
            continue
        if city and not any(fold(city) == fold(loc.city) for loc in locations):
            continue
        if origin_city or destination_city:
            routes = session.exec(
                select(Route).where(
                    Route.agency_id == agency.id,
                    Route.departure_date >= _today(),
                )
            ).all()
            matched = any(
                (not origin_city or fold(origin_city) == fold(route.origin_city))
                and (
                    not destination_city
                    or fold(destination_city) == fold(route.destination_city)
                )
                for route in routes
            )
            if not matched:
                continue
        results.append(_to_out(session, agency, locations))
    return results


def get_agency(session: Session, agency_id: int) -> AgencyOut | None:
    agency = session.get(Agency, agency_id)
    if agency is None:
        return None
    return _to_out(session, agency, _locations(session, agency.id))
