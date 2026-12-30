-- =============================================================================
-- DevRank Database Schema - 001_initial_schema.sql
-- Target: Supabase PostgreSQL (Free Tier Compatible)
-- Run in Supabase SQL Editor or via Supabase CLI migrations
-- =============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. PROFILES (extends auth.users)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL CHECK (char_length(username) BETWEEN 3 AND 32),
  full_name TEXT DEFAULT '' CHECK (char_length(full_name) <= 100),
  avatar_url TEXT DEFAULT '',
  bio TEXT DEFAULT '' CHECK (char_length(bio) <= 500),
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  total_points INTEGER NOT NULL DEFAULT 0 CHECK (total_points >= 0),
  xp INTEGER NOT NULL DEFAULT 0 CHECK (xp >= 0),
  level INTEGER NOT NULL DEFAULT 1 CHECK (level >= 1),
  rating INTEGER NOT NULL DEFAULT 1200 CHECK (rating >= 0),
  current_streak INTEGER NOT NULL DEFAULT 0 CHECK (current_streak >= 0),
  longest_streak INTEGER NOT NULL DEFAULT 0 CHECK (longest_streak >= 0),
  last_solved_date DATE,
  solved_count INTEGER NOT NULL DEFAULT 0 CHECK (solved_count >= 0),
  easy_solved INTEGER NOT NULL DEFAULT 0 CHECK (easy_solved >= 0),
  medium_solved INTEGER NOT NULL DEFAULT 0 CHECK (medium_solved >= 0),
  hard_solved INTEGER NOT NULL DEFAULT 0 CHECK (hard_solved >= 0),
  preferred_language TEXT NOT NULL DEFAULT 'python' CHECK (preferred_language IN ('python', 'cpp', 'java', 'c')),
  theme TEXT NOT NULL DEFAULT 'dark' CHECK (theme IN ('dark', 'light')),
  country TEXT DEFAULT '' CHECK (char_length(country) <= 64),
  github_url TEXT DEFAULT '',
  linkedin_url TEXT DEFAULT '',
  website_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles(username);
CREATE INDEX IF NOT EXISTS idx_profiles_points ON public.profiles(total_points DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_rating ON public.profiles(rating DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

-- -----------------------------------------------------------------------------
-- 2. PROBLEMS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.problems (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL CHECK (char_length(slug) BETWEEN 2 AND 120),
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 3 AND 160),
  description TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  category TEXT NOT NULL,
  tags TEXT[] NOT NULL DEFAULT '{}',
  input_format TEXT NOT NULL DEFAULT '',
  output_format TEXT NOT NULL DEFAULT '',
  constraints TEXT NOT NULL DEFAULT '',
  examples JSONB NOT NULL DEFAULT '[]'::jsonb,
  starter_code JSONB NOT NULL DEFAULT '{}'::jsonb,
  supported_languages TEXT[] NOT NULL DEFAULT ARRAY['python', 'cpp', 'java', 'c'],
  time_limit_ms INTEGER NOT NULL DEFAULT 2000 CHECK (time_limit_ms BETWEEN 500 AND 10000),
  memory_limit_kb INTEGER NOT NULL DEFAULT 262144 CHECK (memory_limit_kb BETWEEN 16384 AND 524288),
  points INTEGER NOT NULL DEFAULT 10 CHECK (points > 0),
  total_submissions INTEGER NOT NULL DEFAULT 0 CHECK (total_submissions >= 0),
  accepted_submissions INTEGER NOT NULL DEFAULT 0 CHECK (accepted_submissions >= 0),
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_problems_slug ON public.problems(slug);
CREATE INDEX IF NOT EXISTS idx_problems_difficulty ON public.problems(difficulty);
CREATE INDEX IF NOT EXISTS idx_problems_category ON public.problems(category);
CREATE INDEX IF NOT EXISTS idx_problems_tags ON public.problems USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_problems_published ON public.problems(is_published);

-- -----------------------------------------------------------------------------
-- 3. TEST CASES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.test_cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  problem_id UUID NOT NULL REFERENCES public.problems(id) ON DELETE CASCADE,
  input TEXT NOT NULL DEFAULT '',
  expected_output TEXT NOT NULL DEFAULT '',
  is_hidden BOOLEAN NOT NULL DEFAULT FALSE,
  explanation TEXT DEFAULT '',
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_test_cases_problem ON public.test_cases(problem_id, order_index);
CREATE INDEX IF NOT EXISTS idx_test_cases_hidden ON public.test_cases(problem_id, is_hidden);

-- -----------------------------------------------------------------------------
-- 4. CONTESTS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL CHECK (char_length(slug) BETWEEN 2 AND 120),
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 3 AND 160),
  description TEXT NOT NULL DEFAULT '',
  rules TEXT NOT NULL DEFAULT '',
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'Mixed' CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced', 'Mixed')),
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (end_time > start_time)
);

CREATE INDEX IF NOT EXISTS idx_contests_times ON public.contests(start_time, end_time);

-- Contest <-> Problem join table
CREATE TABLE IF NOT EXISTS public.contest_problems (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contest_id UUID NOT NULL REFERENCES public.contests(id) ON DELETE CASCADE,
  problem_id UUID NOT NULL REFERENCES public.problems(id) ON DELETE CASCADE,
  order_index INTEGER NOT NULL DEFAULT 0,
  points INTEGER NOT NULL DEFAULT 100 CHECK (points > 0),
  UNIQUE(contest_id, problem_id)
);

CREATE INDEX IF NOT EXISTS idx_contest_problems_contest ON public.contest_problems(contest_id, order_index);

