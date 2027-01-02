import { Router } from 'express';
import { Submission, isValidObjectId } from '../models/index.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// GET /api/submissions — Current user's submission history
router.get('/', requireAuth, async (req, res) => {
  const { problemSlug, status, language, limit = '50' } = req.query;
  const maxLimit = Math.min(Math.max(Number.parseInt(limit, 10) || 50, 1), 100);

  try {
    const filter = { user_id: req.user.id };
    if (status && status !== 'All') filter.status = status;
    if (language && language !== 'All') filter.language = language;

    const docs = await Submission.find(filter)
      .select('problem_id language status passed_count total_count runtime_ms memory_kb failed_test_index created_at')
      .populate('problem_id', 'slug title difficulty')
      .sort({ created_at: -1 })
      .limit(maxLimit)
      .lean();

    let submissions = docs.map((s) => ({
      id: String(s._id),
      language: s.language,
      status: s.status,
      passed_count: s.passed_count,
      total_count: s.total_count,
      runtime_ms: s.runtime_ms,
      memory_kb: s.memory_kb,
      failed_test_index: s.failed_test_index,
      created_at: s.created_at,
      problems: s.problem_id
        ? { slug: s.problem_id.slug, title: s.problem_id.title, difficulty: s.problem_id.difficulty }
        : null,
    }));

    if (problemSlug) {
      submissions = submissions.filter((s) => s.problems?.slug === problemSlug);
    }

    return res.json({ submissions });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load submissions.', details: err.message });
  }
});

// GET /api/submissions/:id — Single submission detail (owner or admin)
router.get('/:id', requireAuth, async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid submission ID.' });
  }

  try {
    const doc = await Submission.findById(req.params.id)
      .populate('problem_id', 'slug title difficulty');

    if (!doc) return res.status(404).json({ error: 'Submission not found.' });

    if (String(doc.user_id) !== req.user.id && req.profile?.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden.' });
    }

    const json = doc.toJSON();
    return res.json({
      submission: {
        ...json,
        problems: doc.problem_id
          ? { slug: doc.problem_id.slug, title: doc.problem_id.title, difficulty: doc.problem_id.difficulty }
          : null,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch submission.', details: err.message });
  }
});

export default router;
