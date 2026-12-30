import { Router } from 'express';
import { z } from 'zod';
import { env, isSupabaseConfigured } from '../config/env.js';
import { getSupabaseAdmin } from '../config/supabase.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { codeExecutionLimiter } from '../middleware/rateLimiter.js';
import {
  LANGUAGE_MAP,
  executeWithJudge0,
  evaluateAgainstTestCases,
} from '../services/judge0Service.js';
import { recordAcceptedSolve, recordAttempt } from '../services/gamificationService.js';
import { allProblems } from '../data/problems.js';

const router = Router();

const runSchema = z.object({
  language: z.enum(['python', 'cpp', 'java', 'c']),
  sourceCode: z.string().min(1, 'Source code cannot be empty').max(env.maxSourceCodeBytes),
  stdin: z.string().max(env.maxCustomInputBytes).optional().default(''),
  problemSlug: z.string().optional(),
});

const submitSchema = z.object({
  problemSlug: z.string().min(1),
  language: z.enum(['python', 'cpp', 'java', 'c']),
  sourceCode: z.string().min(1, 'Source code cannot be empty').max(env.maxSourceCodeBytes),
  contestId: z.string().uuid().optional().nullable(),
});

// GET /api/execute/languages
router.get('/languages', (_req, res) => {
  res.json({
    languages: Object.entries(LANGUAGE_MAP).map(([key, info]) => ({
      key,
      name: info.name,
      monaco: info.monaco,
    })),
  });
});

// POST /api/execute/run — Executes user code with custom input via Judge0
router.post('/run', codeExecutionLimiter, optionalAuth, async (req, res) => {
  const parsed = runSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid execution request.',
      details: parsed.error.flatten(),
    });
  }

  const { language, sourceCode, stdin } = parsed.data;
  try {
    const result = await executeWithJudge0({
      language,
      sourceCode,
      stdin,
      timeLimitSec: 3,
      memoryLimitKb: 262144,
    });

    return res.json({
      mode: 'run',
      ...result,
    });
  } catch (err) {
    const status = err.statusCode || 503;
    return res.status(status).json({
      error: err.message || 'Code execution service unavailable.',
      code: err.code || 'EXECUTION_SERVICE_UNAVAILABLE',
    });
  }
});

