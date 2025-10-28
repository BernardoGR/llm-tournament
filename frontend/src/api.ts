// API configuration and types
const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";
const API_V1 = `${API_BASE_URL}/api/v1`;

export type GenerationMode = "manual" | "llm" | "mock";

export interface Tournament {
  id: number;
  question: string;
  status: string;
  prompt_count?: number;
}

export interface TournamentDetail {
  id: number;
  question: string;
  status: string;
  generation_mode?: string;
  error_message?: string;
  prompts: Array<{
    id: number;
    prompt_text: string;
    llm_response?: string;
    source?: string;
    latency_ms?: number;
  }>;
}

export interface Pair {
  prompt_a: {
    id: number;
    prompt_text: string;
    llm_response: string;
    source?: string;
  };
  prompt_b: {
    id: number;
    prompt_text: string;
    llm_response: string;
    source?: string;
  };
  total_pairs: number;
  session_progress: number;
}

export interface LeaderboardRow {
  prompt_id: number;
  prompt_text: string;
  wins: number;
  losses: number;
  win_rate: number;
}

export interface CreateTournamentRequest {
  question: string;
  prompts: string[];
  generation_mode: GenerationMode;
  manual_responses?: (string | null)[];
  start_date?: string;
  end_date?: string;
}

export interface VoteRequest {
  prompt_a_id: number;
  prompt_b_id: number;
  winner_prompt_id: number;
  session_id: string;
}

// API functions
export const api = {
  async getTournaments(): Promise<Tournament[]> {
    const response = await fetch(`${API_V1}/tournaments`);
    if (!response.ok) throw new Error("Failed to fetch tournaments");
    return response.json();
  },

  async getTournament(id: number): Promise<TournamentDetail> {
    const response = await fetch(`${API_V1}/tournaments/${id}`);
    if (!response.ok) throw new Error("Failed to fetch tournament");
    return response.json();
  },

  async createTournament(
    tournament: CreateTournamentRequest
  ): Promise<Tournament> {
    const response = await fetch(`${API_V1}/admin/tournaments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(tournament),
    });
    if (!response.ok) throw new Error("Failed to create tournament");
    return response.json();
  },

  async getNextPair(
    tournamentId: number,
    sessionId: string
  ): Promise<Pair | null> {
    const response = await fetch(
      `${API_V1}/tournaments/${tournamentId}/next-pair?session_id=${sessionId}`
    );

    // 204 No Content means no more pairs available
    if (response.status === 204) {
      return null;
    }

    if (!response.ok) {
      throw new Error("Failed to fetch next pair");
    }

    return response.json();
  },

  async castVote(tournamentId: number, vote: VoteRequest): Promise<void> {
    const response = await fetch(`${API_V1}/tournaments/${tournamentId}/vote`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(vote),
    });
    if (!response.ok) throw new Error("Failed to cast vote");
  },

  async getLeaderboard(tournamentId: number): Promise<LeaderboardRow[]> {
    const response = await fetch(
      `${API_V1}/tournaments/${tournamentId}/leaderboard`
    );
    if (!response.ok) throw new Error("Failed to fetch leaderboard");
    return response.json();
  },
};
