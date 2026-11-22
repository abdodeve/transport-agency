from datetime import UTC, datetime, timedelta

from fastapi.testclient import TestClient
from sqlmodel import Session

from app.models import Agency, AgencyLocation, Role, Route, ShipmentStatus, User, UserLocation
from app.security import create_token


def auth(user: User) -> dict[str, str]:
    return {"Authorization": f"Bearer {create_token(user)}"}


class World:
    def __init__(self, session: Session) -> None:
        self.session = session
        today = datetime.now(UTC).date()
        agency = Agency(name="Agence")
        other_agency = Agency(name="Autre")
        session.add_all([agency, other_agency])
        session.commit()
        self.origin = AgencyLocation(agency_id=agency.id, city="Paris")
        self.dest = AgencyLocation(agency_id=agency.id, city="Yaoundé")
        self.lyon = AgencyLocation(agency_id=agency.id, city="Lyon")
        self.foreign = AgencyLocation(agency_id=other_agency.id, city="Yaoundé")
        session.add_all([self.origin, self.dest, self.lyon, self.foreign])
        session.commit()
        self.route = Route(
            agency_id=agency.id,
            origin_city="Paris",
            destination_city="Yaoundé",
            departure_date=today + timedelta(days=3),
            estimated_arrival_date=today + timedelta(days=8),
        )
        self.past_route = Route(
            agency_id=agency.id,
            origin_city="Paris",
            destination_city="Yaoundé",
            departure_date=today - timedelta(days=1),
            estimated_arrival_date=today + timedelta(days=5),
        )
        self.sender = User(email="s@x.fr", role=Role.client, phone="+33611223344")
        self.recipient = User(email="r@x.fr", role=Role.client, phone="+33612345678")
        self.stranger = User(email="z@x.fr", role=Role.client, phone="+33655667788")
        self.no_phone = User(email="n@x.fr", role=Role.client)
        self.origin_pro = User(email="p1@x.fr", role=Role.pro)
        self.dest_pro = User(email="p2@x.fr", role=Role.pro)
        self.lyon_pro = User(email="p3@x.fr", role=Role.pro)
        session.add_all(
            [self.route, self.past_route, self.sender, self.recipient, self.stranger,
             self.no_phone, self.origin_pro, self.dest_pro, self.lyon_pro]
        )
        session.commit()
        session.add_all([
            UserLocation(user_id=self.origin_pro.id, location_id=self.origin.id),
            UserLocation(user_id=self.dest_pro.id, location_id=self.dest.id),
            UserLocation(user_id=self.lyon_pro.id, location_id=self.lyon.id),
        ])
        session.commit()

    def body(self, **over):
        data = {
            "origin_location_id": self.origin.id,
            "destination_location_id": self.dest.id,
            "route_id": self.route.id,
            "recipient_name": "Bob",
            "recipient_phone": "06 12 34 56 78",
        }
        data.update(over)
        return data

    def create(self, client: TestClient, **over):
        return client.post("/shipments", json=self.body(**over), headers=auth(self.sender))


def test_create_shipment_returns_pickup_token_and_status_created(
    client: TestClient, session: Session
):
    w = World(session)
    r = w.create(client)
    assert r.status_code == 201 or r.status_code == 200
    j = r.json()
    assert j["status"] == "created"
    assert j["pickup_token"]
    assert j["recipient_phone"] == "+33612345678"
    assert "handover_token" not in j


def test_locations_from_different_agencies_return_422(client: TestClient, session: Session):
    w = World(session)
    assert w.create(client, destination_location_id=w.foreign.id).status_code == 422


def test_route_cities_mismatch_returns_422(client: TestClient, session: Session):
    w = World(session)
    assert w.create(client, destination_location_id=w.lyon.id).status_code == 422


def test_unknown_location_returns_422(client: TestClient, session: Session):
    w = World(session)
    assert w.create(client, origin_location_id=9999).status_code == 422


def test_past_departure_returns_422(client: TestClient, session: Session):
    w = World(session)
    assert w.create(client, route_id=w.past_route.id).status_code == 422


def test_invalid_phone_or_email_returns_422(client: TestClient, session: Session):
    w = World(session)
    assert w.create(client, recipient_phone="abc").status_code == 422
    assert w.create(client, recipient_email="nope").status_code == 422


def test_create_requires_user_phone(client: TestClient, session: Session):
    w = World(session)
    r = client.post("/shipments", json=w.body(), headers=auth(w.no_phone))
    assert r.status_code == 422


def test_pro_cannot_create_shipment(client: TestClient, session: Session):
    w = World(session)
    r = client.post("/shipments", json=w.body(), headers=auth(w.origin_pro))
    assert r.status_code == 403


def test_recipient_phone_in_any_format_appears_in_incoming_list(
    client: TestClient, session: Session
):
    w = World(session)
    for raw in ("06 12 34 56 78", "0612345678", "+33612345678"):
        assert w.create(client, recipient_phone=raw).status_code in (200, 201)
    r = client.get("/shipments?role=incoming", headers=auth(w.recipient))
    assert r.status_code == 200
    assert len(r.json()) == 3


