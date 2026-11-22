from sqlmodel import Session, select

from app.models import Role, User, UserLocation


def location_ids(session: Session, user: User) -> set[int]:
    """Locations where this pro may act; empty for clients and unassigned pros."""
    if user.role != Role.pro:
        return set()
    rows = session.exec(
        select(UserLocation.location_id).where(UserLocation.user_id == user.id)
    ).all()
    return set(rows)
