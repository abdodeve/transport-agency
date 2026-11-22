from datetime import UTC, datetime, timedelta

from fastapi.testclient import TestClient
from sqlmodel import Session

from app.main import app
from app.models import (
    Agency,
    AgencyLocation,
    Role,
    Route,
    Shipment,
    ShipmentStatus,
    User,
    UserLocation,
)
from app.security import create_token
from app.services.notifier import get_notifier


class FakeNotifier:
    def __init__(self, fail: bool = False) -> None:
        self.pushes: list[tuple[str, str, str]] = []
        self.invites: list[tuple[str, str]] = []
        self.fail = fail

    def send_push(self, token: str, title: str, body: str) -> None:
        if self.fail:
            raise RuntimeError("boom")
        self.pushes.append((token, title, body))

    def send_invite_email(self, to: str, sender_name: str) -> None:
        if self.fail:
            raise RuntimeError("boom")
        self.invites.append((to, sender_name))


def auth(user: User) -> dict[str, str]:
    return {"Authorization": f"Bearer {create_token(user)}"}


def setup(session: Session):
    today = datetime.now(UTC).date()
    agency = Agency(name="Agence")
    session.add(agency)
    session.commit()
    origin = AgencyLocation(agency_id=agency.id, city="Paris")
    dest = AgencyLocation(agency_id=agency.id, city="Yaoundé")
    session.add_all([origin, dest])
    session.commit()
    route = Route(
        agency_id=agency.id,
        origin_city="Paris",
        destination_city="Yaoundé",
        departure_date=today + timedelta(days=3),
        estimated_arrival_date=today + timedelta(days=8),
    )
    sender = User(email="s@x.fr", name="Alice", phone="+33611111111", role=Role.client)
    dest_pro = User(email="p2@x.fr", role=Role.pro)
    session.add_all([route, sender, dest_pro])
    session.commit()
    session.add(UserLocation(user_id=dest_pro.id, location_id=dest.id))
    session.commit()
    return origin, dest, route, sender, dest_pro


def body(origin, dest, route, **extra):
    return {
        "recipient_name": "Bob",
        "recipient_phone": "06 12 34 56 78",
        "origin_location_id": origin.id,
        "destination_location_id": dest.id,
        "route_id": route.id,
        **extra,
    }


def create(client, session, notifier, **extra):
    app.dependency_overrides[get_notifier] = lambda: notifier
    origin, dest, route, sender, _ = setup(session)
    r = client.post(
        "/shipments", json=body(origin, dest, route, **extra), headers=auth(sender)
    )
    assert r.status_code == 200, r.text


def test_invite_sent_when_recipient_has_email_and_no_account(
    client: TestClient, session: Session
):
    n = FakeNotifier()
    create(client, session, n, recipient_email="bob@x.fr")
    assert n.invites == [("bob@x.fr", "Alice")]


def test_no_invite_when_account_exists(client: TestClient, session: Session):
    n = FakeNotifier()
    session.add(User(email="bobacc@x.fr", phone="+33612345678", role=Role.client))
    session.commit()
    create(client, session, n, recipient_email="bob@x.fr")
    assert n.invites == []


def test_no_invite_when_no_email(client: TestClient, session: Session):
    n = FakeNotifier()
    create(client, session, n)
    assert n.invites == []


def test_invite_failure_does_not_fail_creation(client: TestClient, session: Session):
    create(client, session, FakeNotifier(fail=True), recipient_email="bob@x.fr")


def arrival(client, session, notifier, token_user: bool = True):
    app.dependency_overrides[get_notifier] = lambda: notifier
    origin, dest, route, sender, dest_pro = setup(session)
    if token_user:
        session.add(
            User(
                email="bobacc@x.fr",
                phone="+33612345678",
                role=Role.client,
                push_token="ExponentPushToken[abc]",
            )
        )
    session.add(
        Shipment(
            sender_id=sender.id,
            recipient_name="Bob",
            recipient_phone="+33612345678",
            origin_location_id=origin.id,
            destination_location_id=dest.id,
            route_id=route.id,
            pickup_token="tok",
            status=ShipmentStatus.in_transit,
        )
    )
    session.commit()
    return client.post("/scan/tok", headers=auth(dest_pro))


def test_push_sent_on_arrival_to_recipient_with_token(client: TestClient, session: Session):
    n = FakeNotifier()
    r = arrival(client, session, n)
    assert r.status_code == 200
    assert r.json()["status"] == "available_at_agency"
    assert len(n.pushes) == 1
    assert n.pushes[0][0] == "ExponentPushToken[abc]"


def test_no_push_when_recipient_has_no_token(client: TestClient, session: Session):
    n = FakeNotifier()
    r = arrival(client, session, n, token_user=False)
    assert r.status_code == 200
    assert n.pushes == []


def test_notifier_exception_does_not_fail_arrive(client: TestClient, session: Session):
    r = arrival(client, session, FakeNotifier(fail=True))
    assert r.status_code == 200
    assert r.json()["status"] == "available_at_agency"


def test_push_is_real_and_email_is_noop_without_resend_key(monkeypatch):
    from app.config import get_settings
    from app.services import notifier as mod

    monkeypatch.setenv("RESEND_API_KEY", "")
    get_settings.cache_clear()
    calls: list[tuple[str, dict, dict]] = []
    monkeypatch.setattr(
        mod, "_post_json", lambda url, payload, headers: calls.append((url, payload, headers))
    )
    n = get_notifier()
    n.send_push("ExponentPushToken[abc]", "Titre", "Corps")
    n.send_invite_email("bob@x.fr", "Alice")
    assert calls == [
        (mod.EXPO_PUSH_URL, {"to": "ExponentPushToken[abc]", "title": "Titre", "body": "Corps"}, {})
    ]


def test_email_goes_through_resend_when_key_is_set(monkeypatch):
    from app.config import get_settings
    from app.services import notifier as mod

    monkeypatch.setenv("RESEND_API_KEY", "re_key")
    get_settings.cache_clear()
    urls: list[str] = []
    monkeypatch.setattr(mod, "_post_json", lambda url, payload, headers: urls.append(url))
    n = get_notifier()
    n.send_push("t", "a", "b")
    n.send_invite_email("bob@x.fr", "Alice")
    assert urls == [mod.EXPO_PUSH_URL, mod.RESEND_URL]
