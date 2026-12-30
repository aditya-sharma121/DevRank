# DevRank — QA & Debugging Audit Report

**Audit Date:** 2026-12-30  
**Repository:** `https://github.com/aditya-sharma121/DevRank` (branch: `main`)  
**Audited Baseline Commit:** `7716eef`

---

## 1. Completed Checks (Actually Executed)

| # | Check | Result | Notes |
|---|-------|--------|-------|
| 1 | Frontend dependencies & production build (`vite build`) | **PASS** | 2,082 modules transformed cleanly (`dist/` generated). Note: bundle chunk warning (>500 kB due to Monaco/Recharts). |
| 2 | Backend unit tests (`npm test` / `node --test`) | **PASS** | 3/3 tests passed (`normalizeOutput`, `mapJudge0Status`, 30-problem catalog schema validation). |
| 3 | Live Express API smoke suite (19 endpoint checks) | **PASS** | All 19 checks passed against `src/server.js` running locally on port `5055`. |
| 4 | Hidden test case exposure check (`GET /api/problems/signal-pair-sum`) | **PASS** | Returned `visible=2`, `total=5`, `rawTestCasesExposed=false`. Hidden test cases are never returned in API responses. |
| 5 | Protected route & RBAC enforcement check | **PASS** | `POST /api/execute/submit`, `GET /api/submissions`, `GET /api/users/me/dashboard`, `GET /api/admin/stats`, `GET /api/admin/problems` all blocked unauthenticated requests (`HTTP 503` when Supabase is unconfigured). |
| 6 | Input validation (`POST /api/execute/run`) | **PASS** | Empty `sourceCode` and unsupported language (`ruby`) both returned `HTTP 400` with Zod validation errors. |
| 7 | Unknown route handling | **PASS** | `GET /api/problems/non-existent-slug-xyz` and `GET /api/does-not-exist` returned `HTTP 404`. |
| 8 | Database schema & RLS security audit | **AUDITED & FIXED** | Audited all 16 tables and RLS policies in `database/001`–`005`. Found and patched 4 privilege-escalation RLS gaps. |
| 9 | Stored XSS & URL sanitization audit | **AUDITED & FIXED** | Found and patched `javascript:` URI risk on profile URLs (`github_url`, `linkedin_url`, `website_url`). |
| 10 | Frontend error handling & state sync audit | **AUDITED & FIXED** | Reviewed all 16 pages for silent error swallowing, missing `try/catch`, and stale async state. |
| 11 | Secrets & `.gitignore` check | **PASS** | Verified no `.env`, `node_modules`, or `dist` artifacts are tracked in Git. |

---

## 2. Failed Checks (Honest External Results)

| # | Check | Result | Exact Observed Outcome |
|---|-------|--------|------------------------|
| 1 | Live Judge0 CE execution (`https://ce.judge0.com`) for **Python** | **FAIL (Upstream 502)** | `ERROR status=503 code=EXECUTION_SERVICE_ERROR msg=Judge0 execution service returned HTTP 502.` |
| 2 | Live Judge0 CE execution (`https://ce.judge0.com`) for **C++** | **FAIL (Upstream 502)** | `ERROR status=503 code=EXECUTION_SERVICE_ERROR msg=Judge0 execution service returned HTTP 502.` |
| 3 | Live Judge0 CE execution (`https://ce.judge0.com`) for **Java** | **FAIL (Upstream 502)** | `ERROR status=503 code=EXECUTION_SERVICE_ERROR msg=Judge0 execution service returned HTTP 502.` |
| 4 | Live Judge0 CE execution (`https://ce.judge0.com`) for **C** | **FAIL (Upstream 502)** | `ERROR status=503 code=EXECUTION_SERVICE_ERROR msg=Judge0 execution service returned HTTP 502.` |
| 5 | Live Judge0 Wrong Answer / Compilation Error tests | **FAIL (Upstream 502)** | Both returned `HTTP 502` from the public `ce.judge0.com` host. |

> **Important:** DevRank **did not fake `Accepted`** when Judge0 returned `HTTP 502`. It honestly surfaced a `503 EXECUTION_SERVICE_ERROR`.

---

## 3. Bugs Discovered & Fixed

### Security & Database (RLS) Bugs
1. **RLS Privilege Escalation on `public.profiles` (`database/002_rls_policies.sql`)**
   - **Bug:** The `UPDATE` policy only locked `role`. An authenticated user calling Supabase directly could inflate `total_points`, `xp`, `level`, `rating`, `current_streak`, `longest_streak`, `solved_count`, `easy_solved`, `medium_solved`, `hard_solved`, or `last_solved_date`.
   - **Fix:** Locked all gamification and scoring columns in the `WITH CHECK` clause so only the backend service-role key (or an admin) can modify them.
2. **Unauthorized Direct Submission Inserts (`database/002_rls_policies.sql`)**
   - **Bug:** `"Users can insert own submissions via backend service"` allowed authenticated clients to `INSERT` arbitrary rows (including fake `Accepted` verdicts) directly into `public.submissions`.
   - **Fix:** Removed the client `INSERT` policy. Submissions are written exclusively by the backend service-role client after Judge0 evaluation.
