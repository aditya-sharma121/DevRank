import { Router } from 'express';
import { z } from 'zod';
import { isMongoConnected } from '../config/db.js';
import { Discussion, Comment, Vote, Problem, isValidObjectId } from '../models/index.js';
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
  parentId: z.string().optional().nullable(),
});

const voteSchema = z.object({
  targetType: z.enum(['discussion', 'comment']),
  targetId: z.string().min(1),
  value: z.union([z.literal(1), z.literal(-1)]),
});

const formatDiscussion = (d) => ({
  id: String(d._id),
  title: d.title,
  content: d.content,
  category: d.category,
  tags: d.tags || [],
  language: d.language,
  upvotes_count: d.upvotes_count || 0,
  comments_count: d.comments_count || 0,
  is_pinned: Boolean(d.is_pinned),
  is_locked: Boolean(d.is_locked),
  created_at: d.created_at,
  profiles: d.user_id
    ? { username: d.user_id.username, avatar_url: d.user_id.avatar_url, level: d.user_id.level }
    : null,
  problems: d.problem_id ? { slug: d.problem_id.slug, title: d.problem_id.title } : null,
});

// GET /api/discussions
router.get('/', optionalAuth, async (req, res) => {
  if (!isMongoConnected()) {
    return res.json({ discussions: [], databaseConnected: false });
  }

  const { problemSlug, category, sort = 'recent' } = req.query;
  try {
    const filter = {};
    if (category && category !== 'All') filter.category = category;

    let sortObj = { is_pinned: -1, created_at: -1 };
    if (sort === 'votes') sortObj = { is_pinned: -1, upvotes_count: -1 };
    else if (sort === 'comments') sortObj = { is_pinned: -1, comments_count: -1 };

    const docs = await Discussion.find(filter)
      .populate('user_id', 'username avatar_url level')
      .populate('problem_id', 'slug title')
      .sort(sortObj)
      .limit(100)
      .lean();

    let discussions = docs.map(formatDiscussion);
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
  if (!isMongoConnected()) return res.status(503).json({ error: 'Database not configured.' });
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid discussion ID.' });

  try {
    const doc = await Discussion.findById(req.params.id)
      .populate('user_id', 'username avatar_url level')
      .populate('problem_id', 'slug title')
      .lean();

    if (!doc) return res.status(404).json({ error: 'Discussion not found.' });

    const commentDocs = await Comment.find({ discussion_id: doc._id })
      .populate('user_id', 'username avatar_url level')
      .sort({ created_at: 1 })
      .lean();

    return res.json({
      discussion: formatDiscussion(doc),
      comments: commentDocs.map((c) => ({
        id: String(c._id),
        discussion_id: String(c.discussion_id),
        parent_id: c.parent_id ? String(c.parent_id) : null,
        content: c.content,
        upvotes_count: c.upvotes_count || 0,
        is_deleted: Boolean(c.is_deleted),
        created_at: c.created_at,
        profiles: c.user_id
          ? { username: c.user_id.username, avatar_url: c.user_id.avatar_url, level: c.user_id.level }
          : null,
      })),
    });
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
    let problemId = null;
    if (parsed.data.problemSlug) {
      const p = await Problem.findOne({ slug: parsed.data.problemSlug }).select('_id').lean();
      problemId = p?._id || null;
    }

    const created = await Discussion.create({
      user_id: req.user.id,
      problem_id: problemId,
      title: parsed.data.title,
      content: parsed.data.content,
      category: parsed.data.category,
      language: parsed.data.language || null,
      tags: parsed.data.tags,
    });

    const populated = await Discussion.findById(created._id)
      .populate('user_id', 'username avatar_url level')
      .populate('problem_id', 'slug title')
      .lean();

    return res.status(201).json({ discussion: formatDiscussion(populated) });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create discussion.', details: err.message });
  }
});

// POST /api/discussions/:id/comments
router.post('/:id/comments', requireAuth, async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid discussion ID.' });

  const parsed = createCommentSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid comment.', details: parsed.error.flatten() });
  }

  try {
    const discussion = await Discussion.findById(req.params.id);
    if (!discussion) return res.status(404).json({ error: 'Discussion not found.' });
    if (discussion.is_locked && req.profile?.role !== 'admin') {
      return res.status(403).json({ error: 'This discussion is locked.' });
    }

    const comment = await Comment.create({
      discussion_id: discussion._id,
      user_id: req.user.id,
      parent_id: parsed.data.parentId && isValidObjectId(parsed.data.parentId) ? parsed.data.parentId : null,
      content: parsed.data.content,
    });

    await Discussion.findByIdAndUpdate(discussion._id, { $inc: { comments_count: 1 } });

    const populated = await Comment.findById(comment._id)
      .populate('user_id', 'username avatar_url level')
      .lean();

    return res.status(201).json({
      comment: {
        id: String(populated._id),
        discussion_id: String(populated.discussion_id),
        parent_id: populated.parent_id ? String(populated.parent_id) : null,
        content: populated.content,
        upvotes_count: populated.upvotes_count || 0,
        is_deleted: false,
        created_at: populated.created_at,
        profiles: populated.user_id
          ? { username: populated.user_id.username, avatar_url: populated.user_id.avatar_url, level: populated.user_id.level }
          : null,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to post comment.', details: err.message });
  }
});

// POST /api/discussions/vote
router.post('/vote', requireAuth, async (req, res) => {
  const parsed = voteSchema.safeParse(req.body);
  if (!parsed.success || !isValidObjectId(parsed.data.targetId)) {
    return res.status(400).json({ error: 'Invalid vote payload.' });
  }

  const { targetType, targetId, value } = parsed.data;
  const Model = targetType === 'discussion' ? Discussion : Comment;

  try {
    const existing = await Vote.findOne({
      user_id: req.user.id,
      target_type: targetType,
      target_id: targetId,
    });

    if (existing && existing.value === value) {
      await existing.deleteOne();
    } else if (existing) {
      existing.value = value;
      await existing.save();
    } else {
      await Vote.create({
        user_id: req.user.id,
        target_type: targetType,
        target_id: targetId,
        value,
      });
    }

    const allVotes = await Vote.find({ target_type: targetType, target_id: targetId }).select('value').lean();
    const score = allVotes.reduce((sum, v) => sum + v.value, 0);
    await Model.findByIdAndUpdate(targetId, { upvotes_count: score });

    return res.json({ upvotes_count: score });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to register vote.', details: err.message });
  }
});

// DELETE /api/discussions/:id
router.delete('/:id', requireAuth, async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid discussion ID.' });

  try {
    const existing = await Discussion.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Discussion not found.' });
    if (String(existing.user_id) !== req.user.id && req.profile?.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden.' });
    }

    const commentDocs = await Comment.find({ discussion_id: existing._id }).select('_id').lean();
    const commentIds = commentDocs.map((c) => c._id);

    await Promise.all([
      Vote.deleteMany({ target_type: 'discussion', target_id: existing._id }),
      commentIds.length ? Vote.deleteMany({ target_type: 'comment', target_id: { $in: commentIds } }) : Promise.resolve(),
      Comment.deleteMany({ discussion_id: existing._id }),
      existing.deleteOne(),
    ]);
    return res.json({ deleted: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete discussion.', details: err.message });
  }
});

export default router;
