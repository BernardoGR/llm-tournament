# LLM Tournament Widget - Frontend

React TypeScript frontend for the LLM Tournament Widget application. Compare different LLM prompts through pairwise voting and view real-time leaderboards.

## Features

- 🎯 **Create Tournaments** - Set up prompt comparison tournaments
- 🗳️ **Pairwise Voting** - Compare prompts side-by-side
- 📊 **Live Leaderboard** - Real-time win/loss statistics
- 📱 **Responsive Design** - Works on desktop and mobile
- 🎨 **Modern UI** - Clean, professional interface

## Prerequisites

- Node.js 16+ and npm
- Backend API running on `http://localhost:8000`

## Getting Started

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm start
```

Opens [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
```

Builds the app for production to the `build/` folder.

### Run Tests

```bash
npm test
```

Launches the test runner in interactive watch mode.

## Project Structure

```
src/
├── components/
│   ├── CreateTournament.tsx   # Tournament creation form
│   ├── TournamentList.tsx     # List of all tournaments
│   └── TournamentView.tsx     # Voting interface & leaderboard
├── api.ts                      # API client and types
├── App.tsx                     # Main app component with routing
├── App.css                     # Global styles
└── index.tsx                   # App entry point
```

## API Configuration

The frontend connects to the backend API at `http://localhost:8000` by default. To change this, edit the `API_BASE_URL` in `src/api.ts`.

## Available Routes

- `/` - Tournament list
- `/admin/tournaments/create` - Create new tournament
- `/tournaments/:id` - Vote and view leaderboard

## Technologies

- **React 19** - UI library
- **TypeScript** - Type safety
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **UUID** - Session ID generation

## Learn More

- [React Documentation](https://reactjs.org/)
- [TypeScript Documentation](https://www.typescriptlang.org/)
- [React Router Documentation](https://reactrouter.com/)
