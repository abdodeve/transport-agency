from sqlmodel import Session, select

from app.models import AgencyLocation, Route, Shipment
from app.seed import seed
from app.seed_dummy import seed_dummy


def test_dummy_shipments_belong_to_their_route_agency(session: Session):
    seed(session)
    seed_dummy(session)

    shipments = session.exec(select(Shipment)).all()
    assert shipments
    for shipment in shipments:
        route = session.get(Route, shipment.route_id)
        origin = session.get(AgencyLocation, shipment.origin_location_id)
        destination = session.get(AgencyLocation, shipment.destination_location_id)
        assert origin.agency_id == route.agency_id
        assert destination.agency_id == route.agency_id
