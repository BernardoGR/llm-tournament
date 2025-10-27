"""
Admin API endpoints.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session

from app.api.deps import get_db
from app.models.schemas import CreateTournamentRequest, TournamentSummary
from app.services.tournament_service import TournamentService

router = APIRouter()


@router.post("/tournaments", response_model=TournamentSummary)
def create_tournament(
    tournament_data: CreateTournamentRequest, db: Session = Depends(get_db)
):
    """Create a new tournament."""
    try:
        service = TournamentService(db)
        return service.create_tournament(tournament_data)
    except ValueError as e:
        # Handle validation errors (like missing API key)
        raise HTTPException(status_code=400, detail={"error": str(e)})
    except Exception as e:
        raise HTTPException(status_code=500, detail={"error": str(e)})
