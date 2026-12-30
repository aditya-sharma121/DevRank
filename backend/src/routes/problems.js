import { Router } from 'express';
import { getSupabaseAdmin } from '../config/supabase.js';
import { isSupabaseConfigured } from '../config/env.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { allProblems } from '../data/problems.js';

const router = Router();

const formatCatalogProblem = (p) => ({
  id: p.slug,
  slug: p.slug,
  title: p.title,
  difficulty: p.difficulty,
  category: p.category,
  tags: p.tags,
  points: p.points,
  time_limit_ms: p.time_limit_ms,
  memory_limit_kb: p.memory_limit_kb,
  total_submissions: 0,
  accepted_submissions: 0,
  acceptance_rate: null,
  description: p.description,
  input_format: p.input_format,
  output_format: p.output_format,
  constraints: p.constraints,
  examples: p.examples,
  starter_code: p.starter_code,
  supported_languages: ['python', 'cpp', 'java', 'c'],
  visible_test_cases: p.test_cases
    .filter((tc) => !tc.is_hidden)
    .map((tc, idx) => ({
      id: `${p.slug}-tc-${idx}`,
      input: tc.input,
      expected_output: tc.expected_output,
      explanation: tc.explanation || '',
      order_index: idx,
    })),
  total_test_cases: p.test_cases.length,
  source: 'local-catalog',
});

// GET /api/problems/daily
router.get('/daily', optionalAuth, async (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from('daily_challenges')
      .select('challenge_date, bonus_points, problems(id, slug, title, difficulty, category, points)')
      .eq('challenge_date', today)
      .maybeSingle();

    if (data?.problems) {
      return res.json({
        date: data.challenge_date,
        bonusPoints: data.bonus_points,
        problem: data.problems,
      });
    }
  }

  // Fallback to deterministic daily pick from our original 30-problem set
  const dayIndex = Math.floor(Date.now() / 86400000) % allProblems.length;
  const pick = allProblems[dayIndex];
  return res.json({
    date: today,
    bonusPoints: 25,
    problem: {
      id: pick.slug,
      slug: pick.slug,
      title: pick.title,
      difficulty: pick.difficulty,
      category: pick.category,
      points: pick.points,
    },
  });
});

