"""
Voting service layer - business logic for voting operations.
"""

import random
from typing import List, Optional, Dict
from sqlmodel import Session, select

from app.models.tournament import Tournament, Prompt, Vote
from app.models.schemas import VoteRequest, PairResponse, PromptInfo, LeaderboardRow
from app.utils.tournament_utils import compute_pairs, normalize_pair, calculate_win_rate


class VotingService:
    """Service class for voting operations."""

    def __init__(self, db: Session):
        self.db = db

    def get_next_pair(
        self, tournament_id: int, session_id: str
    ) -> Optional[PairResponse]:
        """Get the next pair for voting."""
        tournament = self.db.get(Tournament, tournament_id)
        if not tournament or tournament.status != "ready":
            return None

        prompts = self.db.exec(
            select(Prompt).where(Prompt.tournament_id == tournament_id)
        ).all()

        if len(prompts) < 2:
            return None

        pairs = compute_pairs([p.id for p in prompts])

        # Fetch all votes for this tournament once
        all_votes = self.db.exec(
            select(Vote).where(Vote.tournament_id == tournament_id)
        ).all()

        # Count votes per pair and track session's voted pairs
        pair_counts = {pair: 0 for pair in pairs}
        voted_pairs = set()

        for vote in all_votes:
            pair = normalize_pair(vote.prompt_a_id, vote.prompt_b_id)
            pair_counts[pair] = pair_counts.get(pair, 0) + 1
            if vote.session_id == session_id:
                voted_pairs.add(pair)

        # Find candidates (pairs not voted by this session)
        candidates = [
            (pair, count)
            for pair, count in pair_counts.items()
            if pair not in voted_pairs
        ]

        if not candidates:
            return None  # No more pairs for this session

        # Select pair with minimum votes
        min_count = min(count for _, count in candidates)
        least_voted = [pair for pair, count in candidates if count == min_count]
        a, b = random.choice(least_voted)

        # Get prompt responses
        prompt_a_info = self._get_prompt_info(a)
        prompt_b_info = self._get_prompt_info(b)

        if not prompt_a_info or not prompt_b_info:
            return None

        total_pairs = len(pairs)
        session_progress = len(voted_pairs) / total_pairs if total_pairs > 0 else 0.0

        return PairResponse(
            prompt_a=prompt_a_info,
            prompt_b=prompt_b_info,
            total_pairs=total_pairs,
            session_progress=session_progress,
        )

    def cast_vote(self, tournament_id: int, vote_data: VoteRequest) -> bool:
        """Cast a vote for a pair."""
        a, b = normalize_pair(vote_data.prompt_a_id, vote_data.prompt_b_id)

        if vote_data.winner_prompt_id not in (a, b):
            return False

        # Validate tournament and prompts
        tournament = self.db.get(Tournament, tournament_id)
        if not tournament:
            return False

        prompt_a = self.db.get(Prompt, a)
        prompt_b = self.db.get(Prompt, b)
        if (
            not prompt_a
            or not prompt_b
            or prompt_a.tournament_id != tournament_id
            or prompt_b.tournament_id != tournament_id
        ):
            return False

        # Check for duplicate vote
        existing_vote = self.db.exec(
            select(Vote).where(
                (Vote.tournament_id == tournament_id)
                & (Vote.prompt_a_id == a)
                & (Vote.prompt_b_id == b)
                & (Vote.session_id == vote_data.session_id)
            )
        ).first()

        if existing_vote:
            return False  # Already voted on this pair

        # Create new vote
        vote = Vote(
            tournament_id=tournament_id,
            prompt_a_id=a,
            prompt_b_id=b,
            winner_prompt_id=vote_data.winner_prompt_id,
            session_id=vote_data.session_id,
        )

        self.db.add(vote)
        self.db.commit()
        return True

    def get_leaderboard(self, tournament_id: int) -> List[LeaderboardRow]:
        """Get tournament leaderboard."""
        prompts = self.db.exec(
            select(Prompt).where(Prompt.tournament_id == tournament_id)
        ).all()

        if not prompts:
            return []

        # Initialize counters
        wins = {p.id: 0 for p in prompts}
        losses = {p.id: 0 for p in prompts}

        # Count wins and losses
        votes = self.db.exec(
            select(Vote).where(Vote.tournament_id == tournament_id)
        ).all()

        for vote in votes:
            wins[vote.winner_prompt_id] += 1
            # Determine loser
            loser_id = (
                vote.prompt_a_id
                if vote.winner_prompt_id == vote.prompt_b_id
                else vote.prompt_b_id
            )
            if loser_id in losses:
                losses[loser_id] += 1

        # Create leaderboard entries
        rows = []
        for prompt in prompts:
            w, l = wins[prompt.id], losses[prompt.id]
            win_rate = calculate_win_rate(w, l)

            rows.append(
                LeaderboardRow(
                    prompt_id=prompt.id,
                    prompt_text=prompt.prompt_text,
                    wins=w,
                    losses=l,
                    win_rate=round(win_rate, 3),
                )
            )

        # Sort by wins (desc), then win rate (desc)
        rows.sort(key=lambda r: (r.wins, r.win_rate), reverse=True)
        return rows

    def _get_prompt_info(self, prompt_id: int) -> Optional[PromptInfo]:
        """Get prompt information with response."""
        prompt = self.db.get(Prompt, prompt_id)
        if not prompt:
            return None

        return PromptInfo(
            id=prompt.id,
            prompt_text=prompt.prompt_text,
            llm_response=prompt.llm_response or "No response available",
            source=prompt.source,
        )
