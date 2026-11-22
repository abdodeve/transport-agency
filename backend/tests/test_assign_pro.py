import pytest
from sqlmodel import Session

from app.assign_pro import assign
from app.models import Agency, AgencyLocation, Role, User
from app.services.pros import location_ids


def _world(session: Session):
    agency = Agency(name="Agence")
    session.add(agency)
    session.commit()
    paris = AgencyLocation(agency_id=agency.id, city="Paris")
    rabat = AgencyLocation(agency_id=agency.id, city="Rabat")
    session.add_all([paris, rabat])
    session.commit()
    pro = User(email="pro@pro.com", role=Role.pro)
    client = User(email="client@x.fr", role=Role.client)
    session.add_all([pro, client])
    session.commit()
    return pro, client, paris, rabat


def test_assign_all_locations_to_pro_and_is_idempotent(session: Session):
    pro, _, paris, rabat = _world(session)

    assert assign(session, "pro@pro.com", all_locations=True, location_ids=[]) == 2
    assert location_ids(session, pro) == {paris.id, rabat.id}
    assert assign(session, "pro@pro.com", all_locations=True, location_ids=[]) == 0


def test_assign_specific_locations(session: Session):
    pro, _, paris, _ = _world(session)

    assert assign(session, "pro@pro.com", all_locations=False, location_ids=[paris.id]) == 1
    assert location_ids(session, pro) == {paris.id}


def test_assign_refuses_client(session: Session):
    _, _, paris, _ = _world(session)

    with pytest.raises(SystemExit):
        assign(session, "client@x.fr", all_locations=False, location_ids=[paris.id])


def test_assign_refuses_unknown_user(session: Session):
    _world(session)

    with pytest.raises(SystemExit):
        assign(session, "nobody@x.fr", all_locations=True, location_ids=[])
