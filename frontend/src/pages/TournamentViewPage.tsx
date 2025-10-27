import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import { api, TournamentDetail, Pair, LeaderboardRow } from "../api";
import VotingInterface from "../components/VotingInterface";
import Leaderboard from "../components/Leaderboard";
import NoMorePairs from "../components/NoMorePairs";
import ShareButton from "../components/ShareButton";

const TournamentViewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const tournamentId = parseInt(id!);
  const [tournament, setTournament] = useState<TournamentDetail | null>(null);
  const [currentPair, setCurrentPair] = useState<Pair | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([]);
  const [sessionId, setSessionId] = useState<string>("");
  const [viewMode, setViewMode] = useState<"voting" | "leaderboard">("voting");
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Get or create session ID
    let storedSessionId = localStorage.getItem("tournament_session_id");
    if (!storedSessionId) {
      storedSessionId = uuidv4();
      localStorage.setItem("tournament_session_id", storedSessionId);
    }
    setSessionId(storedSessionId);
  }, []);

  useEffect(() => {
    if (id && sessionId) {
      fetchTournamentData();
      fetchNextPair();
    }
  }, [id, sessionId]);

  const fetchTournamentData = async () => {
    try {
      const data = await api.getTournament(tournamentId);
      setTournament(data);
    } catch (err) {
      setError("Failed to load tournament");
      console.error(err);
    }
  };

  const fetchNextPair = async () => {
    try {
      setLoading(true);
      setError(null);
      const pair = await api.getNextPair(tournamentId, sessionId);

      if (pair === null) {
        // No more pairs available for this session - show leaderboard
        setCurrentPair(null);

        await fetchLeaderboard();
      } else {
        // Got a pair - show voting interface
        setCurrentPair(pair);
        setViewMode("voting");
      }
    } catch (err) {
      setError("Failed to load next pair");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const data = await api.getLeaderboard(tournamentId);
      setLeaderboard(data);
    } catch (err) {
      setError("Failed to load leaderboard");
      console.error(err);
    }
  };

  const handleVote = async (winnerId: number) => {
    if (!currentPair) return;

    setVoting(true);
    try {
      await api.castVote(tournamentId, {
        prompt_a_id: currentPair.prompt_a.id,
        prompt_b_id: currentPair.prompt_b.id,
        winner_prompt_id: winnerId,
        session_id: sessionId,
      });

      // Fetch next pair
      await fetchNextPair();
    } catch (err) {
      setError("Failed to cast vote");
      console.error(err);
    } finally {
      setVoting(false);
    }
  };

  const switchToLeaderboard = async () => {
    setViewMode("leaderboard");
    await fetchLeaderboard();
  };

  if (loading && !tournament) {
    return <div className="loading">Loading tournament...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  if (!tournament) {
    return <div className="error">Tournament not found</div>;
  }

  if (tournament.status !== "ready") {
    return (
      <div className="tournament-pending">
        <h2>{tournament.question}</h2>
        <p>This tournament is still being prepared. Please check back later.</p>
        <div className="status-indicator">
          Status:{" "}
          <span className={`status-badge ${tournament.status}`}>
            {tournament.status}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="tournament-view">
      <div className="tournament-header">
        <h1>{tournament.question}</h1>
        <div className="view-controls">
          <button
            onClick={() => setViewMode("voting")}
            className={`btn ${
              viewMode === "voting" ? "btn-primary" : "btn-secondary"
            }`}
            disabled={!currentPair}
          >
            Vote
          </button>
          <button
            onClick={switchToLeaderboard}
            className={`btn ${
              viewMode === "leaderboard" ? "btn-primary" : "btn-secondary"
            }`}
          >
            Leaderboard
          </button>
          <ShareButton tournamentId={tournamentId} />
        </div>
      </div>

      {viewMode === "voting" && currentPair && (
        <VotingInterface
          currentPair={currentPair}
          voting={voting}
          onVote={handleVote}
        />
      )}

      {viewMode === "voting" && !currentPair && (
        <NoMorePairs onViewLeaderboard={switchToLeaderboard} />
      )}

      {viewMode === "leaderboard" && <Leaderboard leaderboard={leaderboard} />}
    </div>
  );
};

export default TournamentViewPage;
