import { Router } from 'express';
import { z } from 'zod';
import { getSupabaseAdmin } from '../config/supabase.js';
import { isSupabaseConfigured } from '../config/env.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

const safeHttpUrl = z
  .string()
  .max(200)
  .refine(
    (val) => val === '' || /^https?:\/\//i.test(val),
    'URL must start with http:// or https://'
  )
  .optional();

const updateProfileSchema = z.object({
  username: z.string().min(3).max(32).regex(/^[a-zA-Z0-9_]+$/).optional(),
  full_name: z.string().max(100).optional(),
  bio: z.string().max(500).optional(),
  country: z.string().max(64).optional(),
  preferred_language: z.enum(['python', 'cpp', 'java', 'c']).optional(),
  theme: z.enum(['dark', 'light']).optional(),
  github_url: safeHttpUrl,
  linkedin_url: safeHttpUrl,
  website_url: safeHttpUrl,
});

// GET /api/users/me/dashboard — Real user statistics from PostgreSQL
router.get('/me/dashboard', requireAuth, async (req, res) => {
  try {
    const supabase = getSupabaseAdmin();
    const userId = req.user.id;

    const [{ data: profile }, { data: submissions }, { data: userBadges }, { data: progress }] =
      await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).single(),
        supabase
          .from('submissions')
          .select('id, status, language, runtime_ms, created_at, problems(slug, title, difficulty, category)')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(30),
        supabase
          .from('user_badges')
          .select('earned_at, badges(*)')
          .eq('user_id', userId)
          .order('earned_at', { ascending: false }),
        supabase
          .from('user_progress')
          .select('status, problems(difficulty, category)')
          .eq('user_id', userId),
      ]);

    const { count: totalSubs } = await supabase
      .from('submissions')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId);

    const { count: acceptedSubs } = await supabase
      .from('submissions')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('status', 'Accepted');

    const { count: totalProblems } = await supabase
      .from('problems')
      .select('id', { count: 'exact', head: true })
      .eq('is_published', true);

    const categoryMap = {};
    for (const row of progress || []) {
      if (row.status === 'Solved' && row.problems?.category) {
        categoryMap[row.problems.category] = (categoryMap[row.problems.category] || 0) + 1;
      }
    }

    const acceptanceRate =
      totalSubs && totalSubs > 0 ? Number(((acceptedSubs / totalSubs) * 100).toFixed(1)) : 0;

    return res.json({
      profile,
      stats: {
        totalSolved: profile?.solved_count || 0,
        easySolved: profile?.easy_solved || 0,
        mediumSolved: profile?.medium_solved || 0,
        hardSolved: profile?.hard_solved || 0,
        totalSubmissions: totalSubs || 0,
        acceptedSubmissions: acceptedSubs || 0,
        acceptanceRate,
        currentStreak: profile?.current_streak || 0,
        longestStreak: profile?.longest_streak || 0,
        totalPoints: profile?.total_points || 0,
        xp: profile?.xp || 0,
        level: profile?.level || 1,
        rating: profile?.rating || 1200,
        totalProblems: totalProblems || 0,
      },
      categoryBreakdown: Object.entries(categoryMap).map(([category, solved]) => ({
        category,
        solved,
      })),
      recentActivity: submissions || [],
      badges: (userBadges || []).map((ub) => ({ ...ub.badges, earned_at: ub.earned_at })),
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load dashboard.', details: err.message });
  }
});

// PATCH /api/users/me — Update own profile settings
router.patch('/me', requireAuth, async (req, res) => {
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid profile fields.', details: parsed.error.flatten() });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('profiles')
      .update(parsed.data)
      .eq('id', req.user.id)
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return res.status(409).json({ error: 'That username is already taken.' });
      }
      throw error;
    }

    return res.json({ profile: data });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update profile.', details: err.message });
  }
});

// GET /api/users/leaderboard?period=all|monthly|weekly|daily
router.get('/leaderboard', async (req, res) => {
  const period = String(req.query.period || 'all');

  if (!isSupabaseConfigured()) {
    return res.json({ leaderboard: [], period, databaseConnected: false });
  }

  try {
    const supabase = getSupabaseAdmin();

    if (period === 'all') {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, full_name, avatar_url, total_points, solved_count, rating, current_streak, country, level')
        .order('total_points', { ascending: false })
        .order('solved_count', { ascending: false })
        .limit(100);

      if (error) throw error;
      const leaderboard = (data || []).map((row, idx) => ({ rank: idx + 1, ...row }));
      return res.json({ leaderboard, period, databaseConnected: true });
    }

    // Time-windowed rankings computed from real accepted submissions
    const now = Date.now();
    const windowMs =
      period === 'daily'
        ? 86400000
        : period === 'weekly'
          ? 7 * 86400000
          : 30 * 86400000;
    const sinceIso = new Date(now - windowMs).toISOString();

    const { data: subs, error } = await supabase
      .from('submissions')
      .select('user_id, problem_id, problems(points), profiles(id, username, full_name, avatar_url, rating, country, level)')
      .eq('status', 'Accepted')
      .gte('created_at', sinceIso);

    if (error) throw error;

    const userMap = new Map();
    for (const s of subs || []) {
      if (!s.profiles) continue;
      let entry = userMap.get(s.user_id);
      if (!entry) {
        entry = {
          ...s.profiles,
          total_points: 0,
          solvedSet: new Set(),
        };
        userMap.set(s.user_id, entry);
      }
      if (!entry.solvedSet.has(s.problem_id)) {
        entry.solvedSet.add(s.problem_id);
        entry.total_points += s.problems?.points || 10;
      }
    }

    const leaderboard = [...userMap.values()]
      .map(({ solvedSet, ...rest }) => ({
        ...rest,
        solved_count: solvedSet.size,
      }))
      .sort((a, b) => b.total_points - a.total_points || b.solved_count - a.solved_count)
      .map((row, idx) => ({ rank: idx + 1, ...row }));

    return res.json({ leaderboard, period, databaseConnected: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load leaderboard.', details: err.message });
  }
});

// GET /api/users/:username — Public profile
router.get('/:username', async (req, res) => {
  if (!isSupabaseConfigured()) {
    return res.status(503).json({ error: 'Database not configured.' });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data: profile } = await supabase
      .from('profiles')
      .select('id, username, full_name, avatar_url, bio, total_points, xp, level, rating, current_streak, longest_streak, solved_count, easy_solved, medium_solved, hard_solved, country, github_url, linkedin_url, website_url, created_at')
      .eq('username', req.params.username)
      .maybeSingle();

    if (!profile) return res.status(404).json({ error: 'User not found.' });

    const { data: badges } = await supabase
      .from('user_badges')
      .select('earned_at, badges(*)')
      .eq('user_id', profile.id);

    const { data: recent } = await supabase
      .from('submissions')
      .select('id, status, language, runtime_ms, created_at, problems(slug, title, difficulty)')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false })
      .limit(15);

    return res.json({
      profile,
      badges: (badges || []).map((b) => ({ ...b.badges, earned_at: b.earned_at })),
      recentSubmissions: recent || [],
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load profile.', details: err.message });
  }
});

export default router;
