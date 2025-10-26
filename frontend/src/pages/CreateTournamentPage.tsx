import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, CreateTournamentRequest } from "../api";

const CreateTournamentPage: React.FC = () => {
  const [question, setQuestion] = useState("");
  const [prompts, setPrompts] = useState<string[]>(["", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();

  const addPromptField = () => {
    setPrompts([...prompts, ""]);
  };

  const removePromptField = (index: number) => {
    if (prompts.length > 2) {
      setPrompts(prompts.filter((_, i) => i !== index));
    }
  };

  const updatePrompt = (index: number, value: string) => {
    const newPrompts = [...prompts];
    newPrompts[index] = value;
    setPrompts(newPrompts);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Filter out empty prompts
      const validPrompts = prompts.filter((p) => p.trim().length > 0);

      if (validPrompts.length < 2) {
        throw new Error("At least 2 prompts are required");
      }

      const tournamentData: CreateTournamentRequest = {
        question: question.trim(),
        prompts: validPrompts,
      };

      const newTournament = await api.createTournament(tournamentData);
      navigate(`/tournaments/${newTournament.id}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create tournament"
      );
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-tournament">
      <div className="page-header">
        <h1>Create New Tournament</h1>
        <p>Set up a new prompt comparison tournament</p>
      </div>

      <form onSubmit={handleSubmit} className="tournament-form">
        {error && <div className="error-message">{error}</div>}

        <div className="form-group">
          <label htmlFor="question">Question/Scenario *</label>
          <textarea
            id="question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g., How can we explain diabetes to a 5-year-old?"
            required
            rows={3}
          />
        </div>

        <div className="form-group">
          <label>Prompts to Compare * (minimum 2)</label>
          {prompts.map((prompt, index) => (
            <div key={index} className="prompt-input-group">
              <textarea
                value={prompt}
                onChange={(e) => updatePrompt(index, e.target.value)}
                placeholder={`Prompt ${index + 1}...`}
                rows={3}
                required={index < 2}
              />
              {prompts.length > 2 && (
                <button
                  type="button"
                  onClick={() => removePromptField(index)}
                  className="btn btn-secondary btn-small"
                >
                  Remove
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={addPromptField}
            className="btn btn-secondary"
          >
            Add Another Prompt
          </button>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? "Creating Tournament..." : "Create Tournament"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateTournamentPage;
