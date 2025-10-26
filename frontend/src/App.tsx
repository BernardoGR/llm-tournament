import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import "./App.css";
import TournamentListPage from "./pages/TournamentListPage";
import CreateTournamentPage from "./pages/CreateTournamentPage";
import TournamentViewPage from "./pages/TournamentViewPage";

function App() {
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
