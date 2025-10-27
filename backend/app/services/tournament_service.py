"""
Tournament service layer - business logic for tournament operations.
"""

from typing import List, Optional
from sqlmodel import Session, select

from app.models.tournament import Tournament, Prompt
from app.models.schemas import (
    CreateTournamentRequest,
    TournamentSummary,
    TournamentDetail,
    PromptInfo,
)
from app.services.generation_service import GenerationService


class TournamentService:
    """Service class for tournament operations."""

    def __init__(self, db: Session):
        self.db = db
        self.generation_service = GenerationService()

    def create_tournament(
        self, tournament_data: CreateTournamentRequest
    ) -> TournamentSummary:
        """Create a new tournament with prompts and responses."""
        # Validate manual_responses length if provided
        if tournament_data.manual_responses:
            if len(tournament_data.manual_responses) != len(tournament_data.prompts):
                raise ValueError("manual_responses must have same length as prompts")

        # Create tournament
        tournament = Tournament(
            question=tournament_data.question,
            status="pending",
            generation_mode=tournament_data.generation_mode,
            start_date=tournament_data.start_date,
            end_date=tournament_data.end_date,
        )
        self.db.add(tournament)
        self.db.commit()
        self.db.refresh(tournament)

        # Generate responses for each prompt
        try:
            prompts = []
            for idx, prompt_text in enumerate(tournament_data.prompts):
                manual_response = None
                if tournament_data.manual_responses:
                    manual_response = tournament_data.manual_responses[idx]

                response, source, latency_ms = (
                    self.generation_service.generate_response(
                        question=tournament_data.question,
                        prompt_text=prompt_text,
                        mode=tournament_data.generation_mode,
                        manual_response=manual_response,
                    )
                )

                prompt = Prompt(
                    tournament_id=tournament.id,
                    prompt_text=prompt_text,
                    llm_response=response,
                    source=source,
                    latency_ms=latency_ms,
                )
                self.db.add(prompt)
                prompts.append(prompt)

            self.db.commit()

            # Mark tournament as ready
            tournament.status = "ready"
            self.db.add(tournament)
            self.db.commit()

        except Exception as e:
            # Mark tournament as failed
            tournament.status = "failed"
            tournament.error_message = str(e)
            self.db.add(tournament)
            self.db.commit()

        self.db.refresh(tournament)

        return TournamentSummary(
            id=tournament.id,
            question=tournament.question,
            status=tournament.status,
            prompt_count=len(tournament_data.prompts),
        )

    def get_tournaments(self) -> List[TournamentSummary]:
        """Get all tournaments."""
        tournaments = self.db.exec(select(Tournament)).all()
        return [
            TournamentSummary(
                id=t.id,
                question=t.question,
                status=t.status,
                prompt_count=len(t.prompts) if t.prompts else 0,
            )
            for t in tournaments
        ]

    def get_tournament_detail(self, tournament_id: int) -> Optional[TournamentDetail]:
        """Get detailed tournament information."""
        tournament = self.db.get(Tournament, tournament_id)
        if not tournament:
            return None

        prompts = self.db.exec(
            select(Prompt).where(Prompt.tournament_id == tournament_id)
        ).all()

        prompt_infos = [
            PromptInfo(
                id=prompt.id,
                prompt_text=prompt.prompt_text,
                llm_response=prompt.llm_response,
                source=prompt.source,
                latency_ms=prompt.latency_ms,
            )
            for prompt in prompts
        ]

        return TournamentDetail(
            id=tournament.id,
            question=tournament.question,
            status=tournament.status,
            generation_mode=tournament.generation_mode,
            error_message=tournament.error_message,
            prompts=prompt_infos,
        )