// GET /api/problems
router.get('/', optionalAuth, async (req, res) => {
  const { search = '', difficulty = '', category = '', sort = 'title', status = '' } = req.query;

  if (!isSupabaseConfigured()) {
    let list = allProblems.map(formatCatalogProblem);
    if (search) {
      const q = String(search).toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (difficulty && difficulty !== 'All') {
      list = list.filter((p) => p.difficulty === difficulty);
    }
    if (category && category !== 'All') {
      list = list.filter((p) => p.category === category);
    }
    if (sort === 'difficulty') {
      const order = { Easy: 1, Medium: 2, Hard: 3 };
      list.sort((a, b) => order[a.difficulty] - order[b.difficulty]);
    } else if (sort === 'points') {
      list.sort((a, b) => b.points - a.points);
    } else {
      list.sort((a, b) => a.title.localeCompare(b.title));
    }
    return res.json({
      problems: list,
      categories: [...new Set(allProblems.map((p) => p.category))].sort(),
      total: list.length,
      databaseConnected: false,
    });
  }

  try {
    const supabase = getSupabaseAdmin();
    let query = supabase
      .from('problems')
      .select('id, slug, title, difficulty, category, tags, points, total_submissions, accepted_submissions, created_at')
      .eq('is_published', true);

    if (difficulty && difficulty !== 'All') {
      query = query.eq('difficulty', difficulty);
    }
    if (category && category !== 'All') {
      query = query.eq('category', category);
    }
    if (search) {
      const safe = String(search).replace(/[%_,]/g, '').trim();
      if (safe) {
        query = query.or(`title.ilike.%${safe}%,category.ilike.%${safe}%`);
      }
    }

    const { data, error } = await query;
    if (error) throw error;

    let progressMap = {};
    let favSet = new Set();
    if (req.user) {
      const [{ data: prog }, { data: favs }] = await Promise.all([
        supabase.from('user_progress').select('problem_id, status').eq('user_id', req.user.id),
        supabase.from('user_favourites').select('problem_id').eq('user_id', req.user.id),
      ]);
      progressMap = Object.fromEntries((prog || []).map((r) => [r.problem_id, r.status]));
      favSet = new Set((favs || []).map((f) => f.problem_id));
    }

    let list = (data || []).map((p) => ({
      ...p,
      acceptance_rate:
        p.total_submissions > 0
          ? Number(((p.accepted_submissions / p.total_submissions) * 100).toFixed(1))
          : null,
      user_status: progressMap[p.id] || 'Unsolved',
      is_favourite: favSet.has(p.id),
    }));

    if (status && status !== 'All') {
      if (status === 'Favourites') list = list.filter((p) => p.is_favourite);
      else list = list.filter((p) => p.user_status === status);
    }

    if (sort === 'difficulty') {
      const order = { Easy: 1, Medium: 2, Hard: 3 };
      list.sort((a, b) => order[a.difficulty] - order[b.difficulty]);
    } else if (sort === 'points') {
      list.sort((a, b) => b.points - a.points);
    } else if (sort === 'acceptance') {
      list.sort((a, b) => (b.acceptance_rate ?? -1) - (a.acceptance_rate ?? -1));
    } else {
      list.sort((a, b) => a.title.localeCompare(b.title));
    }

    const categories = [...new Set((data || []).map((p) => p.category))].sort();
    return res.json({
      problems: list,
      categories,
      total: list.length,
      databaseConnected: true,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load problems.', details: err.message });
  }
});

// GET /api/problems/:slug
router.get('/:slug', optionalAuth, async (req, res) => {
  const { slug } = req.params;

  if (!isSupabaseConfigured()) {
    const found = allProblems.find((p) => p.slug === slug);
    if (!found) return res.status(404).json({ error: 'Problem not found.' });
    return res.json({ problem: formatCatalogProblem(found), databaseConnected: false });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data: problem, error } = await supabase
      .from('problems')
      .select('*')
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle();

    if (error) throw error;
    if (!problem) return res.status(404).json({ error: 'Problem not found.' });

    // Only return VISIBLE test cases to clients; hidden test cases stay server-side!
    const { data: visibleTests } = await supabase
      .from('test_cases')
      .select('id, input, expected_output, explanation, order_index')
      .eq('problem_id', problem.id)
      .eq('is_hidden', false)
      .order('order_index', { ascending: true });

    const { count: totalTestCount } = await supabase
      .from('test_cases')
      .select('id', { count: 'exact', head: true })
      .eq('problem_id', problem.id);

    let userStatus = 'Unsolved';
    let isFavourite = false;
    if (req.user) {
      const [{ data: prog }, { data: fav }] = await Promise.all([
        supabase
          .from('user_progress')
          .select('status')
          .eq('user_id', req.user.id)
          .eq('problem_id', problem.id)
          .maybeSingle(),
        supabase
          .from('user_favourites')
          .select('id')
          .eq('user_id', req.user.id)
          .eq('problem_id', problem.id)
          .maybeSingle(),
      ]);
      userStatus = prog?.status || 'Unsolved';
      isFavourite = Boolean(fav);
    }

    return res.json({
      problem: {
        ...problem,
        acceptance_rate:
          problem.total_submissions > 0
            ? Number(((problem.accepted_submissions / problem.total_submissions) * 100).toFixed(1))
            : null,
        visible_test_cases: visibleTests || [],
        total_test_cases: totalTestCount || 0,
        user_status: userStatus,
        is_favourite: isFavourite,
      },
      databaseConnected: true,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch problem.', details: err.message });
  }
});

// POST /api/problems/:slug/favourite
router.post('/:slug/favourite', requireAuth, async (req, res) => {
  try {
    const supabase = getSupabaseAdmin();
    const { data: problem } = await supabase
      .from('problems')
      .select('id')
      .eq('slug', req.params.slug)
      .maybeSingle();

    if (!problem) return res.status(404).json({ error: 'Problem not found.' });

    const { data: existing } = await supabase
      .from('user_favourites')
      .select('id')
      .eq('user_id', req.user.id)
      .eq('problem_id', problem.id)
      .maybeSingle();

    if (existing) {
      await supabase.from('user_favourites').delete().eq('id', existing.id);
      return res.json({ isFavourite: false });
    }

    await supabase.from('user_favourites').insert({
      user_id: req.user.id,
      problem_id: problem.id,
    });
    return res.json({ isFavourite: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to toggle favourite.', details: err.message });
  }
});

export default router;
