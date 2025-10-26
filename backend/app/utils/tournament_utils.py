"""
Utility functions for tournament operations.
"""

import itertools
from typing import List, Tuple


def normalize_pair(a: int, b: int) -> Tuple[int, int]:
    """Normalize a pair of IDs to ensure consistent ordering."""
    return (a, b) if a < b else (b, a)


def compute_pairs(prompt_ids: List[int]) -> List[Tuple[int, int]]:
    """Compute all unique pairs from a list of prompt IDs."""
    return [
        normalize_pair(a, b) for a, b in itertools.combinations(sorted(prompt_ids), 2)
    ]


def calculate_win_rate(wins: int, losses: int) -> float:
    """Calculate win rate as a percentage."""
    total = wins + losses
    return (wins / total) if total > 0 else 0.0
