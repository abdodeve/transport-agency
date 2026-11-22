from sqlmodel import Session

from app.models import Agency, AgencyLocation, Role, User, UserLocation
from app.services.pros import location_ids


def _locations(session: Session):
    agency = Agency(name="Agence")
    session.add(agency)
    session.commit()
    paris = AgencyLocation(agency_id=agency.id, city="Paris")
    rabat = AgencyLocation(agency_id=agency.id, city="Rabat")
    session.add_all([paris, rabat])
    session.commit()
    return paris, rabat


def test_location_ids_returns_every_assigned_location(session: Session):
    paris, rabat = _locations(session)
    pro = User(email="p@x.fr", role=Role.pro)
    session.add(pro)
    session.commit()
    session.add_all([
        UserLocation(user_id=pro.id, location_id=paris.id),
        UserLocation(user_id=pro.id, location_id=rabat.id),
    ])
    session.commit()

    assert location_ids(session, pro) == {paris.id, rabat.id}


def test_location_ids_is_empty_for_client(session: Session):
    paris, _ = _locations(session)
    client = User(email="c@x.fr", role=Role.client)
    session.add(client)
    session.commit()
    session.add(UserLocation(user_id=client.id, location_id=paris.id))
    session.commit()

    assert location_ids(session, client) == set()


def test_location_ids_is_empty_for_unassigned_pro(session: Session):
    pro = User(email="p@x.fr", role=Role.pro)
    session.add(pro)
    session.commit()

    assert location_ids(session, pro) == set()
