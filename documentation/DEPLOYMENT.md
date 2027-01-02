# DevRank Deployment Guide (MongoDB Atlas + Render + Vercel)

## 1. Database — MongoDB Atlas (Free M0 Tier)
1. Create a free M0 cluster in MongoDB Atlas.
2. Create a database user and allow network access (`0.0.0.0/0` for Render dynamic IPs or specific egress IPs).
3. Copy your `MONGODB_URI` connection string (include `/devrank` database name).
4. Run `npm run seed` locally once pointing to `MONGODB_URI` to populate the 30 problems, test cases, and 12 badges.

## 2. Backend — Render (Free Tier)
1. Import the GitHub repository into Render and select branch `mongodb-migration` (or `main` after merging).
2. Render automatically reads `render.yaml` (rootDir: `backend`, build: `npm install`, start: `npm start`).
3. Set environment variables in Render Dashboard:
   - `MONGODB_URI`
   - `JWT_SECRET` (generate a strong random 32+ char secret)
   - `FRONTEND_URL` (your Vercel URL, e.g. `https://devrank.vercel.app`)
   - `JUDGE0_API_URL` (and `JUDGE0_API_KEY` / `JUDGE0_API_HOST` if using RapidAPI Judge0)
4. Verify health at `https://<your-render-service>.onrender.com/api/health`.

## 3. Frontend — Vercel
1. Import the GitHub repository into Vercel and set **Root Directory** to `frontend`.
2. Add environment variable:
   - `VITE_API_URL` = `https://<your-render-service>.onrender.com/api`
3. Deploy — `frontend/vercel.json` handles SPA client-side routing automatically.
