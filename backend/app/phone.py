import phonenumbers

from app.config import get_settings


def normalize_phone(raw: str, region: str | None = None) -> str:
    """Return `raw` as an E.164 number. Raises ValueError if it is not a valid number."""
    region = region or get_settings().default_phone_region
    try:
        number = phonenumbers.parse(raw, region)
    except phonenumbers.NumberParseException as exc:
        raise ValueError(f"Invalid phone number: {raw!r}") from exc
    if not phonenumbers.is_valid_number(number):
        raise ValueError(f"Invalid phone number: {raw!r}")
    return phonenumbers.format_number(number, phonenumbers.PhoneNumberFormat.E164)
