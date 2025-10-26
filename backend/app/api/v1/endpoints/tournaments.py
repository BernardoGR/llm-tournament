"""
Tournament API endpoints.
"""

from typing import List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlmodel import Session

from app.api.deps import get_db
from app.models.schemas import (
    TournamentSummary,
    TournamentDetail,
    PairResponse,
    VoteRequest,
    LeaderboardRow,
)
from app.services.tournament_service import TournamentService
from app.services.voting_service import VotingService

router = APIRouter()


@router.get("", response_model=List[TournamentSummary])
def list_tournaments(db: Session = Depends(get_db)):
    """Get all tournaments."""
    service = TournamentService(db)
    return service.get_tournaments()


@router.get("/{tournament_id}", response_model=TournamentDetail)
def get_tournament(tournament_id: int, db: Session = Depends(get_db)):
    """Get tournament details."""
    service = TournamentService(db)
    tournament = service.get_tournament_detail(tournament_id)
    if not tournament:
        raise HTTPException(status_code=404, detail="Tournament not found")
    return tournament


@router.get("/{tournament_id}/next-pair", response_model=PairResponse)
def get_next_pair(
    tournament_id: int, session_id: str = Query(...), db: Session = Depends(get_db)
):
    """Get next pair for voting."""
    service = VotingService(db)
    pair = service.get_next_pair(tournament_id, session_id)
    if not pair:
        raise HTTPException(
            status_code=204, detail="No remaining pairs for this session"
        )
    return pair


@router.post("/{tournament_id}/vote")
def cast_vote(
    tournament_id: int, vote_data: VoteRequest, db: Session = Depends(get_db)
):
    """Cast a vote."""
    service = VotingService(db)
    success = service.cast_vote(tournament_id, vote_data)
    if not success:
        raise HTTPException(
            status_code=409, detail="Vote failed - duplicate or invalid data"
        )
    return {"ok": True}


@router.get("/{tournament_id}/leaderboard", response_model=List[LeaderboardRow])
def get_leaderboard(tournament_id: int, db: Session = Depends(get_db)):
    """Get tournament leaderboard."""
    service = VotingService(db)
    return service.get_leaderboard(tournament_id)
