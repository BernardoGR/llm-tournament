"""
Pydantic schemas for request/response models.
"""

from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


class CreateTournamentRequest(BaseModel):
    """Request model for creating a tournament."""

    question: str
    prompts: List[str] = Field(min_length=2)
    generation_mode: str = Field(pattern="^(manual|llm|mock)$")
    manual_responses: Optional[List[Optional[str]]] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None


class TournamentSummary(BaseModel):
    """Summary information about a tournament."""

    id: int
    question: str
    status: str
    prompt_count: Optional[int] = None


class PromptInfo(BaseModel):
    """Information about a prompt and its response."""

    id: int
    prompt_text: str
    llm_response: Optional[str] = None
    source: Optional[str] = None
    latency_ms: Optional[int] = None


class TournamentDetail(BaseModel):
    """Detailed tournament information."""

    id: int
    question: str
    status: str
    generation_mode: Optional[str] = None
    error_message: Optional[str] = None
    prompts: List[PromptInfo]


class VoteRequest(BaseModel):
    """Request model for casting a vote."""

    prompt_a_id: int
    prompt_b_id: int
    winner_prompt_id: int
    session_id: str


class PairResponse(BaseModel):
    """Response model for a prompt pair."""

    prompt_a: PromptInfo
    prompt_b: PromptInfo
    total_pairs: int
    session_progress: float


class LeaderboardRow(BaseModel):
    """Leaderboard entry."""

    prompt_id: int
    prompt_text: str
    wins: int
    losses: int
    win_rate: float
