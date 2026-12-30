# DevRank Deployment Guide (Free-Tier Friendly)

## 1. Frontend — Vercel
1. Push your repo to GitHub.
2. Import the repo in Vercel and set **Root Directory** to `frontend`.
3. Add environment variables:
   - `VITE_API_URL` = `https://<your-backend>.onrender.com/api`
   - `VITE_SUPABASE_URL` = `https://<project-ref>.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = `<anon-public-key>`
4. `frontend/vercel.json` is already configured for SPA client-side routing.

## 2. Backend — Render (Free Tier)
1. Create a new **Blueprint** or **Web Service** in Render using `render.yaml`.
2. Root Directory: `backend`, Build: `npm install`, Start: `npm start`.
3. Configure secrets in Render Dashboard (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `FRONTEND_URL`, `JUDGE0_API_URL`, optional `JUDGE0_API_KEY`/`JUDGE0_API_HOST`).
4. Verify health at `https://<your-backend>.onrender.com/api/health`.

## 3. Code Execution (Judge0)
- Never run submitted code directly on the Express server.
- Recommended options:
  - Self-hosted Judge0 CE via Docker on a separate sandbox host.
  - Judge0 CE API (`https://ce.judge0.com`) or RapidAPI free tier.
