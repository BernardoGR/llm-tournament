# LLM Tournament Widget

A web application for comparing multiple LLM prompts through head-to-head voting to determine which prompt yields the best results for a given question.

## Overview

This application allows you to:
- Create tournaments with multiple prompts for the same question
- Compare prompts through pairwise voting (1v1 battles)
- View real-time leaderboards showing which prompts perform best
- Support multiple users voting on the same tournament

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

## Quick Start

### Prerequisites
- Python 3.8 or higher
- Node.js 16 or higher
- npm or yarn

### Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd llm-tournament
   ```

2. **Backend Setup**
   ```bash
   cd backend
   
   # Install dependencies
   pip install -r requirements.txt
   
   # Optional: Set up OpenAI API key for LLM generation mode
   cp .env.example .env
   # Edit .env and add your OpenAI API key
   
   # Start the backend
   python app.py
   ```
   The backend will start on `http://localhost:8000`

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm start
   ```
   The frontend will start on `http://localhost:3000`

4. **Access the Application**
   Open your browser and navigate to `http://localhost:3000`

## Features

### Tournament Creation

- **Admin Interface**: Create new tournaments with a question and multiple prompts
- **Generation Modes**: Choose how responses are generated:
  - **Mock**: Fast deterministic test responses (default)
  - **Manual**: Paste pre-generated responses from external LLMs
  - **LLM API**: Automatically generate responses using OpenAI (requires API key)
- **Flexible Prompts**: Add 2+ prompts for comparison
- **Fallback Handling**: Empty manual responses automatically fall back to mock mode

### Voting System

- **Pairwise Comparison**: Compare two prompts at a time to reduce bias
- **Session Management**: Prevents duplicate voting using browser sessions
- **Progress Tracking**: Shows remaining pairs and voting progress
- **Fair Distribution**: Ensures all prompt pairs get equal voting opportunities

### Leaderboard

- **Real-time Results**: Live updates as votes are cast
- **Win Rate Calculation**: Shows wins, losses, and win percentage
- **Ranking System**: Prompts ranked by performance
- **Visual Highlights**: Top 3 prompts highlighted with colors

## Environment Variables

The backend uses environment variables for configuration. Copy `.env.example` to `.env` in the backend directory:

```bash
cd backend
cp .env.example .env
```

**Available Variables:**

- `OPENAI_API_KEY` - Required for LLM generation mode. Get yours at [platform.openai.com](https://platform.openai.com/api-keys)

**Note:** Mock and manual modes work without any API keys.

## API Documentation

The FastAPI backend provides automatic API documentation:
- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`

### Key Endpoints

- `GET /tournaments` - List all tournaments
- `POST /admin/tournaments` - Create new tournament
- `GET /tournaments/{id}` - Get tournament details
- `GET /tournaments/{id}/next-pair` - Get next voting pair
- `POST /tournaments/{id}/vote` - Cast a vote
- `GET /tournaments/{id}/leaderboard` - Get current standings

## Architecture

### Data Model
- **Tournament**: Question, model settings, status
- **Prompt**: Text prompts to compare
- **PromptRun**: LLM responses and metadata
- **Vote**: Individual pairwise votes with session tracking

### Voting Algorithm
The system uses a round-robin approach where:
1. All possible prompt pairs are generated
2. Pairs with the fewest votes are prioritized
3. Users can't vote on the same pair twice
4. Results are calculated in real-time

### Session Management
- Uses UUID stored in localStorage for session tracking
- Prevents duplicate voting without requiring user accounts
- Sessions persist across browser refreshes

## Development

### Backend Development
```bash
cd backend
pip install -r requirements.txt
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

### Frontend Development
```bash
cd frontend
npm install
npm start
```

### Adding Real LLM Integration
To replace mock responses with real LLM calls:

1. Install OpenAI library: `pip install openai`
2. Add your API key to environment variables
3. Replace the mock response generation in `create_tournament()` with actual LLM calls

Example:
```python
import openai

# Replace mock LLM runs section with:
for p in prompts:
    response = openai.Completion.create(
        model=body.model_name,
        prompt=f"{body.question}\n\n{p.prompt_text}",
        temperature=body.temperature,
        max_tokens=body.max_tokens
    )
    run = PromptRun(
        prompt_id=p.id,
        llm_response=response.choices[0].text.strip(),
        # ... other fields
    )
```

## Design Decisions

1. **Pairwise Voting**: Reduces cognitive load and bias compared to ranking all prompts
2. **Round-Robin**: Ensures fair comparison - every prompt competes against every other
3. **Session-Based**: Simple user tracking without authentication overhead
4. **Mock Responses**: Faster development and testing without API costs
5. **Responsive Design**: Works well on desktop and mobile devices

## Future Enhancements

- **Real LLM Integration**: Connect to OpenAI, Anthropic, or other APIs
- **User Authentication**: Persistent user accounts and voting history
- **Advanced Analytics**: Confidence intervals, statistical significance
- **Export Features**: Download results as CSV/PDF
- **Tournament Templates**: Predefined questions and prompt sets
- **Multi-Question Tournaments**: Compare prompts across multiple scenarios

## Troubleshooting

### Common Issues

1. **CORS Errors**
   - Ensure backend CORS is configured for `http://localhost:3000`
   - Check that both servers are running

2. **Database Issues**
   - Delete `tournament.db` to reset the database
   - Check file permissions in the backend directory

3. **Port Conflicts**
   - Backend: Change port in `app.py` and update frontend API calls
   - Frontend: Use `npm start -- --port 3001` for different port

### Development Tips

- Use browser dev tools to monitor API calls
- Check backend logs for detailed error information
- SQLite database can be inspected with tools like DB Browser for SQLite

## License

This project is created as a take-home assignment and is intended for evaluation purposes.

## Contact

For questions about this implementation, please reach out to the developer.