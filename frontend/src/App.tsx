import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import "./App.css";
import TournamentListPage from "./pages/TournamentListPage";
import CreateTournamentPage from "./pages/CreateTournamentPage";
import TournamentViewPage from "./pages/TournamentViewPage";

function App() {
  const [sessionId, setSessionId] = useState<string>("");

  useEffect(() => {
    // Get or create session ID
    let storedSessionId = localStorage.getItem("tournament_session_id");
    if (!storedSessionId) {
      storedSessionId = uuidv4();
      localStorage.setItem("tournament_session_id", storedSessionId);
    }
    setSessionId(storedSessionId);
  }, []);

  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <div className="nav-container">
            <Link to="/" className="nav-title">
              LLM Tournament Widget
            </Link>
            <div className="nav-links">
              <Link to="/" className="nav-link">
                Tournaments
              </Link>
              <Link
                to="/admin/tournaments/create"
                className="nav-link admin-link"
              >
                Create Tournament
              </Link>
              {sessionId && (
                <div className="session-badge">
                  Session: {sessionId.slice(0, 8)}
                </div>
              )}
            </div>
          </div>
        </nav>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<TournamentListPage />} />
            <Route
              path="/admin/tournaments/create"
              element={<CreateTournamentPage />}
            />
            <Route path="/tournaments/:id" element={<TournamentViewPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
