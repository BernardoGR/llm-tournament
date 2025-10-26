import React from "react";
import { LeaderboardRow } from "../api";

interface LeaderboardProps {
  leaderboard: LeaderboardRow[];
}

const Leaderboard: React.FC<LeaderboardProps> = ({ leaderboard }) => {
  return (
    <div className="leaderboard">
      <h3>Tournament Results</h3>
      {leaderboard.length === 0 ? (
        <p>No votes yet. Be the first to vote!</p>
      ) : (
        <div className="leaderboard-table">
          <div className="table-header">
            <div className="col-rank">Rank</div>
            <div className="col-prompt">Prompt</div>
            <div className="col-wins">Wins</div>
            <div className="col-losses">Losses</div>
            <div className="col-rate">Win Rate</div>
          </div>
          {leaderboard.map((row, index) => (
            <div key={row.prompt_id} className="table-row">
              <div className="col-rank">#{index + 1}</div>
              <div className="col-prompt">
                {row.prompt_text.length > 100
                  ? `${row.prompt_text.substring(0, 100)}...`
                  : row.prompt_text}
              </div>
              <div className="col-wins">{row.wins}</div>
              <div className="col-losses">{row.losses}</div>
              <div className="col-rate">{(row.win_rate * 100).toFixed(1)}%</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
