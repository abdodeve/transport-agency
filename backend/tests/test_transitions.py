from datetime import date, timedelta
from decimal import Decimal

import pytest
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
from app.services import transitions
from app.services.transitions import TransitionError

TODAY = date(2026, 11, 5)


class World:
    def __init__(self, session: Session, departure: date) -> None:
        self.session = session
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
            departure_date=departure,
            estimated_arrival_date=departure + timedelta(days=5),
        )
        self.sender = User(email="s@x.fr", role=Role.client)
        self.other_client = User(email="o@x.fr", role=Role.client)
        self.origin_pro = User(email="p1@x.fr", role=Role.pro)
        self.dest_pro = User(email="p2@x.fr", role=Role.pro)
        self.wrong_pro = User(email="p3@x.fr", role=Role.pro)
        session.add_all(
            [route, self.sender, self.other_client, self.origin_pro,
             self.dest_pro, self.wrong_pro]
        )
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
            pickup_token="pt",
        )
        session.add(self.shipment)
        session.commit()

    def events(self) -> list[ShipmentEvent]:
        return list(self.session.exec(select(ShipmentEvent)).all())

    def pickup(self, verified: bool = True) -> Shipment:
        return transitions.pickup(
            self.session, self.shipment, self.origin_pro,
            Decimal("25.50"), 3.2, verified, TODAY,
        )


@pytest.fixture
def world(session: Session) -> World:
    return World(session, departure=TODAY + timedelta(days=2))


@pytest.fixture
def late_world(session: Session) -> World:
    return World(session, departure=TODAY - timedelta(days=1))


def test_pickup_sets_picked_up_with_price_and_weight(world: World) -> None:
    s = world.pickup()
    assert s.status == ShipmentStatus.picked_up
    assert s.price == Decimal("25.50")
    assert s.weight_kg == 3.2
    assert len(world.events()) == 1


def test_pickup_of_unverified_sender_without_checkbox_changes_nothing(
    world: World,
) -> None:
    with pytest.raises(TransitionError) as exc:
        world.pickup(verified=False)
    assert exc.value.status_code == 422
    world.session.refresh(world.shipment)
    world.session.refresh(world.sender)
    assert world.shipment.status == ShipmentStatus.created
    assert world.shipment.price is None
    assert world.sender.identity_verified is False
    assert world.events() == []


def test_pickup_sets_sender_identity_verified(world: World) -> None:
    world.pickup(verified=True)
    world.session.refresh(world.sender)
    assert world.sender.identity_verified is True


def test_pickup_of_verified_sender_needs_no_checkbox(world: World) -> None:
    world.sender.identity_verified = True
    world.session.add(world.sender)
    world.session.commit()
    assert world.pickup(verified=False).status == ShipmentStatus.picked_up


def test_late_pickup_ends_in_transit_with_two_events(late_world: World) -> None:
    s = late_world.pickup()
    assert s.status == ShipmentStatus.in_transit
    assert [e.to_status for e in late_world.events()] == [
        ShipmentStatus.picked_up,
        ShipmentStatus.in_transit,
    ]


def test_sync_in_transit_waits_for_departure_date(world: World) -> None:
    world.pickup()
    s = transitions.sync_in_transit(world.session, world.shipment, TODAY)
    assert s.status == ShipmentStatus.picked_up
    s = transitions.sync_in_transit(
        world.session, world.shipment, TODAY + timedelta(days=2)
    )
    assert s.status == ShipmentStatus.in_transit
    assert len(world.events()) == 2


def test_pickup_twice_returns_409_and_adds_no_event(world: World) -> None:
    world.pickup()
    with pytest.raises(TransitionError) as exc:
        world.pickup()
    assert exc.value.status_code == 409
    assert len(world.events()) == 1


def test_pro_at_wrong_location_gets_403_on_pickup(world: World) -> None:
    with pytest.raises(TransitionError) as exc:
        transitions.pickup(
            world.session, world.shipment, world.wrong_pro,
            Decimal("1"), 1.0, True, TODAY,
        )
    assert exc.value.status_code == 403
    assert world.events() == []


def test_pro_at_wrong_location_gets_403_on_arrive(world: World) -> None:
    world.pickup()
    with pytest.raises(TransitionError) as exc:
        transitions.arrive(world.session, world.shipment, world.wrong_pro, TODAY)
    assert exc.value.status_code == 403
    assert world.shipment.status == ShipmentStatus.picked_up


