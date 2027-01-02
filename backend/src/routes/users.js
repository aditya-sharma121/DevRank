import { Router } from 'express';
import { z } from 'zod';
import { isMongoConnected } from '../config/db.js';
import { User, Submission, UserBadge, UserProgress, Problem } from '../models/index.js';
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

// GET /api/users/me/dashboard — Real user statistics from MongoDB
router.get('/me/dashboard', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const [profileDoc, submissions, userBadges, progress, totalSubs, acceptedSubs, totalProblems] =
      await Promise.all([
        User.findById(userId),
        Submission.find({ user_id: userId })
          .populate('problem_id', 'slug title difficulty category')
          .sort({ created_at: -1 })
          .limit(30)
          .lean(),
        UserBadge.find({ user_id: userId })
          .populate('badge_id')
          .sort({ earned_at: -1 })
          .lean(),
        UserProgress.find({ user_id: userId })
          .populate('problem_id', 'difficulty category')
          .lean(),
        Submission.countDocuments({ user_id: userId }),
        Submission.countDocuments({ user_id: userId, status: 'Accepted' }),
        Problem.countDocuments({ is_published: true }),
      ]);

    const profile = profileDoc?.toJSON() || req.user;
    const categoryMap = {};
    for (const row of progress) {
      if (row.status === 'Solved' && row.problem_id?.category) {
        categoryMap[row.problem_id.category] = (categoryMap[row.problem_id.category] || 0) + 1;
      }
    }

    const acceptanceRate =
      totalSubs > 0 ? Number(((acceptedSubs / totalSubs) * 100).toFixed(1)) : 0;

    return res.json({
      profile,
      stats: {
        totalSolved: profile.solved_count || 0,
        easySolved: profile.easy_solved || 0,
        mediumSolved: profile.medium_solved || 0,
        hardSolved: profile.hard_solved || 0,
        totalSubmissions: totalSubs,
        acceptedSubmissions: acceptedSubs,
        acceptanceRate,
        currentStreak: profile.current_streak || 0,
        longestStreak: profile.longest_streak || 0,
        totalPoints: profile.total_points || 0,
        xp: profile.xp || 0,
        level: profile.level || 1,
        rating: profile.rating || 1200,
        totalProblems,
      },
      categoryBreakdown: Object.entries(categoryMap).map(([category, solved]) => ({
        category,
        solved,
      })),
      recentActivity: submissions.map((s) => ({
        id: String(s._id),
        status: s.status,
        language: s.language,
        runtime_ms: s.runtime_ms,
        created_at: s.created_at,
        problems: s.problem_id
          ? {
              slug: s.problem_id.slug,
              title: s.problem_id.title,
              difficulty: s.problem_id.difficulty,
              category: s.problem_id.category,
            }
          : null,
      })),
      badges: userBadges
        .filter((ub) => ub.badge_id)
        .map((ub) => {
          const { _id, __v, ...rest } = ub.badge_id;
          return { id: String(_id), ...rest, earned_at: ub.earned_at };
        }),
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load dashboard.', details: err.message });
  }
});

// PATCH /api/users/me — Update own profile settings (never role/points)
router.patch('/me', requireAuth, async (req, res) => {
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid profile fields.',
      details: parsed.error.flatten(),
    });
  }

  try {
    const updated = await User.findByIdAndUpdate(
      req.user.id,
      { $set: parsed.data },
      { new: true, runValidators: true }
    );
    return res.json({ profile: updated.toJSON() });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'That username is already taken.' });
    }
    return res.status(500).json({ error: 'Failed to update profile.', details: err.message });
  }
});

// GET /api/users/leaderboard?period=all|monthly|weekly|daily
router.get('/leaderboard', async (req, res) => {
  const period = String(req.query.period || 'all');

  if (!isMongoConnected()) {
    return res.json({ leaderboard: [], period, databaseConnected: false });
  }

  try {
    if (period === 'all') {
      const users = await User.find()
        .select('username full_name avatar_url total_points solved_count rating current_streak country level')
        .sort({ total_points: -1, solved_count: -1 })
        .limit(100);

      const leaderboard = users.map((u, idx) => ({ rank: idx + 1, ...u.toJSON() }));
      return res.json({ leaderboard, period, databaseConnected: true });
    }

    const windowMs =
      period === 'daily' ? 86400000 : period === 'weekly' ? 7 * 86400000 : 30 * 86400000;
    const since = new Date(Date.now() - windowMs);

    const subs = await Submission.find({ status: 'Accepted', created_at: { $gte: since } })
      .populate('problem_id', 'points')
      .populate('user_id', 'username full_name avatar_url rating country level')
      .lean();

    const userMap = new Map();
    for (const s of subs) {
      if (!s.user_id) continue;
      const uid = String(s.user_id._id);
      let entry = userMap.get(uid);
      if (!entry) {
        entry = {
          id: uid,
          username: s.user_id.username,
          full_name: s.user_id.full_name,
          avatar_url: s.user_id.avatar_url,
          rating: s.user_id.rating,
          country: s.user_id.country,
          level: s.user_id.level,
          total_points: 0,
          solvedSet: new Set(),
        };
        userMap.set(uid, entry);
      }
      const pid = String(s.problem_id?._id || '');
      if (pid && !entry.solvedSet.has(pid)) {
        entry.solvedSet.add(pid);
        entry.total_points += s.problem_id?.points || 10;
      }
    }

    const leaderboard = [...userMap.values()]
      .map(({ solvedSet, ...rest }) => ({ ...rest, solved_count: solvedSet.size }))
      .sort((a, b) => b.total_points - a.total_points || b.solved_count - a.solved_count)
      .map((row, idx) => ({ rank: idx + 1, ...row }));

    return res.json({ leaderboard, period, databaseConnected: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load leaderboard.', details: err.message });
  }
});

// GET /api/users/:username — Public profile
router.get('/:username', async (req, res) => {
  if (!isMongoConnected()) {
    return res.status(503).json({ error: 'Database not configured.' });
  }

  try {
    const profileDoc = await User.findOne({ username: req.params.username });
    if (!profileDoc) return res.status(404).json({ error: 'User not found.' });

    const [badges, recent] = await Promise.all([
      UserBadge.find({ user_id: profileDoc._id }).populate('badge_id').lean(),
      Submission.find({ user_id: profileDoc._id })
        .populate('problem_id', 'slug title difficulty')
        .sort({ created_at: -1 })
        .limit(15)
        .lean(),
    ]);

    return res.json({
      profile: profileDoc.toJSON(),
      badges: badges
        .filter((b) => b.badge_id)
        .map((b) => {
          const { _id, __v, ...rest } = b.badge_id;
          return { id: String(_id), ...rest, earned_at: b.earned_at };
        }),
      recentSubmissions: recent.map((s) => ({
        id: String(s._id),
        status: s.status,
        language: s.language,
        runtime_ms: s.runtime_ms,
        created_at: s.created_at,
        problems: s.problem_id
          ? { slug: s.problem_id.slug, title: s.problem_id.title, difficulty: s.problem_id.difficulty }
          : null,
      })),
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load profile.', details: err.message });
  }
});

export default router;
