from functools import lru_cache

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "sqlite:///./dev.db"
    jwt_secret: str = "dev-only-secret-change-me-in-production-0123456789"
    env: str = "dev"
    default_phone_region: str = "FR"
    resend_api_key: str | None = None
    resend_from: str = "onboarding@resend.dev"
    seed_pro_password: str | None = None
    # Comma-separated origins allowed to call the API from a browser (Expo web).
    cors_origins: str = "*"

    @field_validator("database_url")
    @classmethod
    def _use_psycopg_driver(cls, url: str) -> str:
        # Render and other hosts give postgres:// or postgresql://; SQLAlchemy needs the driver.
        for prefix in ("postgres://", "postgresql://"):
            if url.startswith(prefix):
                return "postgresql+psycopg://" + url[len(prefix) :]
        return url


@lru_cache
def get_settings() -> Settings:
    return Settings()
