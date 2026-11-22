from datetime import UTC, datetime, timedelta

from sqlmodel import Session, select

from app.config import get_settings
from app.db import get_engine
from app.models import Agency, AgencyLocation, Role, Route, User, UserLocation
from app.security import hash_password

# agency name -> (accepted products, {city: address},
#                 [(origin, destination, departs in N days, travel days)])
AGENCIES = {
    "Express Afrique": (
        "colis,courrier,documents",
        {
            "Paris": "12 rue de la Paix",
            "Lyon": "5 quai Saint-Antoine",
            "Yaoundé": "Avenue Kennedy",
            "Douala": "Boulevard de la Liberté",
        },
        [
            ("Paris", "Yaoundé", 7, 7),
            ("Paris", "Douala", 14, 7),
            ("Lyon", "Yaoundé", 10, 8),
        ],
    ),
    "Trans Sahel": (
        "colis,courrier",
        {
            "Marseille": "8 rue de la République",
            "Paris": "40 boulevard Barbès",
            "Dakar": "Avenue Cheikh Anta Diop",
        },
        [
            ("Marseille", "Dakar", 9, 6),
            ("Paris", "Dakar", 16, 6),
        ],
    ),
}

# pro email -> (agency name, city of the assigned location)
PROS = {
    "pro.paris@example.com": ("Express Afrique", "Paris"),
    "pro.yaounde@example.com": ("Express Afrique", "Yaoundé"),
}


def seed(session: Session) -> None:
    """Idempotent: running it again adds nothing that already exists."""
    pro_password = get_settings().seed_pro_password
    if not pro_password:
        raise RuntimeError("SEED_PRO_PASSWORD must be set to seed the pro accounts")
    today = datetime.now(UTC).date()

    for name, (products, cities, routes) in AGENCIES.items():
        agency = session.exec(select(Agency).where(Agency.name == name)).first()
        if agency is None:
            agency = Agency(name=name, accepted_products=products)
            session.add(agency)
            session.flush()

        for city, address in cities.items():
            exists = session.exec(
                select(AgencyLocation).where(
                    AgencyLocation.agency_id == agency.id, AgencyLocation.city == city
                )
            ).first()
            if exists is None:
                session.add(AgencyLocation(agency_id=agency.id, city=city, address=address))

        for origin, destination, depart_in, travel_days in routes:
            exists = session.exec(
                select(Route).where(
                    Route.agency_id == agency.id,
                    Route.origin_city == origin,
                    Route.destination_city == destination,
                )
            ).first()
            if exists is None:
                departure = today + timedelta(days=depart_in)
                session.add(
                    Route(
                        agency_id=agency.id,
                        origin_city=origin,
                        destination_city=destination,
                        departure_date=departure,
                        estimated_arrival_date=departure + timedelta(days=travel_days),
                    )
                )
    session.flush()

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

    session.commit()


if __name__ == "__main__":
    with Session(get_engine()) as db_session:
        seed(db_session)
    print("Seed done.")
