from datetime import UTC, datetime, timedelta

from fastapi.testclient import TestClient
from sqlmodel import Session, select

from app.models import (
    Agency,
    AgencyLocation,
    Role,
    Route,
    Shipment,
    ShipmentEvent,
    ShipmentStatus,
    User,
    UserLocation,
)
from app.security import create_token


def auth(user: User) -> dict[str, str]:
    return {"Authorization": f"Bearer {create_token(user)}"}


class World:
    def __init__(self, session: Session) -> None:
        self.session = session
        today = datetime.now(UTC).date()
        agency = Agency(name="Agence")
        session.add(agency)
        session.commit()
        self.origin = AgencyLocation(agency_id=agency.id, city="Paris")
        self.dest = AgencyLocation(agency_id=agency.id, city="Yaoundé")
        self.other = AgencyLocation(agency_id=agency.id, city="Lyon")
        session.add_all([self.origin, self.dest, self.other])
        session.commit()
        route = Route(
            agency_id=agency.id,
            origin_city="Paris",
            destination_city="Yaoundé",
            departure_date=today + timedelta(days=3),
            estimated_arrival_date=today + timedelta(days=8),
        )
        self.sender = User(email="s@x.fr", role=Role.client)
        self.origin_pro = User(email="p1@x.fr", role=Role.pro)
        self.dest_pro = User(email="p2@x.fr", role=Role.pro)
        self.wrong_pro = User(email="p3@x.fr", role=Role.pro)
        session.add_all([route, self.sender, self.origin_pro, self.dest_pro, self.wrong_pro])
        session.commit()
        session.add_all([
            UserLocation(user_id=self.origin_pro.id, location_id=self.origin.id),
            UserLocation(user_id=self.dest_pro.id, location_id=self.dest.id),
            UserLocation(user_id=self.wrong_pro.id, location_id=self.other.id),
        ])
        session.commit()
        self.shipment = Shipment(
            sender_id=self.sender.id,
            recipient_name="Bob",
            recipient_phone="+33612345678",
            origin_location_id=self.origin.id,
            destination_location_id=self.dest.id,
            route_id=route.id,
            pickup_token="pickup-tok",
        )
        session.add(self.shipment)
        session.commit()


PICKUP = {"price": "25.50", "weight_kg": 3.2, "client_verified": True}


def test_preview_of_pickup_token_returns_action_pickup(client: TestClient, session: Session):
    w = World(session)
    r = client.get("/scan/pickup-tok", headers=auth(w.origin_pro))
    assert r.status_code == 200
    assert r.json()["action"] == "pickup"
    assert r.json()["shipment"]["status"] == "created"
    assert "pickup_token" not in r.json()["shipment"]


def test_full_journey_pickup_then_arrive_then_deliver_via_tokens(
    client: TestClient, session: Session
):
    w = World(session)
    r = client.post("/scan/pickup-tok", json=PICKUP, headers=auth(w.origin_pro))
    assert r.status_code == 200
    assert r.json()["status"] == "picked_up"

    r = client.get("/scan/pickup-tok", headers=auth(w.dest_pro))
    assert r.json()["action"] == "arrive"
    r = client.post("/scan/pickup-tok", json={}, headers=auth(w.dest_pro))
    assert r.status_code == 200
    assert r.json()["status"] == "available_at_agency"

    session.refresh(w.shipment)
    handover = w.shipment.handover_token
    r = client.get(f"/scan/{handover}", headers=auth(w.dest_pro))
    assert r.json()["action"] == "deliver"
    r = client.post(f"/scan/{handover}", json={}, headers=auth(w.dest_pro))
    assert r.status_code == 200
    assert r.json()["status"] == "delivered"


def test_unknown_token_returns_404(client: TestClient, session: Session):
    w = World(session)
    assert client.get("/scan/nope", headers=auth(w.origin_pro)).status_code == 404
    assert client.post("/scan/nope", json=PICKUP, headers=auth(w.origin_pro)).status_code == 404


def test_empty_or_200_character_garbage_token_returns_404_not_500(
    client: TestClient, session: Session
):
    w = World(session)
    h = auth(w.origin_pro)
    assert client.get("/scan/", headers=h).status_code == 404
    assert client.get("/scan/%20", headers=h).status_code == 404
    for junk in ["x" * 200, "%00" * 5, "é" * 200]:
        assert client.get(f"/scan/{junk}", headers=h).status_code == 404
        assert client.post(f"/scan/{junk}", json=PICKUP, headers=h).status_code == 404


