import { Router } from 'express';
import { isMongoConnected } from '../config/db.js';
import { Contest, ContestProblem, ContestParticipant } from '../models/index.js';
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
  if (!isMongoConnected()) {
    return res.json({ contests: [], databaseConnected: false });
  }

  try {
    const docs = await Contest.find({ is_published: true }).sort({ start_time: -1 });

    let registeredSet = new Set();
    if (req.user) {
      const regs = await ContestParticipant.find({ user_id: req.user.id }).select('contest_id').lean();
      registeredSet = new Set(regs.map((r) => String(r.contest_id)));
    }

    const contests = docs.map((c) => {
      const json = c.toJSON();
      return {
        ...json,
        status: computeContestStatus(c.start_time, c.end_time),
        is_registered: registeredSet.has(json.id),
      };
    });

    return res.json({ contests, databaseConnected: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load contests.', details: err.message });
  }
});

// GET /api/contests/:slug
router.get('/:slug', optionalAuth, async (req, res) => {
  if (!isMongoConnected()) {
    return res.status(503).json({ error: 'Database not configured.' });
  }

  try {
    const contestDoc = await Contest.findOne({ slug: req.params.slug, is_published: true });
    if (!contestDoc) return res.status(404).json({ error: 'Contest not found.' });

    const contest = contestDoc.toJSON();
    const status = computeContestStatus(contest.start_time, contest.end_time);

    let problems = [];
    if (status !== 'upcoming' || req.profile?.role === 'admin') {
      const cp = await ContestProblem.find({ contest_id: contestDoc._id })
        .populate('problem_id', 'slug title difficulty category')
        .sort({ order_index: 1 })
        .lean();
      problems = cp
        .filter((item) => item.problem_id)
        .map((item) => ({
          id: String(item.problem_id._id),
          slug: item.problem_id.slug,
          title: item.problem_id.title,
          difficulty: item.problem_id.difficulty,
          category: item.problem_id.category,
          contest_points: item.points,
          order_index: item.order_index,
        }));
    }

    const lbDocs = await ContestParticipant.find({ contest_id: contestDoc._id })
      .populate('user_id', 'username full_name avatar_url rating')
      .sort({ score: -1, penalty_seconds: 1 })
      .limit(100)
      .lean();

    let isRegistered = false;
    if (req.user) {
      const reg = await ContestParticipant.findOne({
        contest_id: contestDoc._id,
        user_id: req.user.id,
      }).select('_id').lean();
      isRegistered = Boolean(reg);
    }

    return res.json({
      contest: { ...contest, status, is_registered: isRegistered },
      problems,
      leaderboard: lbDocs.map((row, idx) => ({
        rank: idx + 1,
        score: row.score,
        solved_count: row.solved_count,
        penalty_seconds: row.penalty_seconds,
        registered_at: row.registered_at,
        profiles: row.user_id
          ? {
              username: row.user_id.username,
              full_name: row.user_id.full_name,
              avatar_url: row.user_id.avatar_url,
              rating: row.user_id.rating,
            }
          : null,
      })),
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load contest details.', details: err.message });
  }
});

// POST /api/contests/:slug/register
router.post('/:slug/register', requireAuth, async (req, res) => {
  try {
    const contest = await Contest.findOne({ slug: req.params.slug, is_published: true }).lean();
    if (!contest) return res.status(404).json({ error: 'Contest not found.' });
    if (Date.now() > new Date(contest.end_time).getTime()) {
      return res.status(400).json({ error: 'Registration is closed because this contest has ended.' });
    }

    await ContestParticipant.updateOne(
      { contest_id: contest._id, user_id: req.user.id },
      { $setOnInsert: { score: 0, penalty_seconds: 0, solved_count: 0, registered_at: new Date() } },
      { upsert: true }
    );

    return res.json({ registered: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to register for contest.', details: err.message });
  }
});

export default router;
