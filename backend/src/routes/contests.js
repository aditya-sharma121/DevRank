import { Router } from 'express';
import { getSupabaseAdmin } from '../config/supabase.js';
import { isSupabaseConfigured } from '../config/env.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const router = Router();

const computeContestStatus = (startTime, endTime) => {
  const now = Date.now();
  const start = new Date(startTime).getTime();
  const end = new Date(endTime).getTime();
  if (now < start) return 'upcoming';
  if (now >= start && now <= end) return 'ongoing';
  return 'past';
};

// GET /api/contests
router.get('/', optionalAuth, async (req, res) => {
  if (!isSupabaseConfigured()) {
    return res.json({ contests: [], databaseConnected: false });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('contests')
      .select('id, slug, title, description, difficulty, start_time, end_time, created_at')
      .eq('is_published', true)
      .order('start_time', { ascending: false });

    if (error) throw error;

    let registeredSet = new Set();
    if (req.user) {
      const { data: regs } = await supabase
        .from('contest_participants')
        .select('contest_id')
        .eq('user_id', req.user.id);
      registeredSet = new Set((regs || []).map((r) => r.contest_id));
    }

    const contests = (data || []).map((c) => ({
      ...c,
      status: computeContestStatus(c.start_time, c.end_time),
      is_registered: registeredSet.has(c.id),
    }));

    return res.json({ contests, databaseConnected: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load contests.', details: err.message });
  }
});

// GET /api/contests/:slug
router.get('/:slug', optionalAuth, async (req, res) => {
  if (!isSupabaseConfigured()) {
    return res.status(503).json({ error: 'Database not configured.' });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data: contest, error } = await supabase
      .from('contests')
      .select('*')
      .eq('slug', req.params.slug)
      .eq('is_published', true)
      .maybeSingle();

    if (error) throw error;
    if (!contest) return res.status(404).json({ error: 'Contest not found.' });

    const status = computeContestStatus(contest.start_time, contest.end_time);

    // Only reveal contest problems when ongoing or past (or admin)
    let problems = [];
    if (status !== 'upcoming' || req.profile?.role === 'admin') {
      const { data: cp } = await supabase
        .from('contest_problems')
        .select('order_index, points, problems(id, slug, title, difficulty, category)')
        .eq('contest_id', contest.id)
        .order('order_index', { ascending: true });
      problems = (cp || []).map((item) => ({
        ...item.problems,
        contest_points: item.points,
        order_index: item.order_index,
      }));
    }

    const { data: leaderboard } = await supabase
      .from('contest_participants')
      .select('score, solved_count, penalty_seconds, registered_at, profiles(username, full_name, avatar_url, rating)')
      .eq('contest_id', contest.id)
      .order('score', { ascending: false })
      .order('penalty_seconds', { ascending: true })
      .limit(100);

    let isRegistered = false;
    if (req.user) {
      const { data: reg } = await supabase
        .from('contest_participants')
        .select('id')
        .eq('contest_id', contest.id)
        .eq('user_id', req.user.id)
        .maybeSingle();
      isRegistered = Boolean(reg);
    }

    return res.json({
      contest: {
        ...contest,
        status,
        is_registered: isRegistered,
      },
      problems,
      leaderboard: (leaderboard || []).map((row, idx) => ({
        rank: idx + 1,
        ...row,
      })),
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load contest details.', details: err.message });
  }
});

// POST /api/contests/:slug/register
router.post('/:slug/register', requireAuth, async (req, res) => {
  try {
    const supabase = getSupabaseAdmin();
    const { data: contest } = await supabase
      .from('contests')
      .select('id, end_time')
      .eq('slug', req.params.slug)
      .eq('is_published', true)
      .maybeSingle();

    if (!contest) return res.status(404).json({ error: 'Contest not found.' });
    if (Date.now() > new Date(contest.end_time).getTime()) {
      return res.status(400).json({ error: 'Registration is closed because this contest has ended.' });
    }

    const { error } = await supabase.from('contest_participants').upsert(
      { contest_id: contest.id, user_id: req.user.id },
      { onConflict: 'contest_id,user_id', ignoreDuplicates: true }
    );

    if (error) throw error;
    return res.json({ registered: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to register for contest.', details: err.message });
  }
});

export default router;
