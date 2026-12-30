# DevRank REST API Documentation

Base URL: `http://localhost:5000/api` (or your deployed backend URL).

Authentication: Pass `Authorization: Bearer <supabase_access_token>` for protected endpoints.

## Health
- `GET /health` — Service status and integration readiness (`supabaseConfigured`, `judge0Configured`).

## Problems
- `GET /problems` — Query params: `search`, `difficulty`, `category`, `status`, `sort`.
- `GET /problems/daily` — Today's daily challenge.
- `GET /problems/:slug` — Problem statement + **visible** test cases only (hidden test cases are never returned).
- `POST /problems/:slug/favourite` *(Auth)* — Toggle problem favourite.

## Code Execution
- `GET /execute/languages` — Supported languages (`python`, `cpp`, `java`, `c`).
- `POST /execute/run` — Execute code with custom `stdin` via Judge0.
  - Body: `{ language, sourceCode, stdin, problemSlug? }`
- `POST /execute/submit` *(Auth)* — Evaluate against ALL visible + hidden test cases via Judge0, store submission, update real acceptance stats & gamification.
  - Body: `{ problemSlug, language, sourceCode, contestId? }`

## Submissions
- `GET /submissions` *(Auth)* — Current user's submission history.
- `GET /submissions/:id` *(Auth, Owner/Admin)* — Full submission detail including source code.

## Users & Leaderboard
- `GET /users/me/dashboard` *(Auth)* — Real dashboard stats, topic breakdown, badges, recent submissions.
- `PATCH /users/me` *(Auth)* — Update profile settings.
- `GET /users/leaderboard?period=daily|weekly|monthly|all` — Global leaderboard.
- `GET /users/:username` — Public profile.

## Contests
- `GET /contests` — List contests with real computed status (`upcoming`, `ongoing`, `past`).
- `GET /contests/:slug` — Contest detail, problems (unlocked when active/past), standings.
- `POST /contests/:slug/register` *(Auth)* — Register for an upcoming/ongoing contest.

## Discussions
- `GET /discussions` — Filter by `problemSlug`, `category`, `sort`.
- `GET /discussions/:id` — Discussion + comments.
- `POST /discussions` *(Auth)* — Create discussion post.
- `POST /discussions/:id/comments` *(Auth)* — Add reply/comment.
- `POST /discussions/vote` *(Auth)* — Upvote/downvote discussion or comment.
- `DELETE /discussions/:id` *(Auth, Owner/Admin)* — Delete post.

## Admin *(Server-side RBAC: `role = 'admin'` required)*
- `GET /admin/stats`
- `GET /admin/problems` | `POST /admin/problems` | `PATCH /admin/problems/:id` | `DELETE /admin/problems/:id`
- `GET /admin/problems/:id/test-cases` | `POST /admin/problems/:id/test-cases` | `DELETE /admin/test-cases/:id`
- `POST /admin/contests`
- `GET /admin/users` | `PATCH /admin/users/:id/role`
