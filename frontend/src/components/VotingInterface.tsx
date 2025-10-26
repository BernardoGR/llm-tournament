import React from "react";
import { Pair } from "../api";

interface VotingInterfaceProps {
  currentPair: Pair;
  voting: boolean;
  onVote: (winnerId: number) => void;
}

const VotingInterface: React.FC<VotingInterfaceProps> = ({
  currentPair,
  voting,
  onVote,
}) => {
  return (
    <div className="voting-interface">
      <h3>Which response is better?</h3>
      <div className="prompt-comparison">
        <div className="prompt-card">
          <div className="prompt-header">
            <h4>Option A</h4>
          </div>
          <div className="prompt-content">
            <div className="prompt-text">
              <strong>Prompt:</strong>
              <p>{currentPair.prompt_a.prompt_text}</p>
            </div>
            <div className="response-text">
              <strong>Response:</strong>
              <p>{currentPair.prompt_a.llm_response}</p>
            </div>
          </div>
          <button
            onClick={() => onVote(currentPair.prompt_a.id)}
            disabled={voting}
            className="btn btn-primary vote-btn"
          >
            {voting ? "Voting..." : "Choose A"}
          </button>
        </div>

        <div className="vs-divider">VS</div>

        <div className="prompt-card">
          <div className="prompt-header">
            <h4>Option B</h4>
          </div>
          <div className="prompt-content">
            <div className="prompt-text">
              <strong>Prompt:</strong>
              <p>{currentPair.prompt_b.prompt_text}</p>
            </div>
            <div className="response-text">
              <strong>Response:</strong>
              <p>{currentPair.prompt_b.llm_response}</p>
            </div>
          </div>
          <button
            onClick={() => onVote(currentPair.prompt_b.id)}
            disabled={voting}
            className="btn btn-primary vote-btn"
          >
            {voting ? "Voting..." : "Choose B"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default VotingInterface;