def test_recipient_cannot_see_pickup_token(client: TestClient, session: Session):
    w = World(session)
    sid = w.create(client).json()["id"]
    lst = client.get("/shipments?role=incoming", headers=auth(w.recipient)).json()
    assert "pickup_token" not in lst[0]
    one = client.get(f"/shipments/{sid}", headers=auth(w.recipient)).json()
    assert "pickup_token" not in one


def test_sender_sees_own_shipment_in_transit_after_departure_date(
    client: TestClient, session: Session
):
    w = World(session)
    sid = w.create(client).json()["id"]
    from app.models import Shipment
    from app.services import transitions

    s = session.get(Shipment, sid)
    transitions.pickup(session, s, w.origin_pro, 10, 1.0, True, datetime.now(UTC).date())
    w.route.departure_date = datetime.now(UTC).date()
    session.add(w.route)
    session.commit()
    r = client.get("/shipments?role=sent", headers=auth(w.sender))
    assert r.json()[0]["status"] == ShipmentStatus.in_transit
    assert r.json()[0]["pickup_token"]
    r = client.get(f"/shipments/{sid}", headers=auth(w.sender))
    assert r.json()["status"] == "in_transit"


def test_handover_token_visible_only_to_recipient_once_it_exists(
    client: TestClient, session: Session
):
    w = World(session)
    sid = w.create(client).json()["id"]
    from app.models import Shipment
    from app.services import transitions

    today = datetime.now(UTC).date()
    s = session.get(Shipment, sid)
    transitions.pickup(session, s, w.origin_pro, 10, 1.0, True, today)
    transitions.arrive(session, s, w.dest_pro, today)
    mine = client.get(f"/shipments/{sid}", headers=auth(w.recipient)).json()
    assert mine["handover_token"] == s.handover_token
    theirs = client.get(f"/shipments/{sid}", headers=auth(w.sender)).json()
    assert "handover_token" not in theirs
    assert theirs["pickup_token"]
    pro = client.get(f"/shipments/{sid}", headers=auth(w.dest_pro)).json()
    assert "handover_token" not in pro and "pickup_token" not in pro


def test_sender_equals_recipient_sees_it_in_both_lists(client: TestClient, session: Session):
    w = World(session)
    w.create(client, recipient_phone="+33611223344")
    assert len(client.get("/shipments?role=sent", headers=auth(w.sender)).json()) == 1
    inc = client.get("/shipments?role=incoming", headers=auth(w.sender)).json()
    assert len(inc) == 1


def test_unrelated_client_gets_403(client: TestClient, session: Session):
    w = World(session)
    sid = w.create(client).json()["id"]
    assert client.get(f"/shipments/{sid}", headers=auth(w.stranger)).status_code == 403
    assert client.get(f"/shipments/{sid}", headers=auth(w.lyon_pro)).status_code == 403
    assert client.get("/shipments/9999", headers=auth(w.stranger)).status_code == 404


def test_pro_lists_shipments_of_their_location(client: TestClient, session: Session):
    w = World(session)
    w.create(client)
    assert len(client.get("/shipments", headers=auth(w.origin_pro)).json()) == 1
    assert len(client.get("/shipments", headers=auth(w.dest_pro)).json()) == 1
    assert client.get("/shipments", headers=auth(w.lyon_pro)).json() == []


def test_cancel_created_shipment_by_sender(client: TestClient, session: Session):
    w = World(session)
    sid = w.create(client).json()["id"]
    r = client.post(f"/shipments/{sid}/cancel", headers=auth(w.sender))
    assert r.status_code == 200
    assert r.json()["status"] == "cancelled"
    assert client.post(f"/shipments/{sid}/cancel", headers=auth(w.stranger)).status_code == 403


def test_cancel_after_pickup_returns_409(client: TestClient, session: Session):
    w = World(session)
    sid = w.create(client).json()["id"]
    from app.models import Shipment
    from app.services import transitions

    s = session.get(Shipment, sid)
    transitions.pickup(session, s, w.origin_pro, 10, 1.0, True, datetime.now(UTC).date())
    r = client.post(f"/shipments/{sid}/cancel", headers=auth(w.sender))
    assert r.status_code == 409


def test_pro_assigned_to_two_locations_sees_shipments_for_both(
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
    w.create(client)

    assert len(client.get("/shipments", headers=auth(both)).json()) == 1


def test_origin_pro_can_cancel_created_shipment(client: TestClient, session: Session):
    w = World(session)
    sid = w.create(client).json()["id"]

    assert client.post(f"/shipments/{sid}/cancel", headers=auth(w.origin_pro)).status_code == 200


def test_destination_pro_cannot_cancel_created_shipment(
    client: TestClient, session: Session
):
    w = World(session)
    sid = w.create(client).json()["id"]

    assert client.post(f"/shipments/{sid}/cancel", headers=auth(w.dest_pro)).status_code == 403
