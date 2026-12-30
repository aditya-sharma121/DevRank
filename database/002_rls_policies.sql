-- =============================================================================
-- DevRank Row Level Security (RLS) Policies - 002_rls_policies.sql
-- Ensures strict least-privilege access. Hidden test cases are NEVER exposed
-- directly to non-admin clients.
-- =============================================================================

-- Helper function: checks if the current authenticated user is an admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- Enable RLS on every table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contest_problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contest_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contest_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discussions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_favourites ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY "Profiles are viewable by everyone"
  ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can update own profile (excluding privileged fields)"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
    AND total_points = (SELECT p.total_points FROM public.profiles p WHERE p.id = auth.uid())
    AND xp = (SELECT p.xp FROM public.profiles p WHERE p.id = auth.uid())
    AND level = (SELECT p.level FROM public.profiles p WHERE p.id = auth.uid())
    AND rating = (SELECT p.rating FROM public.profiles p WHERE p.id = auth.uid())
    AND current_streak = (SELECT p.current_streak FROM public.profiles p WHERE p.id = auth.uid())
    AND longest_streak = (SELECT p.longest_streak FROM public.profiles p WHERE p.id = auth.uid())
    AND solved_count = (SELECT p.solved_count FROM public.profiles p WHERE p.id = auth.uid())
    AND easy_solved = (SELECT p.easy_solved FROM public.profiles p WHERE p.id = auth.uid())
    AND medium_solved = (SELECT p.medium_solved FROM public.profiles p WHERE p.id = auth.uid())
    AND hard_solved = (SELECT p.hard_solved FROM public.profiles p WHERE p.id = auth.uid())
    AND last_solved_date IS NOT DISTINCT FROM (SELECT p.last_solved_date FROM public.profiles p WHERE p.id = auth.uid())
  );

CREATE POLICY "Admins can manage all profiles"
  ON public.profiles FOR ALL USING (public.is_admin());

-- PROBLEMS
CREATE POLICY "Published problems are viewable by everyone"
  ON public.problems FOR SELECT USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can insert problems"
  ON public.problems FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update problems"
  ON public.problems FOR UPDATE USING (public.is_admin());

CREATE POLICY "Admins can delete problems"
  ON public.problems FOR DELETE USING (public.is_admin());

-- TEST CASES (CRITICAL: hidden test cases blocked from non-admin users!)
CREATE POLICY "Visible test cases viewable by everyone"
  ON public.test_cases FOR SELECT USING (is_hidden = false OR public.is_admin());

CREATE POLICY "Admins can manage test cases"
  ON public.test_cases FOR ALL USING (public.is_admin());

-- CONTESTS
CREATE POLICY "Published contests viewable by everyone"
  ON public.contests FOR SELECT USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can manage contests"
  ON public.contests FOR ALL USING (public.is_admin());

-- CONTEST PROBLEMS
CREATE POLICY "Contest problems viewable for published contests"
  ON public.contest_problems FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.contests c
      WHERE c.id = contest_id AND (c.is_published = true OR public.is_admin())
    )
  );

CREATE POLICY "Admins can manage contest problems"
  ON public.contest_problems FOR ALL USING (public.is_admin());

-- SUBMISSIONS (users can only read their own submissions; admins read all)
-- Writes happen exclusively via the backend service-role client after Judge0 evaluation.
CREATE POLICY "Users can read own submissions"
  ON public.submissions FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

-- USER PROGRESS
CREATE POLICY "Users can read own progress"
  ON public.user_progress FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

-- DAILY CHALLENGES
CREATE POLICY "Daily challenges viewable by everyone"
  ON public.daily_challenges FOR SELECT USING (true);

CREATE POLICY "Admins can manage daily challenges"
  ON public.daily_challenges FOR ALL USING (public.is_admin());

-- CONTEST PARTICIPANTS
CREATE POLICY "Contest participants viewable by everyone"
  ON public.contest_participants FOR SELECT USING (true);

CREATE POLICY "Users can register themselves for contests"
  ON public.contest_participants FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND score = 0
    AND penalty_seconds = 0
    AND solved_count = 0
  );

-- CONTEST SUBMISSIONS
CREATE POLICY "Users can read own contest submissions"
  ON public.contest_submissions FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

-- DISCUSSIONS
CREATE POLICY "Discussions viewable by everyone"
  ON public.discussions FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create discussions"
  ON public.discussions FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Authors or admins can update discussions"
  ON public.discussions FOR UPDATE
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (
    public.is_admin()
    OR (
      auth.uid() = user_id
      AND is_pinned = (SELECT d.is_pinned FROM public.discussions d WHERE d.id = id)
      AND is_locked = (SELECT d.is_locked FROM public.discussions d WHERE d.id = id)
      AND upvotes_count = (SELECT d.upvotes_count FROM public.discussions d WHERE d.id = id)
      AND comments_count = (SELECT d.comments_count FROM public.discussions d WHERE d.id = id)
    )
  );

CREATE POLICY "Authors or admins can delete discussions"
  ON public.discussions FOR DELETE USING (auth.uid() = user_id OR public.is_admin());

-- COMMENTS
CREATE POLICY "Comments viewable by everyone"
  ON public.comments FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create comments"
  ON public.comments FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Authors or admins can update comments"
  ON public.comments FOR UPDATE USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Authors or admins can delete comments"
  ON public.comments FOR DELETE USING (auth.uid() = user_id OR public.is_admin());

-- VOTES
CREATE POLICY "Votes viewable by everyone"
  ON public.votes FOR SELECT USING (true);

CREATE POLICY "Authenticated users can vote"
  ON public.votes FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own votes"
  ON public.votes FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own votes"
  ON public.votes FOR DELETE USING (auth.uid() = user_id);

-- BADGES
CREATE POLICY "Badges viewable by everyone"
  ON public.badges FOR SELECT USING (true);

CREATE POLICY "Admins can manage badges"
  ON public.badges FOR ALL USING (public.is_admin());

-- USER BADGES
CREATE POLICY "User badges viewable by everyone"
  ON public.user_badges FOR SELECT USING (true);

-- USER FAVOURITES
CREATE POLICY "Users can read own favourites"
  ON public.user_favourites FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can add own favourites"
  ON public.user_favourites FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own favourites"
  ON public.user_favourites FOR DELETE USING (auth.uid() = user_id);
