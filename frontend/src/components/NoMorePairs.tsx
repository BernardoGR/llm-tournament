import React from "react";

interface NoMorePairsProps {
  onViewLeaderboard: () => void;
}

const NoMorePairs: React.FC<NoMorePairsProps> = ({ onViewLeaderboard }) => {
  return (
    <div className="no-more-pairs">
      <h3>Voting Complete!</h3>
      <p>
        You've voted on all available pairs. Check out the leaderboard to see
        the results.
      </p>
      <button onClick={onViewLeaderboard} className="btn btn-primary">
        View Leaderboard
      </button>
    </div>
  );
};

export default NoMorePairs;
