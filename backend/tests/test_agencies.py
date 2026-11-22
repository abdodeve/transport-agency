from datetime import UTC, datetime, timedelta

from fastapi.testclient import TestClient
from sqlmodel import Session, select

from app.models import Agency, AgencyLocation, Role, Route, User, UserLocation
from app.security import create_token
from app.seed import seed


def today():
    return datetime.now(UTC).date()


def headers_for_client(session: Session) -> dict[str, str]:
    user = User(email="client@example.com", name="Awa", role=Role.client)
    session.add(user)
    session.commit()
    session.refresh(user)
    return {"Authorization": f"Bearer {create_token(user)}"}


def names(response) -> list[str]:
    return [agency["name"] for agency in response.json()]


def test_search_by_unaccented_query_finds_accented_city(client: TestClient, session: Session):
    seed(session)
    headers = headers_for_client(session)

    response = client.get("/agencies", params={"q": "yaounde"}, headers=headers)

    assert response.status_code == 200
    assert names(response) == ["Express Afrique"]
    cities = {loc["city"] for loc in response.json()[0]["locations"]}
    assert "Yaoundé" in cities


def test_search_matches_agency_name_case_insensitively(client: TestClient, session: Session):
    seed(session)
    headers = headers_for_client(session)

    response = client.get("/agencies", params={"q": "TRANS sahel"}, headers=headers)

    assert names(response) == ["Trans Sahel"]


def test_city_filter_keeps_only_agencies_with_a_location_there(
    client: TestClient, session: Session
):
    seed(session)
    headers = headers_for_client(session)

    response = client.get("/agencies", params={"city": "DAKAR"}, headers=headers)

    assert names(response) == ["Trans Sahel"]


def test_no_filter_returns_all_agencies(client: TestClient, session: Session):
    seed(session)
    headers = headers_for_client(session)

    response = client.get("/agencies", headers=headers)

    assert sorted(names(response)) == ["Express Afrique", "Trans Sahel"]


def test_past_routes_are_excluded(client: TestClient, session: Session):
    seed(session)
    agency = session.exec(select(Agency).where(Agency.name == "Express Afrique")).one()
    session.add(
        Route(
            agency_id=agency.id,
            origin_city="Paris",
            destination_city="Garoua",
            departure_date=today() - timedelta(days=1),
            estimated_arrival_date=today() + timedelta(days=6),
        )
    )
    session.commit()
    headers = headers_for_client(session)

    response = client.get("/agencies", params={"q": "express"}, headers=headers)

    routes = response.json()[0]["routes"]
    assert routes
    assert all(route["departure_date"] >= today().isoformat() for route in routes)
    assert "Garoua" not in {route["destination_city"] for route in routes}


def test_route_departing_today_is_included(client: TestClient, session: Session):
    seed(session)
    agency = session.exec(select(Agency).where(Agency.name == "Express Afrique")).one()
    session.add(
        Route(
            agency_id=agency.id,
            origin_city="Paris",
            destination_city="Garoua",
            departure_date=today(),
            estimated_arrival_date=today() + timedelta(days=7),
        )
    )
    session.commit()
    headers = headers_for_client(session)

    response = client.get(f"/agencies/{agency.id}", headers=headers)

    assert "Garoua" in {route["destination_city"] for route in response.json()["routes"]}


def test_agency_detail_lists_products_as_list(client: TestClient, session: Session):
    seed(session)
    agency = session.exec(select(Agency).where(Agency.name == "Express Afrique")).one()
    headers = headers_for_client(session)

    body = client.get(f"/agencies/{agency.id}", headers=headers).json()

    assert body["name"] == "Express Afrique"
    assert isinstance(body["accepted_products"], list)
    assert body["accepted_products"]
    assert body["locations"]


def test_unknown_agency_returns_404(client: TestClient, session: Session):
    headers = headers_for_client(session)

    assert client.get("/agencies/9999", headers=headers).status_code == 404


def test_seed_twice_creates_no_duplicates(session: Session):
    seed(session)
    counts = [
        len(session.exec(select(model)).all()) for model in (Agency, AgencyLocation, Route, User)
    ]

    seed(session)

    assert [
        len(session.exec(select(model)).all()) for model in (Agency, AgencyLocation, Route, User)
    ] == counts


def test_seed_creates_two_pros_each_with_a_location(session: Session):
    seed(session)

    pros = session.exec(select(User).where(User.role == Role.pro)).all()
    assignments = {
        row.user_id: row.location_id
        for row in session.exec(select(UserLocation)).all()
    }

    assert len(pros) == 2
    assert all(pro.id in assignments for pro in pros)
    cities = {session.get(AgencyLocation, assignments[pro.id]).city for pro in pros}
    assert len(cities) == 2


def test_seed_covers_at_least_three_cities(session: Session):
    seed(session)

    cities = {loc.city for loc in session.exec(select(AgencyLocation)).all()}

    assert len(cities) >= 3


def test_unauthenticated_request_returns_401(client: TestClient):
    assert client.get("/agencies").status_code == 401
    assert client.get("/agencies/1").status_code == 401


def test_origin_and_destination_filters_keep_only_matching_agencies(
    client: TestClient, session: Session
):
    seed(session)
    headers = headers_for_client(session)

    response = client.get(
        "/agencies",
        params={"origin_city": "Paris", "destination_city": "Dakar"},
        headers=headers,
    )

    assert names(response) == ["Trans Sahel"]


def test_origin_and_destination_filters_match_seeded_route(client: TestClient, session: Session):
    seed(session)
    headers = headers_for_client(session)

    response = client.get(
        "/agencies",
        params={"origin_city": "Paris", "destination_city": "Yaoundé"},
        headers=headers,
    )

    assert names(response) == ["Express Afrique"]


def test_origin_filter_is_accent_insensitive(client: TestClient, session: Session):
    seed(session)
    agency = session.exec(select(Agency).where(Agency.name == "Express Afrique")).one()
    session.add(
        Route(
            agency_id=agency.id,
            origin_city="Yaoundé",
            destination_city="Douala",
            departure_date=today() + timedelta(days=3),
            estimated_arrival_date=today() + timedelta(days=4),
        )
    )
    session.commit()
    headers = headers_for_client(session)

    response = client.get(
        "/agencies",
        params={"origin_city": "yaounde", "destination_city": "douala"},
        headers=headers,
    )

    assert names(response) == ["Express Afrique"]


def test_destination_filter_is_case_insensitive(client: TestClient, session: Session):
    seed(session)
    headers = headers_for_client(session)

    response = client.get("/agencies", params={"destination_city": "DAKAR"}, headers=headers)

    assert names(response) == ["Trans Sahel"]


def test_past_route_does_not_match_filters(client: TestClient, session: Session):
    seed(session)
    agency = session.exec(select(Agency).where(Agency.name == "Express Afrique")).one()
    session.add(
        Route(
            agency_id=agency.id,
            origin_city="Paris",
            destination_city="Garoua",
            departure_date=today() - timedelta(days=1),
            estimated_arrival_date=today() + timedelta(days=6),
        )
    )
    session.commit()
    headers = headers_for_client(session)

    response = client.get("/agencies", params={"destination_city": "Garoua"}, headers=headers)

    assert names(response) == []
