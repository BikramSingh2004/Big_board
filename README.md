# 🏈 NFL Mock Draft Simulator — 2026

An AI-powered NFL Mock Draft Simulator built with **Next.js App Router**, **React**, **Tailwind CSS**, and **Google Gemini** LLM.

Draft for your chosen team across 4 rounds while AI controls the other 6 teams. Features a 3-column UI with draft board, Big Board, and team panel.

---

## Features

- **7 NFL teams** with authentic needs (Raiders, Jets, Cardinals, Titans, Giants, Browns, Commanders)
- **30 top prospects** from the EssentiallySports Big Board
- **4 rounds × 7 teams = 28 picks** (2 players remain undrafted)
- **AI-powered picks** via Google Gemini with deterministic fallback
- **Real-time draft board** with pick history
- **Toast notifications** on every selection
- **End-of-draft summary** with final rosters and undrafted players
- **Server-only LLM calls** — no API keys exposed to the frontend

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | JavaScript (no TypeScript) |
| Styling | Tailwind CSS |
| LLM | Google Gemini 2.0 Flash |
| Backend | Next.js API Routes |

---

## Project Structure

```
app/
  page.jsx              # Team selection screen
  draft/page.jsx        # Main draft UI (3-column layout)
  layout.js             # Root layout
  api/ai-pick/route.js  # POST /api/ai-pick (server-only)
components/
  CurrentPick.jsx       # "On the clock" header
  DraftBoard.jsx        # Draft history (left column)
  PlayerList.jsx        # Big Board (middle column)
  TeamPanel.jsx         # Team needs + roster (right column)
lib/
  ai.js                 # Gemini wrapper + retry/backoff
  draftEngine.js        # Deterministic fallback scoring
data/
  players.js            # Top 30 prospects
  teams.js              # 7 teams with needs
```

---

## Setup

### Prerequisites
- Node.js 18+
- npm

### Installation

```bash
# Clone the repo
git clone <repo-url>
cd Big_board

# Install dependencies
npm install

# Set up environment variables
cp env.example .env.local
# Edit .env.local and replace with your Gemini API key
```

### Environment Variables

Create a `.env.local` file:

```
GEMINI_API_KEY=your-actual-gemini-api-key-here
```

> Get a free Gemini API key at https://aistudio.google.com/apikey

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## How It Works

### Architecture

1. **State Management**: `useReducer` in `draft/page.jsx` manages all draft state (picks, available players, current pick index, toasts)
2. **AI Orchestration**: When it's an AI team's turn, the frontend calls `POST /api/ai-pick` with team needs and top 10 available players
3. **LLM Integration**: The server calls Gemini with a concise prompt (team + needs + top players), requesting strict JSON
4. **Fallback**: If Gemini fails/times out/returns invalid data, deterministic scoring picks the best player: `score = (100 - rank) + needBonus(+20 if position matches team need)`
5. **Token Efficiency**: Only top 10 players sent per call, minimal prompt, ~100 token responses

### AI Pick Flow

```
Frontend → POST /api/ai-pick → Gemini API (retry ×2) → JSON response
                              ↘ Fallback scoring (if LLM fails) ↗
```

### Draft Rules
- Same pick order every round (1–7)
- AI simulates 1–2 second "thinking" delay
- User can only click players when it's their turn
- End state: 28 drafted, 2 undrafted

---

## Loom Walkthrough

> [[Placeholder: Add Loom link here]](https://www.loom.com/share/dbbd2466828e4576aea28ac5d5ef2a76)

---

## License

MIT
