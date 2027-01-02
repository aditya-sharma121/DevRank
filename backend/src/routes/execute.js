import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { isMongoConnected } from '../config/db.js';
import {
  Problem, TestCase, Submission, Contest, ContestProblem,
  ContestParticipant, ContestSubmission, isValidObjectId,
} from '../models/index.js';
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
  contestId: z.string().optional().nullable(),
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

    return res.json({ mode: 'run', ...result });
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

  if (!isMongoConnected()) {
    return res.status(503).json({
      error: 'Database is not connected. Submissions cannot be evaluated or stored.',
      code: 'MONGODB_NOT_CONNECTED',
    });
  }

  const { problemSlug, language, sourceCode, contestId } = parsed.data;
  const validContestId = contestId && isValidObjectId(contestId) ? contestId : null;

  try {
    const problem = await Problem.findOne({ slug: problemSlug, is_published: true });
    if (!problem) {
      return res.status(404).json({ error: 'Problem not found.' });
    }

    // Fetch ALL test cases (visible + hidden) server-side only
    const dbTests = await TestCase.find({ problem_id: problem._id })
      .sort({ order_index: 1 })
      .lean();

    const effectiveTests = dbTests.length
      ? dbTests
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

    const submission = await Submission.create({
      user_id: req.user.id,
      problem_id: problem._id,
      contest_id: validContestId,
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
    });

    const isAccepted = evaluation.verdict === 'Accepted';
    await Problem.findByIdAndUpdate(problem._id, {
      $inc: {
        total_submissions: 1,
        accepted_submissions: isAccepted ? 1 : 0,
      },
    });

    let gamification = null;
    if (isAccepted) {
      gamification = await recordAcceptedSolve({
        userId: req.user.id,
        problem,
        runtimeMs: evaluation.runtimeMs,
        language,
      });
    } else {
      await recordAttempt({ userId: req.user.id, problemId: problem._id });
    }

    // Contest scoring if submitted during an active contest
    if (validContestId) {
      const contest = await Contest.findById(validContestId).lean();
      const now = Date.now();
      if (
        contest &&
        now >= new Date(contest.start_time).getTime() &&
        now <= new Date(contest.end_time).getTime()
      ) {
        const [cp, prevAccepted] = await Promise.all([
          ContestProblem.findOne({ contest_id: validContestId, problem_id: problem._id }).lean(),
          ContestSubmission.findOne({
            contest_id: validContestId,
            user_id: req.user.id,
            problem_id: problem._id,
            is_accepted: true,
          }).lean(),
        ]);

        const pointsAwarded = isAccepted && !prevAccepted ? cp?.points || problem.points : 0;

        await ContestSubmission.create({
          contest_id: validContestId,
          user_id: req.user.id,
          problem_id: problem._id,
          submission_id: submission._id,
          points_awarded: pointsAwarded,
          is_accepted: isAccepted,
        });

        if (pointsAwarded > 0) {
          const penaltySec = Math.max(
            0,
            Math.floor((now - new Date(contest.start_time).getTime()) / 1000)
          );
          await ContestParticipant.findOneAndUpdate(
            { contest_id: validContestId, user_id: req.user.id },
            { $inc: { score: pointsAwarded, solved_count: 1, penalty_seconds: penaltySec } }
          );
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
