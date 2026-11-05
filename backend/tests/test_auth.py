from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient
from sqlmodel import Session

from app.db import get_session
from app.deps import require_pro
from app.models import Role, User
from app.security import create_token


def make_user(session: Session, email: str = "a@example.com", role: Role = Role.client) -> User:
    user = User(email=email, name="Awa", role=role)
    session.add(user)
    session.commit()
    session.refresh(user)
    return user


def auth(user: User) -> dict[str, str]:
    return {"Authorization": f"Bearer {create_token(user)}"}


def test_me_returns_user_for_valid_token(client: TestClient, session: Session):
    user = make_user(session)

    body = client.get("/me", headers=auth(user)).json()

    assert body["email"] == "a@example.com"
    assert body["role"] == "client"
    assert "password_hash" not in body


def test_me_without_token_returns_401(client: TestClient):
    assert client.get("/me").status_code == 401


def test_me_with_garbage_token_returns_401(client: TestClient):
    response = client.get("/me", headers={"Authorization": "Bearer not-a-jwt"})
    assert response.status_code == 401


def test_me_with_token_of_deleted_user_returns_401(client: TestClient, session: Session):
    user = make_user(session)
    headers = auth(user)
    session.delete(user)
    session.commit()

    assert client.get("/me", headers=headers).status_code == 401


def test_put_phone_stores_e164(client: TestClient, session: Session):
    user = make_user(session)

    response = client.put("/me/phone", json={"phone": "06 12 34 56 78"}, headers=auth(user))

    assert response.status_code == 200
    assert response.json()["phone"] == "+33612345678"
    session.refresh(user)
    assert user.phone == "+33612345678"


def test_put_invalid_phone_returns_422(client: TestClient, session: Session):
    user = make_user(session)

    response = client.put("/me/phone", json={"phone": "abc"}, headers=auth(user))

    assert response.status_code == 422


def test_put_push_token_returns_204_and_stores_it(client: TestClient, session: Session):
    user = make_user(session)

    body = {"token": "ExpoPushToken[abc]"}

    response = client.put("/me/push-token", json=body, headers=auth(user))

    assert response.status_code == 204
    session.refresh(user)
    assert user.push_token == "ExpoPushToken[abc]"


def test_require_pro_allows_pro_and_refuses_client(session: Session):
    app = FastAPI()
    app.dependency_overrides[get_session] = lambda: session

    @app.get("/pro-only")
    def pro_only(user: User = Depends(require_pro)) -> dict[str, str]:
        return {"email": user.email}

    pro = make_user(session, "pro@example.com", Role.pro)
    client_user = make_user(session, "c@example.com", Role.client)
    http = TestClient(app)

    assert http.get("/pro-only", headers=auth(pro)).status_code == 200
    assert http.get("/pro-only", headers=auth(client_user)).status_code == 403
