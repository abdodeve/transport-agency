from datetime import UTC, datetime, timedelta

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError

from app.config import get_settings
from app.models import User

ALGORITHM = "HS256"
TOKEN_LIFETIME = timedelta(days=7)

_hasher = PasswordHasher()


def create_token(user: User) -> str:
    claims = {
        "sub": str(user.id),
        "role": user.role.value,
        "exp": datetime.now(UTC) + TOKEN_LIFETIME,
    }
    return jwt.encode(claims, get_settings().jwt_secret, algorithm=ALGORITHM)


def decode_token(token: str) -> dict:
    """Return the token claims. Raises jwt.PyJWTError if the token is invalid or expired."""
    return jwt.decode(token, get_settings().jwt_secret, algorithms=[ALGORITHM])


def hash_password(plain: str) -> str:
    return _hasher.hash(plain)


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return _hasher.verify(hashed, plain)
    except (VerificationError, InvalidHashError):
        return False
