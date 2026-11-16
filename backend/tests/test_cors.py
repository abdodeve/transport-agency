from fastapi.testclient import TestClient

WEB_ORIGIN = "http://localhost:8081"


def test_login_preflight_allows_expo_web_origin(client: TestClient):
    response = client.options(
        "/auth/login",
        headers={
            "Origin": WEB_ORIGIN,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
    )

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == WEB_ORIGIN
    assert "POST" in response.headers["access-control-allow-methods"]


def test_login_response_is_readable_from_expo_web_origin(client: TestClient):
    response = client.post(
        "/auth/login",
        json={"email": "unknown@example.com", "password": "wrong-password"},
        headers={"Origin": WEB_ORIGIN},
    )

    assert response.status_code == 401
    assert response.headers["access-control-allow-origin"] == WEB_ORIGIN
