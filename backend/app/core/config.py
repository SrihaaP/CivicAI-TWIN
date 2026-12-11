import os
from typing import List, Union
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "CivicAI Twin API"
    APP_ENV: str = "development"
    DEBUG: bool = True
    PORT: int = 8000
    HOST: str = "0.0.0.0"

    # Security
    JWT_SECRET_KEY: str = "dev_jwt_secret_civicai_twin_access_key_super_secure_2026"
    JWT_REFRESH_SECRET_KEY: str = "dev_jwt_refresh_secret_civicai_twin_key_super_secure_2026"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # Database
    DATABASE_URL: str = "sqlite:///./civicai.db"

    # CORS
    ALLOWED_ORIGINS: Union[str, List[str]] = "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173"

    # AI Configuration
    AI_PROVIDER: str = "mock"  # "mock" | "gemini" | "openai" | "local"
    GEMINI_API_KEY: str = ""
    OPENAI_API_KEY: str = ""

    # Digital Twin Simulation
    SIMULATION_TICK_RATE_MS: int = 1000
    RISK_PREDICTION_THRESHOLD: float = 0.75

    @field_validator("ALLOWED_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, v: Union[str, List[str]]) -> List[str]:
        if isinstance(v, str):
            return [origin.strip() for origin in v.split(",") if origin.strip()]
        return v

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )


settings = Settings()