-- -----------------------------------------------------------------------------
-- 5. SUBMISSIONS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  problem_id UUID NOT NULL REFERENCES public.problems(id) ON DELETE CASCADE,
  contest_id UUID REFERENCES public.contests(id) ON DELETE SET NULL,
  language TEXT NOT NULL CHECK (language IN ('python', 'cpp', 'java', 'c')),
  source_code TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN (
    'Accepted',
    'Wrong Answer',
    'Compilation Error',
    'Runtime Error',
    'Time Limit Exceeded',
    'Memory Limit Exceeded',
    'Internal Error',
    'Pending'
  )),
  passed_count INTEGER NOT NULL DEFAULT 0,
  total_count INTEGER NOT NULL DEFAULT 0,
  runtime_ms INTEGER,
  memory_kb INTEGER,
  stdout TEXT DEFAULT '',
  stderr TEXT DEFAULT '',
  compile_output TEXT DEFAULT '',
  error_message TEXT DEFAULT '',
  failed_test_index INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_submissions_user ON public.submissions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_submissions_problem ON public.submissions(problem_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_submissions_contest ON public.submissions(contest_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_submissions_status ON public.submissions(status);

-- -----------------------------------------------------------------------------
-- 6. USER PROGRESS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  problem_id UUID NOT NULL REFERENCES public.problems(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('Attempted', 'Solved')),
  attempts_count INTEGER NOT NULL DEFAULT 1 CHECK (attempts_count >= 1),
  first_solved_at TIMESTAMPTZ,
  last_attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  best_runtime_ms INTEGER,
  best_language TEXT,
  UNIQUE(user_id, problem_id)
);

CREATE INDEX IF NOT EXISTS idx_user_progress_user ON public.user_progress(user_id, status);

-- -----------------------------------------------------------------------------
-- 7. DAILY CHALLENGES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.daily_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_date DATE UNIQUE NOT NULL,
  problem_id UUID NOT NULL REFERENCES public.problems(id) ON DELETE CASCADE,
  bonus_points INTEGER NOT NULL DEFAULT 25 CHECK (bonus_points >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_daily_challenges_date ON public.daily_challenges(challenge_date DESC);

-- -----------------------------------------------------------------------------
-- 8. CONTEST PARTICIPANTS & CONTEST SUBMISSIONS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contest_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contest_id UUID NOT NULL REFERENCES public.contests(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  score INTEGER NOT NULL DEFAULT 0,
  penalty_seconds INTEGER NOT NULL DEFAULT 0,
  solved_count INTEGER NOT NULL DEFAULT 0,
  registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(contest_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_contest_participants_rank ON public.contest_participants(contest_id, score DESC, penalty_seconds ASC);

CREATE TABLE IF NOT EXISTS public.contest_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contest_id UUID NOT NULL REFERENCES public.contests(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  problem_id UUID NOT NULL REFERENCES public.problems(id) ON DELETE CASCADE,
  submission_id UUID NOT NULL REFERENCES public.submissions(id) ON DELETE CASCADE,
  points_awarded INTEGER NOT NULL DEFAULT 0,
  is_accepted BOOLEAN NOT NULL DEFAULT FALSE,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contest_submissions_lookup ON public.contest_submissions(contest_id, user_id, problem_id);

-- -----------------------------------------------------------------------------
-- 9. DISCUSSIONS, COMMENTS, VOTES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.discussions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  problem_id UUID REFERENCES public.problems(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 3 AND 200),
  content TEXT NOT NULL CHECK (char_length(content) BETWEEN 5 AND 10000),
  category TEXT NOT NULL DEFAULT 'General' CHECK (category IN ('Question', 'Solution', 'Tip', 'General', 'Bug Report')),
  tags TEXT[] NOT NULL DEFAULT '{}',
  language TEXT CHECK (language IS NULL OR language IN ('python', 'cpp', 'java', 'c')),
  upvotes_count INTEGER NOT NULL DEFAULT 0,
  comments_count INTEGER NOT NULL DEFAULT 0,
  is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
  is_locked BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_discussions_problem ON public.discussions(problem_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_discussions_upvotes ON public.discussions(upvotes_count DESC);

CREATE TABLE IF NOT EXISTS public.comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  discussion_id UUID NOT NULL REFERENCES public.discussions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES public.comments(id) ON DELETE CASCADE,
  content TEXT NOT NULL CHECK (char_length(content) BETWEEN 1 AND 4000),
  upvotes_count INTEGER NOT NULL DEFAULT 0,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_comments_discussion ON public.comments(discussion_id, created_at ASC);

CREATE TABLE IF NOT EXISTS public.votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL CHECK (target_type IN ('discussion', 'comment')),
  target_id UUID NOT NULL,
  value SMALLINT NOT NULL CHECK (value IN (-1, 1)),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, target_type, target_id)
);

CREATE INDEX IF NOT EXISTS idx_votes_target ON public.votes(target_type, target_id);

-- -----------------------------------------------------------------------------
-- 10. BADGES & USER BADGES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'award',
  category TEXT NOT NULL DEFAULT 'milestone',
  criteria_type TEXT NOT NULL,
  criteria_value INTEGER NOT NULL DEFAULT 1,
  points_reward INTEGER NOT NULL DEFAULT 0,
  rarity TEXT NOT NULL DEFAULT 'common' CHECK (rarity IN ('common', 'rare', 'epic', 'legendary')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  badge_id UUID NOT NULL REFERENCES public.badges(id) ON DELETE CASCADE,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, badge_id)
);

CREATE INDEX IF NOT EXISTS idx_user_badges_user ON public.user_badges(user_id);

-- -----------------------------------------------------------------------------
-- 11. USER FAVOURITES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_favourites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  problem_id UUID NOT NULL REFERENCES public.problems(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, problem_id)
);

CREATE INDEX IF NOT EXISTS idx_user_favourites_user ON public.user_favourites(user_id);
