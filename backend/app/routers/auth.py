from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, select

from app.db import get_session
from app.deps import current_user
from app.models import Role, User
from app.phone import normalize_phone
from app.schemas import LoginIn, PhoneIn, PushTokenIn, RegisterIn, TokenOut, UserOut
from app.security import create_token, hash_password, verify_password
from app.services import pros

router = APIRouter()

# Verified against when the email is unknown, so both login failures cost the same time.
_DUMMY_HASH = hash_password("not-a-real-password")


def _user_out(session: Session, user: User) -> UserOut:
    return UserOut(
        id=user.id,
        email=user.email,
        name=user.name,
        phone=user.phone,
        role=user.role,
        identity_verified=user.identity_verified,
        location_ids=sorted(pros.location_ids(session, user)),
    )


def _token_out(session: Session, user: User) -> TokenOut:
    return TokenOut(access_token=create_token(user), user=_user_out(session, user))


@router.post("/auth/register", response_model=TokenOut, status_code=status.HTTP_201_CREATED)
def register(body: RegisterIn, session: Session = Depends(get_session)) -> TokenOut:
    conflict = HTTPException(status.HTTP_409_CONFLICT, "Email already registered")
    if session.exec(select(User).where(User.email == body.email)).first() is not None:
        raise conflict
    user = User(
        email=body.email,
        name=body.name,
        role=Role.client,
        password_hash=hash_password(body.password),
    )
    session.add(user)
    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        raise conflict from None
    session.refresh(user)
    return _token_out(session, user)


@router.post("/auth/login", response_model=TokenOut)
def login(body: LoginIn, session: Session = Depends(get_session)) -> TokenOut:
    user = session.exec(select(User).where(User.email == body.email)).first()
    hashed = user.password_hash if user and user.password_hash else _DUMMY_HASH
    valid = verify_password(body.password, hashed)
    if user is None or not user.password_hash or not valid:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid email or password")
    return _token_out(session, user)


@router.get("/me", response_model=UserOut)
def read_me(
    user: User = Depends(current_user),
    session: Session = Depends(get_session),
) -> UserOut:
    return _user_out(session, user)


@router.put("/me/phone", response_model=UserOut)
def set_phone(
    body: PhoneIn,
    user: User = Depends(current_user),
    session: Session = Depends(get_session),
) -> UserOut:
    try:
        user.phone = normalize_phone(body.phone)
    except ValueError:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Invalid phone number") from None
    session.add(user)
    session.commit()
    session.refresh(user)
    return _user_out(session, user)


@router.put("/me/push-token", status_code=status.HTTP_204_NO_CONTENT)
def set_push_token(
    body: PushTokenIn,
    user: User = Depends(current_user),
    session: Session = Depends(get_session),
) -> Response:
    user.push_token = body.token
    session.add(user)
    session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
