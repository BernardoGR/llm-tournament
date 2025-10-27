import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api, Tournament } from "../api";
import ShareButton from "../components/ShareButton";

const TournamentListPage: React.FC = () => {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTournaments = async () => {
      try {
        const data = await api.getTournaments();
        setTournaments(data);
      } catch (err) {
        setError("Failed to load tournaments");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTournaments();
  }, []);

  if (loading) return <div className="loading">Loading tournaments...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="tournament-list">
      <div className="page-header">
        <h1>LLM Prompt Tournaments</h1>
        <p>Compare different prompts to find the best one for your use case</p>
      </div>

      {tournaments.length === 0 ? (
        <div className="empty-state">
          <h3>No tournaments yet</h3>
          <p>Create your first tournament to get started!</p>
          <Link to="/admin/tournaments/create" className="btn btn-primary">
            Create Tournament
          </Link>
        </div>
      ) : (
        <div className="tournaments-grid">
          {tournaments.map((tournament) => (
            <div key={tournament.id} className="tournament-card">
              <div className="tournament-header">
                <h3>{tournament.question}</h3>
                <span className={`status-badge ${tournament.status}`}>
                  {tournament.status}
                </span>
              </div>
              <div className="tournament-actions">
                <Link
                  to={`/tournaments/${tournament.id}`}
                  className="btn btn-primary"
                >
                  {tournament.status === "ready"
                    ? "Start Voting"
                    : "View Details"}
                </Link>
                <ShareButton tournamentId={tournament.id} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TournamentListPage;
