import { env, isJudge0Configured } from '../config/env.js';

/**
 * Standard Judge0 CE Language IDs
 * Reference: https://ce.judge0.com/languages/
 */
export const LANGUAGE_MAP = {
  python: { id: 71, name: 'Python (3.8.1)', monaco: 'python' },
  cpp: { id: 54, name: 'C++ (GCC 9.2.0)', monaco: 'cpp' },
  java: { id: 62, name: 'Java (OpenJDK 13.0.1)', monaco: 'java' },
  c: { id: 50, name: 'C (GCC 9.2.0)', monaco: 'c' },
};

const toBase64 = (str) => Buffer.from(String(str ?? ''), 'utf8').toString('base64');
const fromBase64 = (str) => (str ? Buffer.from(str, 'base64').toString('utf8') : '');

/**
 * Normalizes stdout for fair competitive-programming comparison:
 * - Converts CRLF to LF
 * - Strips trailing spaces on each line
 * - Strips leading/trailing blank lines
 */
export function normalizeOutput(output) {
  return String(output ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, ''))
    .join('\n')
    .trim();
}

export function mapJudge0Status(statusId, statusDesc = '') {
  switch (statusId) {
    case 3:
      return 'Accepted';
    case 4:
      return 'Wrong Answer';
    case 5:
      return 'Time Limit Exceeded';
    case 6:
      return 'Compilation Error';
    case 7:
    case 8:
    case 9:
    case 10:
    case 11:
    case 12:
      return 'Runtime Error';
    case 13:
    case 14:
    default:
      if (/memory/i.test(statusDesc)) return 'Memory Limit Exceeded';
      return 'Internal Error';
  }
}

const RETRYABLE_HTTP_STATUSES = new Set([502, 503, 504]);
const DEFAULT_MAX_RETRIES = 2;
const DEFAULT_RETRY_BASE_MS = 400;
const MAX_RETRY_DELAY_MS = 3000;

const defaultSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function computeRetryDelayMs(attempt, retryAfterHeader) {
  if (retryAfterHeader) {
    const seconds = Number.parseFloat(retryAfterHeader);
    if (Number.isFinite(seconds) && seconds > 0) {
      return Math.min(Math.round(seconds * 1000), MAX_RETRY_DELAY_MS);
    }
  }
  return Math.min(DEFAULT_RETRY_BASE_MS * 2 ** attempt, MAX_RETRY_DELAY_MS);
}

/**
 * Executes a single code snippet against Judge0 (NEVER on the local backend process).
 * Retries transient HTTP 502/503/504 responses with bounded backoff.
 */
