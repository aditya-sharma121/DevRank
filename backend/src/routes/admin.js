import { Router } from 'express';
import { z } from 'zod';
import {
  User, Problem, TestCase, Submission, Contest, Discussion, isValidObjectId,
} from '../models/index.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

// All admin routes strictly enforce server-side RBAC
router.use(requireAdmin);

const problemSchema = z.object({
  slug: z.string().min(2).max(120).regex(/^[a-z0-9-]+$/),
  title: z.string().min(3).max(160),
  description: z.string().min(10),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']),
  category: z.string().min(2).max(64),
  tags: z.array(z.string()).optional().default([]),
  input_format: z.string().optional().default(''),
  output_format: z.string().optional().default(''),
  constraints: z.string().optional().default(''),
  examples: z.array(z.any()).optional().default([]),
  starter_code: z.record(z.string()).optional().default({}),
  time_limit_ms: z.number().int().min(500).max(10000).optional().default(2000),
  memory_limit_kb: z.number().int().min(16384).max(524288).optional().default(262144),
  points: z.number().int().min(1).max(500).optional().default(10),
  is_published: z.boolean().optional().default(true),
});

const testCaseSchema = z.object({
  input: z.string(),
  expected_output: z.string(),
  is_hidden: z.boolean().default(false),
  explanation: z.string().optional().default(''),
  order_index: z.number().int().min(0).optional().default(0),
});

const contestSchema = z
  .object({
    slug: z.string().min(2).max(120).regex(/^[a-z0-9-]+$/),
    title: z.string().min(3).max(160),
    description: z.string().optional().default(''),
    rules: z.string().optional().default(''),
    difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced', 'Mixed']).default('Mixed'),
    start_time: z.string().datetime(),
    end_time: z.string().datetime(),
    is_published: z.boolean().optional().default(true),
  })
  .refine((data) => new Date(data.end_time).getTime() > new Date(data.start_time).getTime(), {
    message: 'Contest end_time must be after start_time.',
    path: ['end_time'],
  });

// GET /api/admin/stats
router.get('/stats', async (_req, res) => {
  try {
    const [users, problems, submissions, contests, discussions] = await Promise.all([
      User.countDocuments(),
      Problem.countDocuments(),
      Submission.countDocuments(),
      Contest.countDocuments(),
      Discussion.countDocuments(),
    ]);
    return res.json({ stats: { users, problems, submissions, contests, discussions } });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load admin stats.', details: err.message });
  }
});

// PROBLEMS CRUD
router.get('/problems', async (_req, res) => {
  try {
    const docs = await Problem.find().sort({ created_at: -1 });
    return res.json({ problems: docs.map((d) => d.toJSON()) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/problems', async (req, res) => {
  const parsed = problemSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid problem payload.', details: parsed.error.flatten() });

  try {
    const doc = await Problem.create({ ...parsed.data, created_by: req.user.id });
    return res.status(201).json({ problem: doc.toJSON() });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'A problem with this slug already exists.' });
    return res.status(400).json({ error: err.message });
  }
});

router.patch('/problems/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid problem ID.' });
  const parsed = problemSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid problem update.', details: parsed.error.flatten() });

  try {
    const doc = await Problem.findByIdAndUpdate(req.params.id, { $set: parsed.data }, { new: true });
    if (!doc) return res.status(404).json({ error: 'Problem not found.' });
    return res.json({ problem: doc.toJSON() });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

router.delete('/problems/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid problem ID.' });
  try {
    await TestCase.deleteMany({ problem_id: req.params.id });
    const deleted = await Problem.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Problem not found.' });
    return res.json({ deleted: true });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

// TEST CASES CRUD
router.get('/problems/:id/test-cases', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid problem ID.' });
  try {
    const docs = await TestCase.find({ problem_id: req.params.id }).sort({ order_index: 1 });
    return res.json({ testCases: docs.map((d) => d.toJSON()) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/problems/:id/test-cases', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid problem ID.' });
  const parsed = testCaseSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid test case.', details: parsed.error.flatten() });

  try {
    const doc = await TestCase.create({ ...parsed.data, problem_id: req.params.id });
    return res.status(201).json({ testCase: doc.toJSON() });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

router.patch('/test-cases/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid test case ID.' });
  const parsed = testCaseSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid test case update.', details: parsed.error.flatten() });

  try {
    const doc = await TestCase.findByIdAndUpdate(req.params.id, { $set: parsed.data }, { new: true });
    if (!doc) return res.status(404).json({ error: 'Test case not found.' });
    return res.json({ testCase: doc.toJSON() });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

router.delete('/test-cases/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid test case ID.' });
  try {
    await TestCase.findByIdAndDelete(req.params.id);
    return res.json({ deleted: true });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

// CONTESTS
router.post('/contests', async (req, res) => {
  const parsed = contestSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid contest.', details: parsed.error.flatten() });

  try {
    const doc = await Contest.create({
      ...parsed.data,
      start_time: new Date(parsed.data.start_time),
      end_time: new Date(parsed.data.end_time),
      created_by: req.user.id,
    });
    return res.status(201).json({ contest: doc.toJSON() });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'A contest with this slug already exists.' });
    return res.status(400).json({ error: err.message });
  }
});

// USERS
router.get('/users', async (_req, res) => {
  try {
    const docs = await User.find()
      .select('username full_name role total_points solved_count rating created_at')
      .sort({ created_at: -1 })
      .limit(100);
    return res.json({ users: docs.map((d) => d.toJSON()) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.patch('/users/:id/role', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid user ID.' });
  const parsed = z.object({ role: z.enum(['user', 'admin']) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid role.' });

  try {
    const doc = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { role: parsed.data.role } },
      { new: true }
    );
    if (!doc) return res.status(404).json({ error: 'User not found.' });
    return res.json({ user: doc.toJSON() });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

export default router;
