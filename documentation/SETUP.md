# DevRank Local Setup Guide

## Prerequisites
- Node.js 18+ (tested on Node 24)
- npm 9+
- Free [Supabase](https://supabase.com) project
- Judge0 endpoint (free public CE `https://ce.judge0.com`, RapidAPI Judge0, or self-hosted Docker Judge0)

## Step 1: Database Setup (Supabase)
1. Create a new project on Supabase (Free Tier).
2. Open **SQL Editor** and run these files in exact order:
   1. `database/001_initial_schema.sql`
   2. `database/002_rls_policies.sql`
   3. `database/003_functions_triggers.sql`
   4. `database/004_seed_badges.sql`
   5. `database/005_seed_problems.sql`
3. To promote your account to Admin after signing up:
   ```sql
   UPDATE public.profiles SET role = 'admin' WHERE username = 'your_username';
   ```

## Step 2: Configure Environment Variables
- Copy backend variables from `.env.example` into `backend/.env`.
- Copy frontend variables from `.env.example` into `frontend/.env`.

## Step 3: Start Backend & Frontend
```bash
# Terminal 1
cd backend
npm install
npm test
npm run dev

# Terminal 2
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173` and proxies `/api` to `http://localhost:5000`.