def test_client_role_gets_403(client: TestClient, session: Session):
    w = World(session)
    assert client.get("/scan/pickup-tok", headers=auth(w.sender)).status_code == 403
    assert client.post("/scan/pickup-tok", json=PICKUP, headers=auth(w.sender)).status_code == 403


def test_pickup_without_price_returns_422(client: TestClient, session: Session):
    w = World(session)
    r = client.post(
        "/scan/pickup-tok", json={"weight_kg": 2, "client_verified": True},
        headers=auth(w.origin_pro),
    )
    assert r.status_code == 422
    session.refresh(w.shipment)
    assert w.shipment.status == ShipmentStatus.created


def test_pro_at_wrong_location_gets_403(client: TestClient, session: Session):
    w = World(session)
    r = client.post("/scan/pickup-tok", json=PICKUP, headers=auth(w.wrong_pro))
    assert r.status_code == 403
    r = client.get("/scan/pickup-tok", headers=auth(w.wrong_pro))
    assert r.status_code == 403


def test_double_pickup_scan_is_rejected_and_adds_no_event(
    client: TestClient, session: Session
):
    w = World(session)
    h = auth(w.origin_pro)
    assert client.post("/scan/pickup-tok", json=PICKUP, headers=h).status_code == 200
    count = len(session.exec(select(ShipmentEvent)).all())
    r = client.post("/scan/pickup-tok", json=PICKUP, headers=h)
    # The token now means "arrive", which the origin pro may not perform.
    assert r.status_code == 403
    assert len(session.exec(select(ShipmentEvent)).all()) == count


def test_double_deliver_scan_returns_409(client: TestClient, session: Session):
    w = World(session)
    client.post("/scan/pickup-tok", json=PICKUP, headers=auth(w.origin_pro))
    client.post("/scan/pickup-tok", json={}, headers=auth(w.dest_pro))
    session.refresh(w.shipment)
    tok = w.shipment.handover_token
    assert client.post(f"/scan/{tok}", json={}, headers=auth(w.dest_pro)).status_code == 200
    assert client.get(f"/scan/{tok}", headers=auth(w.dest_pro)).json()["action"] == "none"
    assert client.post(f"/scan/{tok}", json={}, headers=auth(w.dest_pro)).status_code == 409


def test_preview_exposes_sender_verified_flag(client: TestClient, session: Session):
    w = World(session)
    r = client.get("/scan/pickup-tok", headers=auth(w.origin_pro))
    assert r.json()["sender_verified"] is False
    w.sender.identity_verified = True
    session.add(w.sender)
    session.commit()
    r = client.get("/scan/pickup-tok", headers=auth(w.origin_pro))
    assert r.json()["sender_verified"] is True


def test_pro_assigned_to_both_locations_can_pickup_then_arrive(
    client: TestClient, session: Session
):
    w = World(session)
    both = User(email="both@x.fr", role=Role.pro)
    session.add(both)
    session.commit()
    session.add_all([
        UserLocation(user_id=both.id, location_id=w.origin.id),
        UserLocation(user_id=both.id, location_id=w.dest.id),
    ])
    session.commit()

    assert client.post("/scan/pickup-tok", json=PICKUP, headers=auth(both)).status_code == 200
    assert client.get("/scan/pickup-tok", headers=auth(both)).json()["action"] == "arrive"
    assert client.post("/scan/pickup-tok", json={}, headers=auth(both)).status_code == 200

    session.refresh(w.shipment)
    handover = w.shipment.handover_token
    assert client.get(f"/scan/{handover}", headers=auth(both)).json()["action"] == "deliver"
    assert client.post(f"/scan/{handover}", json={}, headers=auth(both)).status_code == 200


def test_pro_with_no_location_gets_403(client: TestClient, session: Session):
    World(session)
    nobody = User(email="nobody@x.fr", role=Role.pro)
    session.add(nobody)
    session.commit()

    assert client.get("/scan/pickup-tok", headers=auth(nobody)).status_code == 403
