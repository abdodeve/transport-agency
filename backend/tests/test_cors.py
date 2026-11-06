from fastapi.testclient import TestClient

from app.main import app


def test_login_preflight_from_expo_web_is_allowed():
    response = TestClient(app).options(
        "/auth/login",
        headers={
            "Origin": "http://localhost:8081",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
    )
    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] in ("*", "http://localhost:8081")
