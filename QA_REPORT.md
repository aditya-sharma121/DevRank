# DevRank — Post-Migration QA & Audit Report (MongoDB)

**Audit Date:** 2027-01-02  
**Branch:** `post-migration-testing` (branched from `main` @ `dfa5efb`)  
**Database Stack:** MongoDB (Mongoose) + JWT (`jsonwebtoken`) + `bcryptjs`  
**Code Execution Stack:** Judge0 API (isolated external execution)

---

## 1. Passed Checks (Actually Executed & Verified)

| # | Check | Result | Exact Evidence |
|---|-------|--------|----------------|
| 1 | Supabase complete removal scan | **PASS** | Case-insensitive repo scan across code, configs, env examples, CI, and docs returned **ZERO Supabase references**. |
| 2 | Backend unit tests (`cd backend; npm test`) | **PASS** | **14/14 PASS** (bcrypt hashing/verify, `User.toJSON()` secret stripping, default `role: 'user'`, JWT roundtrip, `normalizeOutput`, `mapJudge0Status`, `LANGUAGE_MAP`, 30-problem catalog, `isValidObjectId`, Mongoose schema validation for `Problem`, `TestCase`, `Submission`, `Vote`, `UserProgress`, `Contest`, `Discussion`, `Comment`). |
| 3 | Frontend production build (`cd frontend; npm run build`) | **PASS** | `2039 modules transformed`, **0 warnings**, main entry chunk `26.08 kB` (`gzip: 8.00 kB`), `supabase-vendor` completely removed. |
| 4 | Live Express API smoke suite (`qa_mongo_api.mjs`) | **PASS** | **20/20 PASS** (`database: "mongodb"`, auth endpoints, logout, catalog, search, daily challenge, hidden test isolation, languages, validation, protected/admin routes, graceful unconfigured responses, 404). |
| 5 | Hidden test case isolation (`GET /api/problems/signal-pair-sum`) | **PASS** | `visible=2`, `total=5`, raw hidden test cases never returned. |
| 6 | Auth & admin route protection | **PASS** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/execute/submit`, `GET /api/submissions`, `GET /api/users/me/dashboard`, `GET /api/admin/stats`, and `PATCH /api/admin/test-cases/:id` all block unauthenticated/unconnected requests cleanly (`HTTP 503`). |
| 7 | Secrets & `.gitignore` check | **PASS** | No `.env` files exist or are tracked in Git. |

---

## 2. Failed Checks (Honest External Results)

| # | Check | Result | Exact Observed Outcome |
|---|-------|--------|------------------------|
| 1 | Live Judge0 CE execution (`https://ce.judge0.com`) — **Python, C++, Java, C** | **FAIL (Upstream 502)** | `ERROR status=503 code=EXECUTION_SERVICE_ERROR msg=Judge0 execution service returned HTTP 502. Upstream execution service is temporarily unavailable. Retry after 60s.` |
| 2 | Live Judge0 Wrong Answer & Compilation Error probes | **FAIL (Upstream 502)** | Same upstream `HTTP 502` from public `ce.judge0.com`. DevRank **never faked `Accepted`**. |

---

## 3. Untested Checks (Credentials Not Available)

No `MONGODB_URI`, `backend/.env`, or `frontend/.env` credentials were configured in this environment, so the following could **not** be tested live against a running MongoDB database:
- Live MongoDB Atlas connection & `npm run seed`
- Live end-to-end Register → Login → Logout → Profile Update → Dashboard → Submission persistence
- Live Leaderboard (`daily`, `weekly`, `monthly`, `all`), Contest registration/standings, Discussion posts/comments/voting
- Live Admin CRUD (create/edit/delete problems, visible/hidden test cases, contests, user role updates)
- Live authenticated browser UI testing

---

## 4. Bugs Found & Fixed in `post-migration-testing`

1. **Missing contest date validation (`backend/src/routes/admin.js`)**: Added Zod `.refine()` enforcing `end_time > start_time` (matching the former SQL check constraint).
2. **Leaked `_id` / `__v` fields on populated badges (`backend/src/routes/users.js`, `backend/src/services/gamificationService.js`)**: Explicitly stripped `_id` and `__v` when serializing `.lean()` badge objects.
3. **Orphaned vote documents on discussion delete (`backend/src/routes/discussions.js`)**: Deleting a discussion now also deletes votes targeting the discussion and its comments.
4. **Case-sensitive username uniqueness check (`backend/src/routes/auth.js`)**: Registration now checks username collisions case-insensitively to prevent lookalike accounts (`Alice` vs `alice`).
5. **Case-sensitive problem slug lookup (`backend/src/routes/problems.js`)**: Normalized `req.params.slug` to lowercase in `GET /:slug` and `POST /:slug/favourite`.
6. **Expanded automated test coverage (`backend/test/models.test.js`)**: Added 6 Mongoose schema/model validation tests (total backend tests increased from **8 → 14**).

---

## 5. Remaining Work (Requires User Configuration)
- Configure `MONGODB_URI` and `JWT_SECRET` in `backend/.env` (and Render) and run `npm run seed` once.
- Configure a reliable Judge0 backend (self-hosted Judge0 Docker or RapidAPI Judge0 key) for live code execution.
- Optional: configure SMTP/Resend email delivery for `POST /api/auth/forgot-password` recovery links.
- Minor note: Mongoose 10 deprecation warnings for `validateSync()` in `backend/test/models.test.js` (safe to migrate to async `validate()` later).
