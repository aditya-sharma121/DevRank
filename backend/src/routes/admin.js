import { Router } from 'express';
import { z } from 'zod';
import { getSupabaseAdmin } from '../config/supabase.js';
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

const contestSchema = z.object({
  slug: z.string().min(2).max(120).regex(/^[a-z0-9-]+$/),
  title: z.string().min(3).max(160),
  description: z.string().optional().default(''),
  rules: z.string().optional().default(''),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced', 'Mixed']).default('Mixed'),
  start_time: z.string().datetime(),
  end_time: z.string().datetime(),
  is_published: z.boolean().optional().default(true),
});

// GET /api/admin/stats
router.get('/stats', async (_req, res) => {
  try {
    const supabase = getSupabaseAdmin();
    const [users, problems, submissions, contests, discussions] = await Promise.all([
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('problems').select('id', { count: 'exact', head: true }),
      supabase.from('submissions').select('id', { count: 'exact', head: true }),
      supabase.from('contests').select('id', { count: 'exact', head: true }),
      supabase.from('discussions').select('id', { count: 'exact', head: true }),
    ]);

    return res.json({
      stats: {
        users: users.count || 0,
        problems: problems.count || 0,
        submissions: submissions.count || 0,
        contests: contests.count || 0,
        discussions: discussions.count || 0,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load admin stats.', details: err.message });
  }
});

// PROBLEMS CRUD
router.get('/problems', async (_req, res) => {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('problems')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ problems: data || [] });
});

router.post('/problems', async (req, res) => {
  const parsed = problemSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid problem payload.', details: parsed.error.flatten() });

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('problems')
    .insert({ ...parsed.data, created_by: req.user.id })
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });
  return res.status(201).json({ problem: data });
});

router.patch('/problems/:id', async (req, res) => {
  const parsed = problemSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid problem update.', details: parsed.error.flatten() });

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('problems')
    .update(parsed.data)
    .eq('id', req.params.id)
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });
  return res.json({ problem: data });
});

router.delete('/problems/:id', async (req, res) => {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('problems').delete().eq('id', req.params.id);
  if (error) return res.status(400).json({ error: error.message });
  return res.json({ deleted: true });
});

// TEST CASES CRUD
router.get('/problems/:id/test-cases', async (req, res) => {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('test_cases')
    .select('*')
    .eq('problem_id', req.params.id)
    .order('order_index', { ascending: true });
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ testCases: data || [] });
});

router.post('/problems/:id/test-cases', async (req, res) => {
  const parsed = testCaseSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid test case.', details: parsed.error.flatten() });

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('test_cases')
    .insert({ ...parsed.data, problem_id: req.params.id })
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });
  return res.status(201).json({ testCase: data });
});

router.patch('/test-cases/:id', async (req, res) => {
  const parsed = testCaseSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid test case update.', details: parsed.error.flatten() });

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('test_cases')
    .update(parsed.data)
    .eq('id', req.params.id)
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });
  return res.json({ testCase: data });
});

router.delete('/test-cases/:id', async (req, res) => {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('test_cases').delete().eq('id', req.params.id);
  if (error) return res.status(400).json({ error: error.message });
  return res.json({ deleted: true });
});

// CONTESTS CRUD
router.post('/contests', async (req, res) => {
  const parsed = contestSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid contest.', details: parsed.error.flatten() });

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('contests')
    .insert({ ...parsed.data, created_by: req.user.id })
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });
  return res.status(201).json({ contest: data });
});

// USERS LIST
router.get('/users', async (_req, res) => {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, full_name, role, total_points, solved_count, rating, created_at')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ users: data || [] });
});

router.patch('/users/:id/role', async (req, res) => {
  const roleSchema = z.object({ role: z.enum(['user', 'admin']) });
  const parsed = roleSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid role.' });

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('profiles')
    .update({ role: parsed.data.role })
    .eq('id', req.params.id)
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });
  return res.json({ user: data });
});

export default router;
