import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeOutput, mapJudge0Status, LANGUAGE_MAP } from '../src/services/judge0Service.js';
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
