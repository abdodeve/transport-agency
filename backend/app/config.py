from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "sqlite:///./dev.db"
    jwt_secret: str = "dev-only-secret-change-me-in-production-0123456789"
    env: str = "dev"
    default_phone_region: str = "FR"
    resend_api_key: str | None = None
    seed_pro_password: str | None = None


@lru_cache
def get_settings() -> Settings:
    return Settings()
