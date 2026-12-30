-- =============================================================================
-- DevRank Achievement Badges - 004_seed_badges.sql
-- =============================================================================

INSERT INTO public.badges (slug, name, description, icon, category, criteria_type, criteria_value, points_reward, rarity)
VALUES
  ('first-solve', 'First Blood', 'Solve your very first coding problem on DevRank.', 'sparkles', 'milestone', 'solved_count', 1, 20, 'common'),
  ('solver-5', 'Warming Up', 'Solve 5 problems across any difficulty.', 'flame', 'milestone', 'solved_count', 5, 50, 'common'),
  ('solver-15', 'Problem Crusher', 'Solve 15 problems across any difficulty.', 'zap', 'milestone', 'solved_count', 15, 100, 'rare'),
  ('solver-30', 'Algorithm Ace', 'Solve 30 problems across any difficulty.', 'trophy', 'milestone', 'solved_count', 30, 250, 'epic'),
  ('easy-10', 'Foundations Master', 'Solve 10 Easy problems.', 'shield', 'difficulty', 'easy_solved', 10, 75, 'common'),
  ('medium-10', 'Mid-Tier Tactician', 'Solve 10 Medium problems.', 'swords', 'difficulty', 'medium_solved', 10, 150, 'rare'),
  ('hard-5', 'Hardcore Coder', 'Solve 5 Hard problems.', 'crown', 'difficulty', 'hard_solved', 5, 300, 'legendary'),
  ('streak-3', '3-Day Streak', 'Solve at least one problem for 3 consecutive days.', 'calendar', 'streak', 'streak', 3, 40, 'common'),
  ('streak-7', 'Week Warrior', 'Maintain a 7-day coding streak.', 'flame', 'streak', 'streak', 7, 100, 'rare'),
  ('streak-30', 'Iron Discipline', 'Maintain a 30-day coding streak.', 'award', 'streak', 'streak', 30, 500, 'legendary'),
  ('points-500', 'Rising Star', 'Earn 500 total DevRank points.', 'star', 'points', 'total_points', 500, 50, 'rare'),
  ('points-1000', 'Grand Competitor', 'Earn 1,000 total DevRank points.', 'gem', 'points', 'total_points', 1000, 150, 'epic')
ON CONFLICT (slug) DO NOTHING;
