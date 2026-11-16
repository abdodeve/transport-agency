from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session

from app.db import get_session
from app.deps import current_user
from app.schemas import AgencyOut
from app.services import agencies as agency_service

router = APIRouter(prefix="/agencies", dependencies=[Depends(current_user)])


@router.get("", response_model=list[AgencyOut])
def list_agencies(
    q: str | None = None,
    city: str | None = None,
    origin_city: str | None = None,
    destination_city: str | None = None,
    session: Session = Depends(get_session),
) -> list[AgencyOut]:
    return agency_service.search_agencies(
        session, q, city, origin_city=origin_city, destination_city=destination_city
    )


@router.get("/{agency_id}", response_model=AgencyOut)
def read_agency(agency_id: int, session: Session = Depends(get_session)) -> AgencyOut:
    agency = agency_service.get_agency(session, agency_id)
    if agency is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Agency not found")
    return agency
