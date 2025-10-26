"""
Database configuration and initialization.
"""

from sqlmodel import SQLModel, create_engine, Session
from app.config import settings

# Create engine
engine = create_engine(settings.DATABASE_URL, echo=False)


def init_db() -> None:
    """Initialize database tables."""
    SQLModel.metadata.create_all(engine)


def get_session() -> Session:
    """Get database session."""
    with Session(engine) as session:
        yield session
