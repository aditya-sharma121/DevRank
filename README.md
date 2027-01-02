# DevRank — Advanced Competitive Coding Platform

> **Practice. Compete. Improve.**

DevRank is a full-stack competitive programming platform built with **React + Vite + Tailwind CSS + Monaco Editor**, **Node.js + Express**, **MongoDB (Mongoose)** with **JWT + bcrypt Authentication**, and **Judge0 isolated code execution**.

## Key Features

- **Backend Authentication** — Register, Login, Logout, JWT verification, bcrypt password hashing, Forgot Password token generation, and server-side RBAC (`user` / `admin`). Users cannot assign themselves admin privileges.
- **30 Original Coding Problems** — 12 Easy, 12 Medium, 6 Hard with descriptions, constraints, examples, starter code (`Python`, `C++`, `Java`, `C`), and visible + hidden test cases. Zero fake acceptance statistics.
- **Monaco Code Editor Workspace** — Syntax highlighting, auto-indent, dark/light theme, custom stdin, reset code, **Run** & **Submit**.
- **Isolated Code Execution** — Executes user code via **Judge0 API** (never on the Express server) with time/memory limits and honest verdicts. Never fakes `Accepted` when Judge0 is unavailable.
- **Dynamic Dashboard & Gamification** — Real solved counts, acceptance rate, streaks, XP, levels, achievement badges, and Recharts visualizations.
- **Global Leaderboard** — Daily, Weekly, Monthly, and All-Time rankings from real accepted submissions.
- **Coding Contests** — Upcoming/Ongoing/Past states derived strictly from timestamps, registration, live countdowns, problem lists, and standings.
- **Discussion Forum** — General and problem-specific posts, threaded replies, sorting, and upvoting.
- **Admin Dashboard** — Server-side RBAC for managing problems, **visible/hidden test cases (create, view, edit, delete)**, contests, users, and platform stats.

## Project Structure

```text
DevRank/
├── frontend/            # React + Vite + Tailwind CSS + Monaco Editor
├── backend/             # Node.js + Express REST API + Mongoose models + Judge0 service
├── documentation/       # API, Setup, and Deployment guides
├── .env.example         # Environment variable templates
├── render.yaml          # Render free-tier backend blueprint
└── README.md
```

## Quick Start (Local)

1. **Copy environment files** using [`.env.example`](.env.example):
   - Create `backend/.env` with `MONGODB_URI`, `JWT_SECRET`, and `JUDGE0_API_URL`.
   - Create `frontend/.env` with `VITE_API_URL=http://localhost:5000/api`.
2. **Seed MongoDB** (30 problems, test cases, 12 badges, daily challenge):
   ```bash
   cd backend
   npm install
   npm run seed
   ```
3. **Run Backend**:
   ```bash
   cd backend
   npm run dev
   ```
4. **Run Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

See [documentation/SETUP.md](documentation/SETUP.md), [documentation/API.md](documentation/API.md), and [documentation/DEPLOYMENT.md](documentation/DEPLOYMENT.md).

## Deployment

- **Database**: MongoDB Atlas (Free M0 cluster) — provide `MONGODB_URI`.
- **Backend**: Render (use `render.yaml` blueprint, root directory `backend`).
- **Frontend**: Vercel (root directory `frontend`, set `VITE_API_URL` to your Render API URL).
