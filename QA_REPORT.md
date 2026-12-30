# DevRank — QA & Debugging Audit Report

**Updated:** 2026-12-30  
**Repository:** `https://github.com/aditya-sharma121/DevRank` (branch: `main`)  
**Previous Commit:** `ee5c862`

---

## 1. Passed Checks (Actually Executed & Verified)

| # | Check | Result | Exact Evidence |
|---|-------|--------|----------------|
| 1 | Backend unit tests (`cd backend; npm test`) | **PASS** | `tests 4, pass 4, fail 0` (`normalizeOutput`, `mapJudge0Status`, `LANGUAGE_MAP`, 30-problem catalog). |
| 2 | Frontend production build with code splitting (`cd frontend; npm run build`) | **PASS** | `2083 modules transformed`, **0 warnings**, built in `10.93s`. Main entry chunk reduced from **944.77 kB** to **26.74 kB** (`gzip: 8.32 kB`). |
| 3 | Live Express API smoke suite (`qa_api.mjs`) | **PASS** | **19/19 PASS** on local port `5055`. |
| 4 | Hidden test case isolation (`GET /api/problems/signal-pair-sum`) | **PASS** | `visible=2`, `total=5`, `rawTestCasesExposed=false`. |
| 5 | Protected & admin endpoint blocking | **PASS** | `POST /api/execute/submit`, `GET /api/submissions`, `GET /api/users/me/dashboard`, `GET /api/admin/stats`, `GET /api/admin/problems` all blocked (`HTTP 503` without Supabase). |
| 6 | Input validation (`POST /api/execute/run`) | **PASS** | Empty code & unsupported language (`ruby`) returned `HTTP 400`. |
| 7 | Judge0 metadata endpoints (`GET /about`, `GET /languages`) | **PASS** | Both returned `HTTP 200 OK` on `https://ce.judge0.com`. Confirmed language IDs `71` (Python 3.8.1), `54` (C++ GCC 9.2.0), `62` (Java OpenJDK 13.0.1), `50` (C GCC 9.2.0). |
| 8 | Secrets & `.gitignore` check | **PASS** | No `.env`, `node_modules`, or `dist` tracked in Git. |

### Frontend Bundle Split Breakdown (After Optimization)
- `index.js` (app entry): **26.74 kB** (gzip: 8.32 kB) — *previously 944.77 kB*
- `LeaderboardPage.js`: 4.13 kB | `SettingsPage.js`: 4.20 kB | `ProfilePage.js`: 5.13 kB
- `SubmissionsPage.js`: 5.55 kB | `DashboardPage.js`: 5.98 kB | `ProblemsPage.js`: 6.45 kB
- `ContestsPage.js`: 7.17 kB | `AuthPages.js`: 7.47 kB | `DiscussPage.js`: 7.67 kB
- `ProblemWorkspacePage.js`: 12.83 kB | `AdminPage.js`: 14.84 kB
- Vendor chunks: `monaco-vendor` (14.91 kB), `icons-vendor` (21.08 kB), `react-vendor` (165.61 kB), `supabase-vendor` (232.82 kB), `charts-vendor` (416.62 kB)

---

## 2. Failed Checks (Honest External Results)

| # | Check | Result | Exact Observed Outcome |
|---|-------|--------|------------------------|
| 1 | `POST https://ce.judge0.com/submissions?base64_encoded=true&wait=true` (Python, C++, Java, C) | **FAIL (Upstream 502)** | `HTTP 502 Bad Gateway` (`X-Judge0-Region: ZAG`, `Retry-After: 60`). DevRank surfaced `503 EXECUTION_SERVICE_ERROR` honestly without faking `Accepted`. |
| 2 | `POST https://ce.judge0.com/submissions?base64_encoded=true&wait=false` (async mode) | **FAIL (Upstream 502)** | Also returned `HTTP 502 Bad Gateway` (`Retry-After: 60`) from Cloudflare/Judge0 worker pool. |
| 3 | Live Wrong Answer & Compilation Error execution tests | **FAIL (Upstream 502)** | Blocked by the same upstream `ce.judge0.com` `HTTP 502`. |

### Judge0 HTTP 502 Root-Cause Investigation
- `GET https://ce.judge0.com/about` → `HTTP 200 OK` (`X-Judge0-Region: FSN`)
- `GET https://ce.judge0.com/languages` → `HTTP 200 OK` (all 4 configured language IDs exist)
- `POST https://ce.judge0.com/submissions` (both `wait=true` and `wait=false`) → `HTTP 502 Bad Gateway` (`X-Judge0-Region: ZAG`, `Retry-After: 60`, `text/html`).
- **Conclusion:** The HTTP 502 is an **upstream execution worker outage/restriction on the public `ce.judge0.com` host**, not a bug in DevRank's payload or language IDs. For reliable live judging, point `JUDGE0_API_URL` in `backend/.env` to a **self-hosted Judge0 CE Docker instance** or a **RapidAPI Judge0** endpoint (`JUDGE0_API_KEY` + `JUDGE0_API_HOST`).

---

## 3. Untested Checks (Require External Credentials)

The following checks could **not** be executed live in this environment because no Supabase project credentials or healthy Judge0 execution worker are configured:
- Live Supabase Auth flows (Register, Email verification, Login, Forgot Password, Session refresh)
- Live execution of `database/001`–`005` SQL migrations and RLS policy runtime tests against PostgreSQL
- Live `POST /api/execute/submit` saving submissions, updating acceptance rates, streaks, XP, levels, badges, and contest standings
- Live authenticated browser UI testing for Dashboard, Submissions, Profile, Settings, Contests, Discussions, and Admin Panel (including the newly completed Test Cases CRUD tab)

---

## 4. Fixes Completed Across Both Passes

### Latest Pass (Priority Tasks)
1. **Judge0 Diagnostics (`backend/src/services/judge0Service.js`)**: Preserved honest `503` errors, sanitized upstream HTML error pages, surfaced `Retry-After` guidance, and recommended self-hosted/RapidAPI Judge0 configuration.
2. **Admin Test Case Management API & UI (`backend/src/routes/admin.js`, `frontend/src/pages/AdminPage.jsx`)**:
   - Added `PATCH /api/admin/test-cases/:id` (protected by `requireAdmin`).
   - Added full **Test Cases** tab in Admin Dashboard: select any problem, view visible/hidden counts, inspect stdin/expected stdout, **create**, **edit**, and **delete** visible or hidden test cases, plus direct `Tests` shortcut button on each problem row.
3. **Frontend Code Splitting (`frontend/src/App.jsx`, `frontend/vite.config.js`)**:
   - Converted 15 page routes to `React.lazy()` + `<Suspense>`.
   - Configured Rollup `manualChunks` (`react-vendor`, `supabase-vendor`, `charts-vendor`, `monaco-vendor`, `icons-vendor`).
   - Eliminated the Vite >500 kB chunk warning completely.
4. **Expanded Backend Tests (`backend/test/judge0.test.js`)**: Added `LANGUAGE_MAP` ID assertions (4/4 passing).

### Previous Security & Stability Pass (`ee5c862`)
- Hardened RLS policies in `database/002_rls_policies.sql` (locked gamification/score fields, removed direct client submission inserts, locked contest registration scores and discussion moderation counters).
- Patched stored XSS risk on profile URLs (`backend/src/routes/users.js`, `frontend/src/pages/ProfilePage.jsx`).
- Fixed async state sync, client-side empty code validation, and error/notice banners across `SettingsPage`, `ProblemWorkspacePage`, `AdminPage`, `ContestsPage`, `DiscussPage`, `SubmissionsPage`, and `LeaderboardPage`.
