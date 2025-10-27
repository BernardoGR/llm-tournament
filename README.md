# LLM Tournament Widget

A web application for comparing multiple LLM prompts through head-to-head voting to determine which prompt yields the best results for a given question.

## Overview

This application allows you to:
- Create tournaments with multiple prompts for the same question.
- Compare prompts through pairwise voting (1v1 matches).
- View real-time leaderboards showing which prompts perform best.
- Support multiple users voting on the same tournament.

![Tournament Widget Screenshot](docs/vote-screenshot.png)

## Tech Stack

**Backend:**
- Python 3.8+
- FastAPI
- SQLModel (SQLAlchemy + Pydantic)
- SQLite

**Frontend:**
- React 18
- TypeScript
- React Router
- Modern CSS with responsive design

## Getting Started

### Prerequisites
- Python 3.8 or higher.
- Node.js 16 or higher.
- npm or yarn.

### Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd llm-tournament
   ```

2. **Backend Setup**
   ```bash
   # Create and activate virtual environment
   cd backend
   python -m venv venv
   source venv/bin/activate  # (or venv\Scripts\activate on Windows)
   cd .. # return to root to run make commands
   
   # Install dependencies
   make be-install
   
   # Optional: Set up OpenAI API key for LLM generation mode
   cp .env.example .env
   # Edit .env and add your OpenAI API key
   
   # Start the backend
   make be-run
   ```
   The backend will start on `http://localhost:8000`

3. **Frontend Setup**
   ```bash
   # Install dependencies
   make fe-install
   
   # Start the frontend
   make fe-start
   ```
   The frontend will start on `http://localhost:3000`

4. **Access the Application**
   Once both backend (`:8000`) and frontend (`:3000`) are running, the app will be available at `http://localhost:3000`.

## Features

### Tournament Creation

- **Admin Interface**: Create new tournaments with a question and multiple prompts.
- **Generation Modes**: Choose how responses are generated:
  - **Mock**: Deterministic synthetic responses (no API needed).
  - **Manual**: User-provided LLM outputs.
  - **LLM API**: Calls OpenAI API (requires `OPENAI_API_KEY`).
- **Flexible Prompts**: Add 2+ prompts for comparison.
- **Fallback Handling**: Empty manual responses automatically fall back to mock mode.
- **Tournament Data Persistence**: All tournament data and votes are stored in a local SQLite database (`backend/tournament.db`).

### Voting System

- **Pairwise Comparison**: Prompts are compared two at a time to reduce bias and cognitive load.
- **Session Management**: Each browser session is uniquely identified, preventing duplicate votes on the same pair.
- **Progress Tracking**: Displays how many pairs remain to be voted on and overall completion progress.
- **Fair Distribution Algorithm**: Every unique prompt pair (A, B) is prioritized based on its total number of votes across all users.
Pairs with the fewest global votes are served first, ensuring balanced coverage and equal exposure for all prompts.

### Leaderboard

- **Real-time Results**: Live updates as votes are cast.
- **Win Rate Calculation**: Shows wins, losses, and win ratio.
- **Ranking System**: Prompts ranked by performance.
- **Visual Highlights**: Top 3 prompts highlighted with colors.

## Environment Variables

The backend uses environment variables for configuration. Copy `.env.example` to `.env` in the backend directory:

```bash
cd backend
cp .env.example .env
```

**Available Variables:**

- `OPENAI_API_KEY` - Required for LLM generation mode. Get yours at [platform.openai.com](https://platform.openai.com/api-keys)

**Note:** Mock and manual modes work without any API keys.

### Backend Endpoints

- `GET /tournaments` - List all tournaments.
- `POST /admin/tournaments` - Create new tournament.
- `GET /tournaments/{id}` - Get tournament details.
- `GET /tournaments/{id}/next-pair` - Get next voting pair.
- `POST /tournaments/{id}/vote` - Cast a vote.
- `GET /tournaments/{id}/leaderboard` - Get current standings.

### Frontend Routes

- `/` - Tournament list page showing all available tournaments.
- `/admin/tournaments/create` - Admin page to create new tournaments.
- `/tournaments/:id` - Tournament view page with voting interface and leaderboard toggle.

## Architecture

### Data Model
- **Tournament**: Question, model settings, status.
- **Prompt**: Text prompts to compare.
- **Vote**: Individual pairwise votes with session tracking.

### Voting Algorithm
The system uses a round-robin approach where:
1. All possible prompt pairs are generated.
2. Pairs with the fewest votes are prioritized.
3. Users can't vote on the same pair twice.
4. Results are calculated in real-time.

### Session Management
- Uses UUID stored in localStorage for session tracking.
- Prevents duplicate voting without requiring user accounts (because of time constraints).
- Sessions persist across browser refreshes.

## Design Decisions

1. **Pairwise Voting**: Reduces cognitive load and bias compared to ranking all prompts directly in one go.
2. **Round-Robin**: Ensures fair comparison - every prompt competes against every other.
3. **Session-Based**: Simple user tracking without authentication overhead.
4. **Manual and Mock Responses**: Faster development and testing without API costs.
5. **Responsive Design**: Works well on desktop and mobile devices

## Future Enhancements

- **LLM Customization**: Allow the user to pick different models and parameters during tournament creation.
- **User Authentication**: Persistent user accounts and voting history
- **Export Features**: Download results as CSV/PDF
- **Tournament Templates**: Predefined questions and prompt sets
- **Multi-Question Tournaments**: Compare prompts across multiple scenarios
- **Match Limit Configuration**: As the number of prompts increases, the total matches grow exponentially (N*(N-1)/2). We could add a configurable limit to cap the maximum number of votes per pair or total matches per tournament.

## Troubleshooting

### Common Issues

1. **CORS Errors**
   - Ensure backend CORS is configured for `http://localhost:3000`
   - Check that both servers are running

1. **Database Issues**
   - Delete `backend/tournament.db` to reset the database
   - Check file permissions in the backend directory

1. **Port Conflicts**
   - Backend: Change port in `app.py` and update frontend API calls
   - Frontend: Use `npm start -- --port 3001` for different port

### Development Tips

- Use browser dev tools to monitor API calls
- Check backend logs for detailed error information
- SQLite database can be inspected with tools like DB Browser for SQLite

## License

**Developed by Bernardo Gómez Romero**  
For the Hippocratic AI Full-Stack Engineer Challenge