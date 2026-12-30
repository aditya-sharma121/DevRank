import { Router } from 'express';
import { z } from 'zod';
import { getSupabaseAdmin } from '../config/supabase.js';
import { isSupabaseConfigured } from '../config/env.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const router = Router();

const createDiscussionSchema = z.object({
  title: z.string().min(3).max(200),
  content: z.string().min(5).max(10000),
  category: z.enum(['Question', 'Solution', 'Tip', 'General', 'Bug Report']).default('General'),
  problemSlug: z.string().optional().nullable(),
  language: z.enum(['python', 'cpp', 'java', 'c']).optional().nullable(),
  tags: z.array(z.string().max(24)).max(5).optional().default([]),
});

const createCommentSchema = z.object({
  content: z.string().min(1).max(4000),
  parentId: z.string().uuid().optional().nullable(),
});

const voteSchema = z.object({
  targetType: z.enum(['discussion', 'comment']),
  targetId: z.string().uuid(),
  value: z.union([z.literal(1), z.literal(-1)]),
});

// GET /api/discussions
router.get('/', optionalAuth, async (req, res) => {
  if (!isSupabaseConfigured()) {
    return res.json({ discussions: [], databaseConnected: false });
  }

  const { problemSlug, category, sort = 'recent' } = req.query;
  try {
    const supabase = getSupabaseAdmin();
    let query = supabase
      .from('discussions')
      .select('id, title, content, category, tags, language, upvotes_count, comments_count, is_pinned, is_locked, created_at, profiles(username, avatar_url, level), problems(slug, title)');

    if (category && category !== 'All') query = query.eq('category', category);
    if (sort === 'votes') {
      query = query.order('is_pinned', { ascending: false }).order('upvotes_count', { ascending: false });
    } else if (sort === 'comments') {
      query = query.order('is_pinned', { ascending: false }).order('comments_count', { ascending: false });
    } else {
      query = query.order('is_pinned', { ascending: false }).order('created_at', { ascending: false });
    }

    const { data, error } = await query.limit(100);
    if (error) throw error;

    let discussions = data || [];
    if (problemSlug) {
      discussions = discussions.filter((d) => d.problems?.slug === problemSlug);
    }

    return res.json({ discussions, databaseConnected: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load discussions.', details: err.message });
  }
});

// GET /api/discussions/:id
router.get('/:id', optionalAuth, async (req, res) => {
  if (!isSupabaseConfigured()) {
    return res.status(503).json({ error: 'Database not configured.' });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data: discussion, error } = await supabase
      .from('discussions')
      .select('*, profiles(username, avatar_url, level), problems(slug, title)')
      .eq('id', req.params.id)
      .maybeSingle();

    if (error) throw error;
    if (!discussion) return res.status(404).json({ error: 'Discussion not found.' });

    const { data: comments } = await supabase
      .from('comments')
      .select('id, discussion_id, parent_id, content, upvotes_count, is_deleted, created_at, user_id, profiles(username, avatar_url, level)')
      .eq('discussion_id', discussion.id)
      .order('created_at', { ascending: true });

    return res.json({ discussion, comments: comments || [] });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch discussion.', details: err.message });
  }
});

// POST /api/discussions
router.post('/', requireAuth, async (req, res) => {
  const parsed = createDiscussionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid discussion post.', details: parsed.error.flatten() });
  }

  try {
    const supabase = getSupabaseAdmin();
    let problemId = null;
    if (parsed.data.problemSlug) {
      const { data: p } = await supabase
        .from('problems')
        .select('id')
        .eq('slug', parsed.data.problemSlug)
        .maybeSingle();
      problemId = p?.id || null;
    }

    const { data, error } = await supabase
      .from('discussions')
      .insert({
        user_id: req.user.id,
        problem_id: problemId,
        title: parsed.data.title,
        content: parsed.data.content,
        category: parsed.data.category,
        language: parsed.data.language || null,
        tags: parsed.data.tags,
      })
      .select('*, profiles(username, avatar_url, level), problems(slug, title)')
      .single();

    if (error) throw error;
    return res.status(201).json({ discussion: data });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create discussion.', details: err.message });
  }
});

// POST /api/discussions/:id/comments
router.post('/:id/comments', requireAuth, async (req, res) => {
  const parsed = createCommentSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid comment.', details: parsed.error.flatten() });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data: discussion } = await supabase
      .from('discussions')
      .select('id, is_locked')
      .eq('id', req.params.id)
      .maybeSingle();

    if (!discussion) return res.status(404).json({ error: 'Discussion not found.' });
    if (discussion.is_locked && req.profile?.role !== 'admin') {
      return res.status(403).json({ error: 'This discussion is locked.' });
    }

    const { data, error } = await supabase
      .from('comments')
      .insert({
        discussion_id: discussion.id,
        user_id: req.user.id,
        parent_id: parsed.data.parentId || null,
        content: parsed.data.content,
      })
      .select('*, profiles(username, avatar_url, level)')
      .single();

    if (error) throw error;
    return res.status(201).json({ comment: data });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to post comment.', details: err.message });
  }
});

// POST /api/discussions/vote
router.post('/vote', requireAuth, async (req, res) => {
  const parsed = voteSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid vote payload.' });
  }

  const { targetType, targetId, value } = parsed.data;
  const table = targetType === 'discussion' ? 'discussions' : 'comments';

  try {
    const supabase = getSupabaseAdmin();
    const { data: existing } = await supabase
      .from('votes')
      .select('*')
      .eq('user_id', req.user.id)
      .eq('target_type', targetType)
      .eq('target_id', targetId)
      .maybeSingle();

    if (existing && existing.value === value) {
      await supabase.from('votes').delete().eq('id', existing.id);
    } else if (existing) {
      await supabase.from('votes').update({ value }).eq('id', existing.id);
    } else {
      await supabase.from('votes').insert({
        user_id: req.user.id,
        target_type: targetType,
        target_id: targetId,
        value,
      });
    }

    const { data: allVotes } = await supabase
      .from('votes')
      .select('value')
      .eq('target_type', targetType)
      .eq('target_id', targetId);

    const score = (allVotes || []).reduce((sum, v) => sum + v.value, 0);
    await supabase.from(table).update({ upvotes_count: score }).eq('id', targetId);

    return res.json({ upvotes_count: score });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to register vote.', details: err.message });
  }
});

// DELETE /api/discussions/:id
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const supabase = getSupabaseAdmin();
    const { data: existing } = await supabase
      .from('discussions')
      .select('user_id')
      .eq('id', req.params.id)
      .maybeSingle();

    if (!existing) return res.status(404).json({ error: 'Discussion not found.' });
    if (existing.user_id !== req.user.id && req.profile?.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden.' });
    }

    await supabase.from('discussions').delete().eq('id', req.params.id);
    return res.json({ deleted: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete discussion.', details: err.message });
  }
});

export default router;