// POST /api/execute/submit — Evaluates against ALL visible + hidden test cases
router.post('/submit', codeExecutionLimiter, requireAuth, async (req, res) => {
  const parsed = submitSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid submission request.',
      details: parsed.error.flatten(),
    });
  }

  if (!isSupabaseConfigured()) {
    return res.status(503).json({
      error: 'Database is not configured. Submissions cannot be evaluated or stored.',
      code: 'SUPABASE_NOT_CONFIGURED',
    });
  }

  const { problemSlug, language, sourceCode, contestId } = parsed.data;
  const supabase = getSupabaseAdmin();

  try {
    const { data: problem, error: probErr } = await supabase
      .from('problems')
      .select('*')
      .eq('slug', problemSlug)
      .eq('is_published', true)
      .maybeSingle();

    if (probErr) throw probErr;
    if (!problem) {
      return res.status(404).json({ error: 'Problem not found.' });
    }

    // Fetch ALL test cases (visible + hidden) server-side only
    const { data: testCases, error: tcErr } = await supabase
      .from('test_cases')
      .select('id, input, expected_output, is_hidden, order_index')
      .eq('problem_id', problem.id)
      .order('order_index', { ascending: true });

    if (tcErr) throw tcErr;

    // If admin hasn't populated DB test cases yet, refuse fake Accepted!
    const effectiveTests = testCases?.length
      ? testCases
      : allProblems.find((p) => p.slug === problemSlug)?.test_cases || [];

    if (!effectiveTests.length) {
      return res.status(422).json({
        error: 'This problem does not have test cases configured yet.',
        code: 'NO_TEST_CASES',
      });
    }

    // Evaluate strictly via Judge0 — NEVER executes locally, NEVER fakes Accepted
    const evaluation = await evaluateAgainstTestCases({
      language,
      sourceCode,
      testCases: effectiveTests,
      timeLimitMs: problem.time_limit_ms || 2000,
      memoryLimitKb: problem.memory_limit_kb || 262144,
    });

    // Save submission to database
    const { data: submission, error: subErr } = await supabase
      .from('submissions')
      .insert({
        user_id: req.user.id,
        problem_id: problem.id,
        contest_id: contestId || null,
        language,
        source_code: sourceCode,
        status: evaluation.verdict,
        passed_count: evaluation.passedCount,
        total_count: evaluation.totalCount,
        runtime_ms: evaluation.runtimeMs,
        memory_kb: evaluation.memoryKb,
        stdout: evaluation.stdout,
        stderr: evaluation.stderr,
        compile_output: evaluation.compileOutput,
        error_message: evaluation.errorMessage,
        failed_test_index: evaluation.failedTestIndex,
      })
      .select()
      .single();

    if (subErr) throw subErr;

    // Update real problem acceptance statistics
    const acceptedInc = evaluation.verdict === 'Accepted' ? 1 : 0;
    await supabase
      .from('problems')
      .update({
        total_submissions: (problem.total_submissions || 0) + 1,
        accepted_submissions: (problem.accepted_submissions || 0) + acceptedInc,
      })
      .eq('id', problem.id);

    // Update user progress & gamification strictly based on verdict
    let gamification = null;
    if (evaluation.verdict === 'Accepted') {
      gamification = await recordAcceptedSolve({
        supabase,
        userId: req.user.id,
        problem,
        runtimeMs: evaluation.runtimeMs,
        language,
      });
    } else {
      await recordAttempt({ supabase, userId: req.user.id, problemId: problem.id });
    }

    // If submitted inside an active contest, record contest submission
    if (contestId) {
      const { data: contest } = await supabase
        .from('contests')
        .select('id, start_time, end_time')
        .eq('id', contestId)
        .maybeSingle();

      const now = Date.now();
      if (
        contest &&
        now >= new Date(contest.start_time).getTime() &&
        now <= new Date(contest.end_time).getTime()
      ) {
        const { data: cp } = await supabase
          .from('contest_problems')
          .select('points')
          .eq('contest_id', contestId)
          .eq('problem_id', problem.id)
          .maybeSingle();

        const { data: prevAccepted } = await supabase
          .from('contest_submissions')
          .select('id')
          .eq('contest_id', contestId)
          .eq('user_id', req.user.id)
          .eq('problem_id', problem.id)
          .eq('is_accepted', true)
          .maybeSingle();

        const isAccepted = evaluation.verdict === 'Accepted';
        const pointsAwarded = isAccepted && !prevAccepted ? cp?.points || problem.points : 0;

        await supabase.from('contest_submissions').insert({
          contest_id: contestId,
          user_id: req.user.id,
          problem_id: problem.id,
          submission_id: submission.id,
          points_awarded: pointsAwarded,
          is_accepted: isAccepted,
        });

        if (pointsAwarded > 0) {
          const { data: participant } = await supabase
            .from('contest_participants')
            .select('*')
            .eq('contest_id', contestId)
            .eq('user_id', req.user.id)
            .maybeSingle();

          const penaltySec = Math.max(
            0,
            Math.floor((now - new Date(contest.start_time).getTime()) / 1000)
          );

          if (participant) {
            await supabase
              .from('contest_participants')
              .update({
                score: participant.score + pointsAwarded,
                solved_count: participant.solved_count + 1,
                penalty_seconds: participant.penalty_seconds + penaltySec,
              })
              .eq('id', participant.id);
          }
        }
      }
    }

    return res.json({
      submissionId: submission.id,
      verdict: evaluation.verdict,
      passedCount: evaluation.passedCount,
      totalCount: evaluation.totalCount,
      runtimeMs: evaluation.runtimeMs,
      memoryKb: evaluation.memoryKb,
      stdout: evaluation.stdout,
      stderr: evaluation.stderr,
      compileOutput: evaluation.compileOutput,
      errorMessage: evaluation.errorMessage,
      failedTestIndex: evaluation.failedTestIndex,
      visibleResults: evaluation.visibleResults,
      gamification,
    });
  } catch (err) {
    const status = err.statusCode || 500;
    return res.status(status).json({
      error: err.message || 'Submission evaluation failed.',
      code: err.code || 'INTERNAL_ERROR',
    });
  }
});

export default router;
