import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeOutput, mapJudge0Status, LANGUAGE_MAP, executeWithJudge0 } from '../src/services/judge0Service.js';
import { allProblems } from '../src/data/problems.js';

test('normalizeOutput strips trailing spaces and CRLF line endings', () => {
  assert.equal(normalizeOutput('1 2 3  \r\n4 5\t\r\n'), '1 2 3\n4 5');
  assert.equal(normalizeOutput('\n  YES  \n\n'), 'YES');
});

test('mapJudge0Status maps standard verdicts accurately', () => {
  assert.equal(mapJudge0Status(3), 'Accepted');
  assert.equal(mapJudge0Status(4), 'Wrong Answer');
  assert.equal(mapJudge0Status(5), 'Time Limit Exceeded');
  assert.equal(mapJudge0Status(6), 'Compilation Error');
  assert.equal(mapJudge0Status(11), 'Runtime Error');
});

test('LANGUAGE_MAP defines valid Judge0 IDs for python, cpp, java, c', () => {
  assert.equal(LANGUAGE_MAP.python.id, 71);
  assert.equal(LANGUAGE_MAP.cpp.id, 54);
  assert.equal(LANGUAGE_MAP.java.id, 62);
  assert.equal(LANGUAGE_MAP.c.id, 50);
});

test('DevRank problem catalog has at least 30 original valid problems', () => {
  assert.ok(allProblems.length >= 30, `Expected >= 30 problems, got ${allProblems.length}`);
  const slugs = new Set();
  for (const p of allProblems) {
    assert.ok(p.slug && !slugs.has(p.slug), `Duplicate or missing slug: ${p.slug}`);
    slugs.add(p.slug);
    assert.ok(['Easy', 'Medium', 'Hard'].includes(p.difficulty));
    assert.ok(p.description.length > 20);
    assert.ok(p.test_cases.length >= 3, `${p.slug} needs >= 3 test cases`);
    assert.ok(p.test_cases.some((tc) => !tc.is_hidden), `${p.slug} needs visible test case`);
    assert.ok(p.test_cases.some((tc) => tc.is_hidden), `${p.slug} needs hidden test case`);
    assert.ok(p.starter_code.python && p.starter_code.cpp && p.starter_code.java && p.starter_code.c);
  }
});

test('executeWithJudge0 retries transient 502 and succeeds on recovery', async () => {
  let calls = 0;
  const mockFetch = async () => {
    calls += 1;
    if (calls === 1) {
      return new Response('<!DOCTYPE html>502 Bad Gateway', {
        status: 502,
        headers: { 'content-type': 'text/html', 'retry-after': '1' },
      });
    }
    return new Response(
      JSON.stringify({
        status: { id: 3, description: 'Accepted' },
        stdout: Buffer.from('Hello DevRank\n').toString('base64'),
        time: '0.12',
        memory: 12000,
      }),
      { status: 200, headers: { 'content-type': 'application/json' } }
    );
  };

  const res = await executeWithJudge0({
    language: 'java',
    sourceCode: 'public class Main {}',
    maxRetries: 2,
    fetchFn: mockFetch,
    sleepFn: async () => {},
  });

  assert.equal(calls, 2);
  assert.equal(res.verdict, 'Accepted');
  assert.equal(res.stdout.trim(), 'Hello DevRank');
});

test('executeWithJudge0 fails honestly after max retries on persistent 502', async () => {
  let calls = 0;
  const mockFetch = async () => {
    calls += 1;
    return new Response('<!DOCTYPE html>502', {
      status: 502,
      headers: { 'content-type': 'text/html', 'retry-after': '60' },
    });
  };

  await assert.rejects(
    () =>
      executeWithJudge0({
        language: 'java',
        sourceCode: 'public class Main {}',
        maxRetries: 2,
        fetchFn: mockFetch,
        sleepFn: async () => {},
      }),
    (err) => {
      assert.equal(err.statusCode, 503);
      assert.equal(err.code, 'EXECUTION_SERVICE_ERROR');
      assert.equal(err.upstreamStatus, 502);
      assert.equal(err.attempts, 3);
      assert.match(err.message, /after 3 attempts/);
      assert.doesNotMatch(err.message, /<!DOCTYPE html>/i);
      return true;
    }
  );
  assert.equal(calls, 3);
});

test('executeWithJudge0 does not retry non-retryable HTTP 400 errors', async () => {
  let calls = 0;
  const mockFetch = async () => {
    calls += 1;
    return new Response(JSON.stringify({ error: 'invalid payload' }), {
      status: 400,
      headers: { 'content-type': 'application/json' },
    });
  };

  await assert.rejects(
    () =>
      executeWithJudge0({
        language: 'java',
        sourceCode: 'public class Main {}',
        maxRetries: 2,
        fetchFn: mockFetch,
        sleepFn: async () => {},
      }),
    (err) => err.statusCode === 503 && err.attempts === 1
  );
  assert.equal(calls, 1);
});
