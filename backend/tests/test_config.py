import pytest

from app.config import Settings


@pytest.mark.parametrize("prefix", ["postgres://", "postgresql://"])
def test_postgres_url_is_normalised_to_psycopg_driver(prefix):
    settings = Settings(database_url=f"{prefix}u:p@host:5432/db")
    assert settings.database_url == "postgresql+psycopg://u:p@host:5432/db"


def test_explicit_driver_and_sqlite_urls_are_unchanged():
    assert Settings(database_url="postgresql+psycopg://u:p@h/db").database_url == "postgresql+psycopg://u:p@h/db"
    assert Settings(database_url="sqlite:///./x.db").database_url == "sqlite:///./x.db"
