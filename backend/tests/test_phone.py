import pytest

from app.phone import normalize_phone


@pytest.mark.parametrize("raw", ["06 12 34 56 78", "0612345678", "+33612345678"])
def test_french_formats_all_normalise_to_same_e164(raw: str):
    assert normalize_phone(raw) == "+33612345678"


def test_non_numeric_input_raises_value_error():
    with pytest.raises(ValueError):
        normalize_phone("abc")


def test_valid_syntax_but_impossible_number_raises_value_error():
    with pytest.raises(ValueError):
        normalize_phone("0612")


def test_explicit_region_overrides_default():
    assert normalize_phone("670123456", region="CM") == "+237670123456"