3. **Fabricated Contest Scores on Registration (`database/002_rls_policies.sql`)**
   - **Bug:** `contest_participants` `INSERT` policy allowed inserting non-zero `score`, `penalty_seconds`, or `solved_count`.
   - **Fix:** Added `WITH CHECK (auth.uid() = user_id AND score = 0 AND penalty_seconds = 0 AND solved_count = 0)`.
4. **Discussion Moderation/Counter Tampering (`database/002_rls_policies.sql`)**
   - **Bug:** Authors updating their own discussions could alter `is_pinned`, `is_locked`, `upvotes_count`, or `comments_count`.
   - **Fix:** Locked those columns for non-admin authors in the `UPDATE` `WITH CHECK` policy.
5. **Stored XSS via Profile URLs (`backend/src/routes/users.js` & `frontend/src/pages/ProfilePage.jsx`)**
   - **Bug:** `github_url`, `linkedin_url`, and `website_url` accepted any string up to 200 chars, allowing `javascript:` URIs.
   - **Fix:** Added strict `http://` / `https://` (or empty string) validation in Zod on the backend and `safeUrl()` guard + `noopener noreferrer` on the frontend.

### Judge0 Integration Bug
6. **Raw HTML Leaked in Judge0 Upstream Errors (`backend/src/services/judge0Service.js`)**
   - **Bug:** When `ce.judge0.com` returned a Cloudflare `HTTP 502` HTML page, the API leaked raw `<!DOCTYPE html>...` markup into the error message.
   - **Fix:** Detected HTML responses via `Content-Type` / doctype and replaced raw markup with a clean message: `"Upstream execution service is temporarily unavailable."`

### Frontend Bugs Fixed
7. **`SettingsPage.jsx`**: Form state did not refresh when `profile` loaded asynchronously after mount. Added `useEffect` synced to `profile`.
8. **`ProblemWorkspacePage.jsx`**: Empty/whitespace code triggered unnecessary backend requests for both `Run` and `Submit`. Added immediate client-side validation messages.
9. **`AdminPage.jsx`**: `handleDeleteProblem`, `handleCreateContest`, and `toggleRole` lacked `try/catch` error handling and success feedback banners. Added both.
10. **`ContestsPage.jsx`**: Missing `.catch()` handler and error UI banner. Added both.
11. **`DiscussPage.jsx`**: Missing `.catch()` handler on post loading, silent no-op when unauthenticated users clicked upvote, and stale `comments_count` in the background post list after replying. Fixed all three.
12. **`SubmissionsPage.jsx`**: Silently swallowed API errors on list load and code modal fetch. Added visible error banners.
13. **`LeaderboardPage.jsx`**: Silently swallowed API errors. Added visible error banner.

---

## 4. Features Requiring External Configuration

### Requires Supabase Configuration (`backend/.env` & `frontend/.env`)
- User Registration, Login, Forgot Password, Session persistence
- Persistent problem progress, favourites, submission history
- Real dashboard stats, streak calculation, XP/levels, and badge unlocking
- Live global leaderboard (`daily`, `weekly`, `monthly`, `all`)
- Contest creation, registration, live submissions, and standings
- Discussion forum posting, replies, and upvoting
- Admin panel problem/contest/user management

### Requires Healthy Judge0 Service (`JUDGE0_API_URL` / optional RapidAPI keys)
- Live execution via **Run** button (custom stdin)
- Live evaluation via **Submit** button (visible + hidden test cases)
- Public `https://ce.judge0.com` returned `HTTP 502` during this audit; a self-hosted Judge0 CE Docker instance or RapidAPI Judge0 endpoint is recommended for reliable production judging.

---

## 5. Features Still Incomplete / Not Tested Live
- **End-to-end authenticated browser flows** (Login → Solve → Submit → Dashboard → Contest → Admin) could not be executed because no Supabase credentials were configured in this environment.
- **SQL migration execution test** against a live PostgreSQL instance was not run (files audited statically).
- **Admin UI for Test Case management**: Backend endpoints exist (`/api/admin/problems/:id/test-cases`), but the Admin panel UI currently exposes Stats, Problems CRUD, Contest creation, and User Role management (test-case editor UI pending).
- **Code splitting**: `vite build` warns about bundle size (>500 kB) due to bundling Monaco/Recharts in a single chunk.

---

## 6. Exact Commands & Verification Results

```powershell
# Backend unit tests
cd backend; npm test
# Result: tests 3, pass 3, fail 0

# Frontend production build
cd frontend; npm run build
# Result: 2082 modules transformed, built cleanly (exit code 0)

# Live Express API smoke audit (19 checks)
node qa_api.mjs
# Result: 19/19 PASS (including hidden test isolation & protected route checks)

# Live Judge0 multi-language probe
node qa_judge0.mjs
# Result: FAIL — ce.judge0.com returned HTTP 502 Bad Gateway for python, cpp, java, c
```
