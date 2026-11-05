from datetime import date

from sqlmodel import Session

from app.models import (
    Agency,
    AgencyLocation,
    Role,
    Route,
    Shipment,
    ShipmentStatus,
    User,
)


def test_shipment_roundtrip(session: Session):
    agency = Agency(name="Express Afrique", accepted_products="colis,courrier")
    session.add(agency)
    session.commit()

    origin = AgencyLocation(agency_id=agency.id, city="Paris", address="1 rue A")
    destination = AgencyLocation(agency_id=agency.id, city="Yaoundé", address="2 rue B")
    route = Route(
        agency_id=agency.id,
        origin_city="Paris",
        destination_city="Yaoundé",
        departure_date=date(2026, 12, 1),
        estimated_arrival_date=date(2026, 12, 8),
    )
    sender = User(email="a@example.com", name="Awa", role=Role.client)
    session.add_all([origin, destination, route, sender])
    session.commit()

    shipment = Shipment(
        sender_id=sender.id,
        recipient_name="Paul",
        recipient_phone="+237600000000",
        origin_location_id=origin.id,
        destination_location_id=destination.id,
        route_id=route.id,
        pickup_token="tok-pickup-123",
    )
    session.add(shipment)
    session.commit()
    shipment_id = shipment.id
    session.expunge_all()

    loaded = session.get(Shipment, shipment_id)
    assert loaded.status == ShipmentStatus.created
    assert loaded.pickup_token == "tok-pickup-123"