def test_pro_at_origin_cannot_arrive(world: World) -> None:
    world.pickup()
    with pytest.raises(TransitionError) as exc:
        transitions.arrive(world.session, world.shipment, world.origin_pro, TODAY)
    assert exc.value.status_code == 403


def test_pro_at_wrong_location_gets_403_on_deliver(world: World) -> None:
    world.pickup()
    transitions.arrive(world.session, world.shipment, world.dest_pro, TODAY)
    with pytest.raises(TransitionError) as exc:
        transitions.deliver(world.session, world.shipment, world.wrong_pro)
    assert exc.value.status_code == 403
    assert world.shipment.status == ShipmentStatus.available_at_agency


def test_client_cannot_use_pro_actions(world: World) -> None:
    with pytest.raises(TransitionError) as exc:
        transitions.pickup(
            world.session, world.shipment, world.sender,
            Decimal("1"), 1.0, True, TODAY,
        )
    assert exc.value.status_code == 403


def test_arrive_from_created_returns_409(world: World) -> None:
    with pytest.raises(TransitionError) as exc:
        transitions.arrive(world.session, world.shipment, world.dest_pro, TODAY)
    assert exc.value.status_code == 409
    assert world.events() == []


def test_arrive_creates_handover_token(world: World) -> None:
    world.pickup()
    s = transitions.arrive(world.session, world.shipment, world.dest_pro, TODAY)
    assert s.status == ShipmentStatus.available_at_agency
    assert s.handover_token
    assert s.handover_token != s.pickup_token


def test_arrive_after_departure_goes_through_in_transit(late_world: World) -> None:
    late_world.pickup()
    transitions.arrive(
        late_world.session, late_world.shipment, late_world.dest_pro, TODAY
    )
    assert len(late_world.events()) == 3


def test_arrive_twice_returns_409(world: World) -> None:
    world.pickup()
    transitions.arrive(world.session, world.shipment, world.dest_pro, TODAY)
    with pytest.raises(TransitionError) as exc:
        transitions.arrive(world.session, world.shipment, world.dest_pro, TODAY)
    assert exc.value.status_code == 409
    assert len(world.events()) == 2


def test_deliver_before_arrive_returns_409(world: World) -> None:
    world.pickup()
    with pytest.raises(TransitionError) as exc:
        transitions.deliver(world.session, world.shipment, world.dest_pro)
    assert exc.value.status_code == 409


def test_deliver_after_arrive_sets_delivered(world: World) -> None:
    world.pickup()
    transitions.arrive(world.session, world.shipment, world.dest_pro, TODAY)
    s = transitions.deliver(world.session, world.shipment, world.dest_pro)
    assert s.status == ShipmentStatus.delivered
    with pytest.raises(TransitionError) as exc:
        transitions.deliver(world.session, world.shipment, world.dest_pro)
    assert exc.value.status_code == 409


def test_sender_cancel_allowed_in_created(world: World) -> None:
    s = transitions.cancel(world.session, world.shipment, world.sender, TODAY)
    assert s.status == ShipmentStatus.cancelled
    assert len(world.events()) == 1


def test_sender_cancel_after_pickup_returns_409(world: World) -> None:
    world.pickup()
    with pytest.raises(TransitionError) as exc:
        transitions.cancel(world.session, world.shipment, world.sender, TODAY)
    assert exc.value.status_code == 409
    assert world.shipment.status == ShipmentStatus.picked_up


def test_origin_pro_cancel_allowed_in_created_only(world: World) -> None:
    s = transitions.cancel(world.session, world.shipment, world.origin_pro, TODAY)
    assert s.status == ShipmentStatus.cancelled


def test_origin_pro_cancel_after_pickup_returns_409(world: World) -> None:
    world.pickup()
    with pytest.raises(TransitionError) as exc:
        transitions.cancel(world.session, world.shipment, world.origin_pro, TODAY)
    assert exc.value.status_code == 409


def test_cancel_by_stranger_returns_403(world: World) -> None:
    for actor in (world.other_client, world.wrong_pro, world.dest_pro):
        with pytest.raises(TransitionError) as exc:
            transitions.cancel(world.session, world.shipment, actor, TODAY)
        assert exc.value.status_code == 403
    assert world.events() == []
