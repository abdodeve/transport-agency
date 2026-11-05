import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session, select

from app.config import get_settings
from app.models import Role, User
from app.security import decode_token
from app.seed import seed

PASSWORD = "correct horse"


def register(client: TestClient, email: str = "awa@example.com", **overrides):
    body = {"email": email, "password": PASSWORD, "name": "Awa", **overrides}
    return client.post("/auth/register", json=body)


def test_register_creates_client_and_returns_token(client: TestClient, session: Session):
    response = register(client)

    assert response.status_code == 201
    body = response.json()
    assert body["user"]["email"] == "awa@example.com"
    assert body["user"]["role"] == "client"
    assert decode_token(body["access_token"])["role"] == "client"
    me = client.get("/me", headers={"Authorization": f"Bearer {body['access_token']}"})
    assert me.json()["email"] == "awa@example.com"


def test_password_is_stored_hashed_never_in_clear(client: TestClient, session: Session):
    register(client)

    user = session.exec(select(User).where(User.email == "awa@example.com")).one()

    assert user.password_hash is not None
    assert user.password_hash != PASSWORD
    assert PASSWORD not in user.password_hash
    assert user.password_hash.startswith("$argon2")


def test_response_never_contains_the_hash(client: TestClient):
    response = register(client)

    assert response.status_code == 201
    body = response.json()
    assert "password" not in str(body)
    assert "argon2" not in str(body)


def test_register_cannot_choose_the_role(client: TestClient):
    body = register(client, role="pro").json()

    assert body["user"]["role"] == "client"


def test_register_with_existing_email_returns_409(client: TestClient):
    register(client)

    assert register(client).status_code == 409
    assert register(client, email="  AWA@Example.com ").status_code == 409


def test_register_with_seeded_pro_email_returns_409(client: TestClient, session: Session):
    seed(session)

    assert register(client, email="pro.paris@example.com").status_code == 409


def test_register_with_short_password_returns_422(client: TestClient):
    assert register(client, password="short").status_code == 422


@pytest.mark.parametrize("email", ["not-an-email", "a@b", "", "two words@example.com"])
def test_register_with_malformed_email_returns_422(client: TestClient, email: str):
    assert register(client, email=email).status_code == 422


def test_login_returns_token_and_role(client: TestClient):
    register(client)

    response = client.post("/auth/login", json={"email": "awa@example.com", "password": PASSWORD})

    assert response.status_code == 200
    body = response.json()
    assert body["user"]["role"] == "client"
    assert decode_token(body["access_token"])["role"] == "client"


def test_login_is_case_insensitive_and_trims_email(client: TestClient):
    register(client)

    response = client.post("/auth/login", json={"email": " AWA@Example.COM ", "password": PASSWORD})

    assert response.status_code == 200


def test_wrong_password_and_unknown_email_return_the_same_401(client: TestClient):
    register(client)

    wrong = client.post("/auth/login", json={"email": "awa@example.com", "password": "nope-nope"})
    unknown = client.post("/auth/login", json={"email": "who@example.com", "password": PASSWORD})

    assert wrong.status_code == unknown.status_code == 401
    assert wrong.json() == unknown.json()


def test_user_without_password_hash_cannot_log_in(client: TestClient, session: Session):
    session.add(User(email="legacy@example.com", name="Old", role=Role.client))
    session.commit()

    response = client.post("/auth/login", json={"email": "legacy@example.com", "password": "x" * 9})

    assert response.status_code == 401


def test_seeded_pro_logs_in_with_seed_password(
    client: TestClient, session: Session, seed_pro_password: str
):
    seed(session)

    response = client.post(
        "/auth/login", json={"email": "pro.paris@example.com", "password": seed_pro_password}
    )

    assert response.status_code == 200
    assert response.json()["user"]["role"] == "pro"
    assert response.json()["user"]["location_id"] is not None


def test_seed_gives_a_password_to_an_existing_pro_without_one(session: Session):
    seed(session)
    pro = session.exec(select(User).where(User.email == "pro.paris@example.com")).one()
    pro.password_hash = None
    session.add(pro)
    session.commit()

    seed(session)

    session.refresh(pro)
    assert pro.password_hash is not None


def test_seed_does_not_overwrite_an_existing_pro_password(session: Session):
    seed(session)
    pro = session.exec(select(User).where(User.email == "pro.paris@example.com")).one()
    before = pro.password_hash
    assert before is not None

    seed(session)

    session.refresh(pro)
    assert pro.password_hash == before


def test_seed_fails_without_seed_pro_password(
    session: Session, monkeypatch: pytest.MonkeyPatch
):
    monkeypatch.delenv("SEED_PRO_PASSWORD")
    get_settings.cache_clear()

    with pytest.raises(RuntimeError, match="SEED_PRO_PASSWORD"):
        seed(session)

    assert session.exec(select(User)).all() == []
