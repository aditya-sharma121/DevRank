import { Router } from 'express';
import { getSupabaseAdmin } from '../config/supabase.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// GET /api/submissions — Current user's submission history
router.get('/', requireAuth, async (req, res) => {
  const { problemSlug, status, language, limit = '50' } = req.query;
  const maxLimit = Math.min(Math.max(Number.parseInt(limit, 10) || 50, 1), 100);

  try {
    const supabase = getSupabaseAdmin();
    let query = supabase
      .from('submissions')
      .select('id, problem_id, language, status, passed_count, total_count, runtime_ms, memory_kb, failed_test_index, created_at, problems(slug, title, difficulty)')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })
      .limit(maxLimit);

    if (status && status !== 'All') query = query.eq('status', status);
    if (language && language !== 'All') query = query.eq('language', language);

    const { data, error } = await query;
    if (error) throw error;

    let submissions = data || [];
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
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('submissions')
      .select('*, problems(slug, title, difficulty)')
      .eq('id', req.params.id)
      .maybeSingle();

    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'Submission not found.' });

    if (data.user_id !== req.user.id && req.profile?.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden.' });
    }

    return res.json({ submission: data });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch submission.', details: err.message });
  }
});

export default router;
