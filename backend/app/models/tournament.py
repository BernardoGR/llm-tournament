"""
Database models for the LLM Tournament application.
"""

from datetime import datetime
from typing import List, Optional
from sqlmodel import SQLModel, Field, Relationship, UniqueConstraint
from enum import Enum


class GenerationMode(str, Enum):
    """Generation mode for tournament responses."""

    MANUAL = "manual"
    LLM = "llm"
    MOCK = "mock"


class TournamentStatus(str, Enum):
    """Tournament status."""

    PENDING = "pending"
    READY = "ready"
    FAILED = "failed"


class ResponseSource(str, Enum):
    """Source of the response."""

    MANUAL = "manual"
    LLM = "llm"
    MOCK = "mock"


class Tournament(SQLModel, table=True):
    """Tournament model."""

    id: Optional[int] = Field(default=None, primary_key=True)
    question: str
    status: str = Field(default="pending")  # pending | ready | failed
    generation_mode: Optional[str] = None  # manual | llm | mock
    error_message: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None

    prompts: List["Prompt"] = Relationship(back_populates="tournament")


class Prompt(SQLModel, table=True):
    """Prompt model."""

    id: Optional[int] = Field(default=None, primary_key=True)
    tournament_id: int = Field(foreign_key="tournament.id", index=True)
    prompt_text: str
    llm_response: Optional[str] = None
    source: Optional[str] = None  # manual | llm | mock
    latency_ms: Optional[int] = None

    tournament: Tournament = Relationship(back_populates="prompts")


class Vote(SQLModel, table=True):
    """Vote model - stores pairwise comparisons."""

    __table_args__ = (
        UniqueConstraint(
            "tournament_id",
            "prompt_a_id",
            "prompt_b_id",
            "session_id",
            name="uq_vote_pair_session",
        ),
    )
    id: Optional[int] = Field(default=None, primary_key=True)
    tournament_id: int = Field(foreign_key="tournament.id", index=True)
    prompt_a_id: int = Field(foreign_key="prompt.id", index=True)
    prompt_b_id: int = Field(foreign_key="prompt.id", index=True)
    winner_prompt_id: int = Field(foreign_key="prompt.id", index=True)
    session_id: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
