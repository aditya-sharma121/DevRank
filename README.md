# DevRank — Advanced Competitive Coding Platform

> **Practice. Compete. Improve.**

DevRank is a full-stack competitive programming platform built with **React + Vite + Tailwind CSS + Monaco Editor**, **Node.js + Express**, **Supabase PostgreSQL & Auth**, and **Judge0 isolated code execution**.

## Key Features

- **Authentication & Profiles** — Real Supabase Auth (Register, Login, Forgot Password, JWT verification, RLS).
- **30 Original Coding Problems** — 12 Easy, 12 Medium, 6 Hard with descriptions, constraints, examples, starter code (`Python`, `C++`, `Java`, `C`), and visible + hidden test cases. Zero fake acceptance statistics.
- **Monaco Code Editor Workspace** — Syntax highlighting, auto-indent, dark/light editor theme, custom stdin, reset code, **Run** & **Submit**.
- **Isolated Code Execution** — Executes user code via **Judge0 API** (never on the main Express server) with time/memory limits and honest verdicts (`Accepted`, `Wrong Answer`, `Compilation Error`, `Runtime Error`, `Time Limit Exceeded`, `Memory Limit Exceeded`). If Judge0 is unavailable, DevRank displays an honest error instead of faking success.
- **Dynamic Dashboard & Gamification** — Real solved counts, acceptance rate, streaks, XP, levels, achievement badges, and Recharts visualizations.
- **Global Leaderboard** — Daily, Weekly, Monthly, and All-Time rankings from real accepted submissions.
- **Coding Contests** — Upcoming/Ongoing/Past states derived strictly from configured timestamps, registration, live countdowns, problem lists, and standings.
- **Discussion Forum** — General and problem-specific posts, threaded replies, sorting, and upvoting.
- **Admin Dashboard** — Server-side RBAC (`role = 'admin'`) for managing problems, contests, users, and platform stats.

## Project Structure

```text
DevRank/
├── frontend/            # React + Vite + Tailwind CSS + Monaco Editor
├── backend/             # Node.js + Express REST API + Judge0 service
├── database/            # Supabase SQL migrations & 30-problem seed SQL
├── documentation/       # API, Setup, and Deployment guides
├── .env.example         # Environment variable templates
├── render.yaml          # Free-tier backend deployment blueprint
└── README.md
```

## Quick Start

1. **Copy environment files** using [`.env.example`](.env.example):
   - Create `frontend/.env`
   - Create `backend/.env`
2. **Initialize Supabase Database** (run in SQL Editor in order):
   - `database/001_initial_schema.sql`
   - `database/002_rls_policies.sql`
   - `database/003_functions_triggers.sql`
   - `database/004_seed_badges.sql`
   - `database/005_seed_problems.sql`
3. **Run Backend**:
   ```bash
   cd backend
   npm install
   npm run dev
   ```
4. **Run Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

See [documentation/SETUP.md](documentation/SETUP.md), [documentation/API.md](documentation/API.md), and [documentation/DEPLOYMENT.md](documentation/DEPLOYMENT.md) for complete instructions.

## Security Notes

- Never commit `.env` files, API keys, or `SUPABASE_SERVICE_ROLE_KEY`.
- Hidden test cases are blocked by Row Level Security and only fetched server-side inside `POST /api/execute/submit`.
- Admin routes verify JWT + `profiles.role === 'admin'` on the backend; frontend checks are UI-only.
- Rate limiting is enabled globally (`/api`) and strictly on code execution endpoints.
