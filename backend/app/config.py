"""
Configuration settings for the LLM Tournament application.
"""

from typing import Optional


class Settings:
    """Application settings."""

    # Database
    DATABASE_URL: str = "sqlite:///./tournament.db"

    # API
    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "LLM Tournament API"

    # CORS
    BACKEND_CORS_ORIGINS: list[str] = ["http://localhost:3000"]

    # LLM Settings (for future real LLM integration)
    OPENAI_API_KEY: Optional[str] = None
    DEFAULT_MODEL: str = "gpt-3.5-turbo"
    DEFAULT_TEMPERATURE: float = 0.7
    DEFAULT_MAX_TOKENS: int = 150


settings = Settings()
