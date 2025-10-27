import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, CreateTournamentRequest, GenerationMode } from "../api";

const CreateTournamentPage: React.FC = () => {
  const [question, setQuestion] = useState("");
  const [prompts, setPrompts] = useState<string[]>(["", ""]);
  const [generationMode, setGenerationMode] = useState<GenerationMode>("mock");
  const [manualResponses, setManualResponses] = useState<(string | null)[]>([
    null,
    null,
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();

  const addPromptField = () => {
    setPrompts([...prompts, ""]);
    setManualResponses([...manualResponses, null]);
  };

  const removePromptField = (index: number) => {
    if (prompts.length > 2) {
      setPrompts(prompts.filter((_, i) => i !== index));
      setManualResponses(manualResponses.filter((_, i) => i !== index));
    }
  };

  const updatePrompt = (index: number, value: string) => {
    const newPrompts = [...prompts];
    newPrompts[index] = value;
    setPrompts(newPrompts);
  };

  const updateManualResponse = (index: number, value: string) => {
    const newResponses = [...manualResponses];
    newResponses[index] = value || null;
    setManualResponses(newResponses);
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
        generation_mode: generationMode,
      };

      // Add manual responses if in manual mode
      if (generationMode === "manual") {
        tournamentData.manual_responses = manualResponses
          .slice(0, validPrompts.length)
          .map((response) => (response ? response.trim() || null : null));
      }

      const newTournament = await api.createTournament(tournamentData);

      // Navigate directly to the tournament
      if (newTournament.status === "ready") {
        navigate(`/tournaments/${newTournament.id}`);
      } else if (newTournament.status === "failed") {
        throw new Error("Tournament generation failed");
      }
    } catch (err: any) {
      setError(
        err?.response?.data?.error ||
          err?.message ||
          "Failed to create tournament"
      );
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const validPromptCount = prompts.filter((p) => p.trim().length > 0).length;
  const canSubmit = validPromptCount >= 2 && !loading;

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
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="generation-mode">Generation Mode *</label>
          <select
            id="generation-mode"
            value={generationMode}
            onChange={(e) =>
              setGenerationMode(e.target.value as GenerationMode)
            }
            disabled={loading}
          >
            <option value="mock">Mock (for testing)</option>
            <option value="manual">Add manually</option>
            <option value="llm">Generate with LLM API</option>
          </select>

          {generationMode === "llm" && (
            <div className="mode-info">
              <small>✨ Will call OpenAI API to generate responses</small>
            </div>
          )}
          {generationMode === "mock" && (
            <div className="mode-info">
              <small>🎭 Example responses will be generated for testing</small>
            </div>
          )}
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
                disabled={loading}
              />
              {generationMode === "manual" && (
                <textarea
                  value={manualResponses[index] || ""}
                  onChange={(e) => updateManualResponse(index, e.target.value)}
                  placeholder={`Paste model output for Prompt ${
                    index + 1
                  } (optional, will fallback to mock if empty)`}
                  rows={4}
                  className="manual-response-input"
                  disabled={loading}
                />
              )}
              {prompts.length > 2 && (
                <button
                  type="button"
                  onClick={() => removePromptField(index)}
                  className="btn btn-secondary btn-small"
                  disabled={loading}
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
            disabled={loading}
          >
            Add Another Prompt
          </button>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="btn btn-secondary"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!canSubmit}
            className="btn btn-primary"
          >
            {loading ? "Creating..." : "Create Tournament"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateTournamentPage;
