import { Router } from 'express';
import { isMongoConnected } from '../config/db.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { Problem, TestCase, DailyChallenge, UserProgress, UserFavourite } from '../models/index.js';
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
router.get('/daily', optionalAuth, async (_req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  if (isMongoConnected()) {
    try {
      const daily = await DailyChallenge.findOne({ challenge_date: today })
        .populate('problem_id', 'slug title difficulty category points')
        .lean();
      if (daily?.problem_id) {
        return res.json({
          date: daily.challenge_date,
          bonusPoints: daily.bonus_points,
          problem: {
            id: String(daily.problem_id._id),
            slug: daily.problem_id.slug,
            title: daily.problem_id.title,
            difficulty: daily.problem_id.difficulty,
            category: daily.problem_id.category,
            points: daily.problem_id.points,
          },
        });
      }
    } catch {
      // fall through to deterministic catalog pick
    }
  }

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

  if (!isMongoConnected()) {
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
    if (difficulty && difficulty !== 'All') list = list.filter((p) => p.difficulty === difficulty);
    if (category && category !== 'All') list = list.filter((p) => p.category === category);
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
    const filter = { is_published: true };
    if (difficulty && difficulty !== 'All') filter.difficulty = difficulty;
    if (category && category !== 'All') filter.category = category;
    if (search) {
      const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (escaped) {
        const regex = new RegExp(escaped, 'i');
        filter.$or = [{ title: regex }, { category: regex }, { tags: regex }];
      }
    }

    const docs = await Problem.find(filter)
      .select('slug title difficulty category tags points total_submissions accepted_submissions created_at')
      .lean();

    let progressMap = {};
    let favSet = new Set();
    if (req.user) {
      const [prog, favs] = await Promise.all([
        UserProgress.find({ user_id: req.user.id }).select('problem_id status').lean(),
        UserFavourite.find({ user_id: req.user.id }).select('problem_id').lean(),
      ]);
      progressMap = Object.fromEntries(prog.map((r) => [String(r.problem_id), r.status]));
      favSet = new Set(favs.map((f) => String(f.problem_id)));
    }

    let list = docs.map((p) => {
      const pid = String(p._id);
      return {
        id: pid,
        slug: p.slug,
        title: p.title,
        difficulty: p.difficulty,
        category: p.category,
        tags: p.tags || [],
        points: p.points,
        total_submissions: p.total_submissions || 0,
        accepted_submissions: p.accepted_submissions || 0,
        acceptance_rate:
          p.total_submissions > 0
            ? Number(((p.accepted_submissions / p.total_submissions) * 100).toFixed(1))
            : null,
        user_status: progressMap[pid] || 'Unsolved',
        is_favourite: favSet.has(pid),
      };
    });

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

    const categories = [...new Set(docs.map((p) => p.category))].sort();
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
  const slug = String(req.params.slug || '').toLowerCase();

  if (!isMongoConnected()) {
    const found = allProblems.find((p) => p.slug === slug);
    if (!found) return res.status(404).json({ error: 'Problem not found.' });
    return res.json({ problem: formatCatalogProblem(found), databaseConnected: false });
  }

  try {
    const problemDoc = await Problem.findOne({ slug, is_published: true });
    if (!problemDoc) return res.status(404).json({ error: 'Problem not found.' });

    // Only return VISIBLE test cases to clients; hidden test cases stay server-side!
    const [visibleTests, totalTestCount] = await Promise.all([
      TestCase.find({ problem_id: problemDoc._id, is_hidden: false })
        .select('input expected_output explanation order_index')
        .sort({ order_index: 1 }),
      TestCase.countDocuments({ problem_id: problemDoc._id }),
    ]);

    let userStatus = 'Unsolved';
    let isFavourite = false;
    if (req.user) {
      const [prog, fav] = await Promise.all([
        UserProgress.findOne({ user_id: req.user.id, problem_id: problemDoc._id }).select('status').lean(),
        UserFavourite.findOne({ user_id: req.user.id, problem_id: problemDoc._id }).select('_id').lean(),
      ]);
      userStatus = prog?.status || 'Unsolved';
      isFavourite = Boolean(fav);
    }

    const problem = problemDoc.toJSON();
    return res.json({
      problem: {
        ...problem,
        acceptance_rate:
          problem.total_submissions > 0
            ? Number(((problem.accepted_submissions / problem.total_submissions) * 100).toFixed(1))
            : null,
        visible_test_cases: visibleTests.map((t) => t.toJSON()),
        total_test_cases: totalTestCount,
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
    const problem = await Problem.findOne({ slug: String(req.params.slug || '').toLowerCase() }).select('_id').lean();
    if (!problem) return res.status(404).json({ error: 'Problem not found.' });

    const existing = await UserFavourite.findOne({ user_id: req.user.id, problem_id: problem._id });
    if (existing) {
      await existing.deleteOne();
      return res.json({ isFavourite: false });
    }

    await UserFavourite.create({ user_id: req.user.id, problem_id: problem._id });
    return res.json({ isFavourite: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to toggle favourite.', details: err.message });
  }
});

export default router;
