# DevRank REST API Documentation (MongoDB + JWT)

Base URL: `http://localhost:5000/api` (or your deployed Render URL).

Authentication: Pass `Authorization: Bearer <jwt_token>` for protected endpoints.

## Health
- `GET /health` — Service status and readiness (`mongodbConfigured`, `mongodbConnected`, `jwtConfigured`, `judge0Configured`).

## Authentication
- `POST /auth/register` — `{ email, password, username, fullName? }` → creates user with `role: 'user'`, returns `{ token, user }`.
- `POST /auth/login` — `{ email, password }` → verifies bcrypt hash, returns `{ token, user }`.
- `POST /auth/logout` — acknowledges logout.
- `GET /auth/me` *(Auth)* — returns current user profile.
- `POST /auth/forgot-password` — records reset token hash (honestly reports if SMTP email delivery is not configured).

## Problems
- `GET /problems` — Query params: `search` (title, category, tags), `difficulty`, `category`, `status`, `sort`.
- `GET /problems/daily` — Today's daily challenge.
- `GET /problems/:slug` — Problem statement + **visible** test cases only.
- `POST /problems/:slug/favourite` *(Auth)* — Toggle problem favourite.

## Code Execution (Judge0)
- `GET /execute/languages` — Supported languages (`python`, `cpp`, `java`, `c`).
- `POST /execute/run` — Execute code with custom `stdin`.
- `POST /execute/submit` *(Auth)* — Evaluate against ALL visible + hidden test cases, save submission, update stats/gamification/contest score.

## Submissions
- `GET /submissions` *(Auth)* — Current user's submission history.
- `GET /submissions/:id` *(Auth, Owner/Admin)* — Full submission detail including source code.

## Users & Leaderboard
- `GET /users/me/dashboard` *(Auth)* — Real dashboard stats, topic breakdown, badges, recent submissions.
- `PATCH /users/me` *(Auth)* — Update profile settings (strictly blocks `role`/`points` tampering and `javascript:` URLs).
- `GET /users/leaderboard?period=daily|weekly|monthly|all` — Global leaderboard.
- `GET /users/:username` — Public profile.

## Contests
- `GET /contests` — List contests with real computed status (`upcoming`, `ongoing`, `past`).
- `GET /contests/:slug` — Contest detail, problems (unlocked when active/past), standings.
- `POST /contests/:slug/register` *(Auth)* — Register for contest.

## Discussions
- `GET /discussions` — Filter by `problemSlug`, `category`, `sort`.
- `GET /discussions/:id` — Discussion + comments.
- `POST /discussions` *(Auth)* — Create discussion.
- `POST /discussions/:id/comments` *(Auth)* — Post reply/comment.
- `POST /discussions/vote` *(Auth)* — Upvote/downvote discussion or comment.
- `DELETE /discussions/:id` *(Auth, Owner/Admin)* — Delete discussion and its comments.

## Admin *(Server-side RBAC: `role = 'admin'` required)*
- `GET /admin/stats`
- `GET /admin/problems` | `POST /admin/problems` | `PATCH /admin/problems/:id` | `DELETE /admin/problems/:id`
- `GET /admin/problems/:id/test-cases` | `POST /admin/problems/:id/test-cases` | `PATCH /admin/test-cases/:id` | `DELETE /admin/test-cases/:id`
- `POST /admin/contests`
- `GET /admin/users` | `PATCH /admin/users/:id/role`
