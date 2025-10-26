"""
Tournament service layer - business logic for tournament operations.
"""

import random
from typing import List, Optional
from sqlmodel import Session, select
from datetime import datetime

from app.models.tournament import Tournament, Prompt
from app.models.schemas import (
    CreateTournamentRequest,
    TournamentSummary,
    TournamentDetail,
    PromptInfo,
)


class TournamentService:
    """Service class for tournament operations."""

    def __init__(self, db: Session):
        self.db = db

    def create_tournament(
        self, tournament_data: CreateTournamentRequest
    ) -> TournamentSummary:
        """Create a new tournament with prompts and mock responses."""
        # Create tournament
        tournament = Tournament(
            question=tournament_data.question,
            status="pending",
            start_date=tournament_data.start_date,
            end_date=tournament_data.end_date,
        )
        self.db.add(tournament)
        self.db.commit()
        self.db.refresh(tournament)

        # Create prompts with mock responses
        prompts = []
        for text in tournament_data.prompts:
            mock_response = self._generate_mock_response(text)
            prompt = Prompt(
                tournament_id=tournament.id,
                prompt_text=text,
                llm_response=mock_response,
            )
            self.db.add(prompt)
            prompts.append(prompt)
        self.db.commit()

        # Mark tournament as ready
        tournament.status = "ready"
        self.db.add(tournament)
        self.db.commit()

        return TournamentSummary(
            id=tournament.id, question=tournament.question, status=tournament.status
        )

    def get_tournaments(self) -> List[TournamentSummary]:
        """Get all tournaments."""
        tournaments = self.db.exec(select(Tournament)).all()
        return [
            TournamentSummary(id=t.id, question=t.question, status=t.status)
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
            )
            for prompt in prompts
        ]

        return TournamentDetail(
            id=tournament.id,
            question=tournament.question,
            status=tournament.status,
            prompts=prompt_infos,
        )

    def _generate_mock_response(self, prompt_text: str) -> str:
        """Generate a mock LLM response for a prompt."""
        mock_responses = [
            "A gentle explanation perfect for young children, using simple words and relatable examples.",
            "A more detailed response with helpful analogies that children can understand.",
            "A creative story-based approach that makes learning fun and memorable.",
            "A practical explanation that parents can easily use at home.",
            "A comprehensive answer covering both emotional and factual aspects.",
            "An interactive approach that encourages questions and engagement.",
            "A step-by-step breakdown that's easy to follow and remember.",
            "A visual and descriptive explanation that paints clear mental pictures.",
        ]

        base_response = random.choice(mock_responses)
        return f"{base_response} [Response to: {prompt_text[:50]}...]"