export async function executeWithJudge0({
  language,
  sourceCode,
  stdin = '',
  expectedOutput = null,
  timeLimitSec = 2,
  memoryLimitKb = 262144,
  maxRetries = DEFAULT_MAX_RETRIES,
  fetchFn = fetch,
  sleepFn = defaultSleep,
}) {
  if (!isJudge0Configured()) {
    const err = new Error('Code execution service (Judge0) is not configured.');
    err.statusCode = 503;
    err.code = 'EXECUTION_SERVICE_UNAVAILABLE';
    throw err;
  }

  const lang = LANGUAGE_MAP[language];
  if (!lang) {
    const err = new Error(`Unsupported language: ${language}`);
    err.statusCode = 400;
    err.code = 'UNSUPPORTED_LANGUAGE';
    throw err;
  }

  const headers = { 'Content-Type': 'application/json' };
  if (env.judge0ApiKey) {
    if (env.judge0ApiHost) {
      headers['X-RapidAPI-Key'] = env.judge0ApiKey;
      headers['X-RapidAPI-Host'] = env.judge0ApiHost;
    } else {
      headers['X-Auth-Token'] = env.judge0ApiKey;
    }
  }

  const payload = {
    source_code: toBase64(sourceCode),
    language_id: lang.id,
    stdin: toBase64(stdin),
    cpu_time_limit: Math.min(Math.max(Number(timeLimitSec) || 2, 1), 10),
    wall_time_limit: Math.min(Math.max((Number(timeLimitSec) || 2) * 2, 2), 15),
    memory_limit: Math.min(Math.max(Number(memoryLimitKb) || 262144, 16384), 512000),
  };

  if (expectedOutput !== null && expectedOutput !== undefined) {
    payload.expected_output = toBase64(expectedOutput);
  }

  const totalAttempts = Math.max(0, maxRetries) + 1;
  let response = null;

  for (let attempt = 0; attempt < totalAttempts; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), env.executionTimeoutMs);

    try {
      response = await fetchFn(
        `${env.judge0ApiUrl}/submissions?base64_encoded=true&wait=true`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify(payload),
          signal: controller.signal,
        }
      );
    } catch (networkErr) {
      clearTimeout(timeout);
      const isAbort = networkErr.name === 'AbortError';
      if (!isAbort && attempt < maxRetries) {
        await sleepFn(computeRetryDelayMs(attempt, null));
        continue;
      }
      const err = new Error(
        isAbort
          ? 'Execution service timed out before returning a result.'
          : 'Unable to reach the Judge0 code execution service. Please check JUDGE0_API_URL or self-hosted instance availability.'
      );
      err.statusCode = 503;
      err.code = isAbort ? 'EXECUTION_TIMEOUT' : 'EXECUTION_SERVICE_UNAVAILABLE';
      throw err;
    } finally {
      clearTimeout(timeout);
    }

    if (response.ok) {
      break;
    }

    const canRetry = RETRYABLE_HTTP_STATUSES.has(response.status) && attempt < maxRetries;
    if (canRetry) {
      const retryAfter = response.headers?.get?.('retry-after') || null;
      await sleepFn(computeRetryDelayMs(attempt, retryAfter));
      continue;
    }

    const contentType = response.headers?.get?.('content-type') || '';
    const retryAfter = response.headers?.get?.('retry-after') || null;
    const bodyText = await response.text().catch(() => '');
    const isHtml = contentType.includes('text/html') || /^\s*<!doctype html/i.test(bodyText);
    const detail = isHtml
      ? 'Upstream execution service is temporarily unavailable.'
      : bodyText.replace(/\s+/g, ' ').trim().slice(0, 200);
    const retryHint = retryAfter ? ` Retry after ${retryAfter}s.` : '';
    const attemptsNote = totalAttempts > 1 && RETRYABLE_HTTP_STATUSES.has(response.status)
      ? ` (after ${attempt + 1} attempts)`
      : '';
    const err = new Error(
      `Judge0 execution service returned HTTP ${response.status}${attemptsNote}.${detail ? ` ${detail}` : ''}${retryHint} Configure a self-hosted Judge0 instance or RapidAPI Judge0 key in backend/.env for reliable execution.`
    );
    err.statusCode = 503;
    err.code = 'EXECUTION_SERVICE_ERROR';
    err.upstreamStatus = response.status;
    err.retryAfter = retryAfter ? Number.parseInt(retryAfter, 10) || null : null;
    err.attempts = attempt + 1;
    throw err;
  }

  let result;
  try {
    result = await response.json();
  } catch {
    const err = new Error('Judge0 execution service returned an invalid non-JSON response.');
    err.statusCode = 503;
    err.code = 'EXECUTION_SERVICE_ERROR';
    throw err;
  }
  const stdout = fromBase64(result.stdout);
  const stderr = fromBase64(result.stderr);
  const compileOutput = fromBase64(result.compile_output);
  const message = fromBase64(result.message);
  const statusId = result.status?.id ?? 13;
  const statusDesc = result.status?.description || 'Internal Error';

  let verdict = mapJudge0Status(statusId, statusDesc);

  // Use normalized comparison so trailing newlines/spaces don't falsely fail valid solutions
  if (expectedOutput !== null && expectedOutput !== undefined && statusId === 4) {
    if (normalizeOutput(stdout) === normalizeOutput(expectedOutput)) {
      verdict = 'Accepted';
    }
  }

  return {
    verdict,
    statusDescription: statusDesc,
    stdout,
    stderr,
    compileOutput,
    message,
    runtimeMs: result.time ? Math.round(Number(result.time) * 1000) : null,
    memoryKb: result.memory ? Number(result.memory) : null,
  };
}

/**
 * Runs a user's solution against all configured test cases (visible + hidden).
 * Hidden test case inputs/outputs are NEVER returned to the caller.
 */
export async function evaluateAgainstTestCases({
  language,
  sourceCode,
  testCases,
  timeLimitMs = 2000,
  memoryLimitKb = 262144,
}) {
  const timeLimitSec = Math.max(1, Math.ceil(timeLimitMs / 1000));
  let passedCount = 0;
  let maxRuntimeMs = 0;
  let maxMemoryKb = 0;
  let overallVerdict = 'Accepted';
  let compileOutput = '';
  let stderr = '';
  let stdout = '';
  let errorMessage = '';
  let failedTestIndex = null;
  const visibleResults = [];

  for (let i = 0; i < testCases.length; i += 1) {
    const tc = testCases[i];
    const exec = await executeWithJudge0({
      language,
      sourceCode,
      stdin: tc.input,
      expectedOutput: tc.expected_output,
      timeLimitSec,
      memoryLimitKb,
    });

    if (exec.runtimeMs !== null && exec.runtimeMs > maxRuntimeMs) {
      maxRuntimeMs = exec.runtimeMs;
    }
    if (exec.memoryKb !== null && exec.memoryKb > maxMemoryKb) {
      maxMemoryKb = exec.memoryKb;
    }

    const passed = exec.verdict === 'Accepted';
    if (passed) passedCount += 1;

    if (!tc.is_hidden) {
      visibleResults.push({
        index: i + 1,
        passed,
        verdict: exec.verdict,
        input: tc.input,
        expectedOutput: tc.expected_output,
        actualOutput: exec.stdout,
        runtimeMs: exec.runtimeMs,
      });
    }

    if (!passed && overallVerdict === 'Accepted') {
      overallVerdict = exec.verdict;
      failedTestIndex = i + 1;
      compileOutput = exec.compileOutput;
      stderr = exec.stderr;
      errorMessage = exec.message || '';
      if (!tc.is_hidden) {
        stdout = exec.stdout;
      }
      // Stop early on compilation error or fatal runtime error to save Judge0 quota
      if (exec.verdict === 'Compilation Error' || exec.verdict === 'Time Limit Exceeded') {
        break;
      }
    }
  }

  return {
    verdict: overallVerdict,
    passedCount,
    totalCount: testCases.length,
    runtimeMs: maxRuntimeMs || null,
    memoryKb: maxMemoryKb || null,
    stdout,
    stderr,
    compileOutput,
    errorMessage,
    failedTestIndex,
    visibleResults,
  };
}
