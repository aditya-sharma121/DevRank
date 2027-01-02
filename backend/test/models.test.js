import test from 'node:test';
import assert from 'node:assert/strict';
import {
  Problem, TestCase, Submission, Contest, Discussion, Comment, Vote, UserProgress, isValidObjectId,
} from '../src/models/index.js';

test('isValidObjectId accepts valid 24-hex ObjectIds and rejects invalid strings', () => {
  assert.equal(isValidObjectId('507f1f77bcf86cd799439011'), true);
  assert.equal(isValidObjectId('not-an-object-id'), false);
  assert.equal(isValidObjectId(''), false);
});

test('Problem model validates difficulty enum and transforms _id to id', () => {
  const valid = new Problem({
    slug: 'sample-test',
    title: 'Sample Test Problem',
    description: 'Find the answer.',
    difficulty: 'Medium',
    category: 'Arrays',
  });
  assert.equal(valid.validateSync(), undefined);
  const json = valid.toJSON();
  assert.ok(typeof json.id === 'string');
  assert.equal(json._id, undefined);
  assert.equal(json.total_submissions, 0);
  assert.equal(json.accepted_submissions, 0);

  const invalid = new Problem({
    slug: 'bad-diff',
    title: 'Bad Difficulty',
    description: 'Invalid difficulty test.',
    difficulty: 'Impossible',
    category: 'Arrays',
  });
  assert.ok(invalid.validateSync()?.errors?.difficulty);
});

test('TestCase defaults is_hidden to false and stores order_index', () => {
  const tc = new TestCase({
    problem_id: '507f1f77bcf86cd799439011',
    input: '1 2',
    expected_output: '3',
  });
  assert.equal(tc.validateSync(), undefined);
  assert.equal(tc.is_hidden, false);
  assert.equal(tc.order_index, 0);
});

test('Submission rejects unsupported language or status', () => {
  const bad = new Submission({
    user_id: '507f1f77bcf86cd799439011',
    problem_id: '507f1f77bcf86cd799439012',
    language: 'ruby',
    source_code: 'puts 1',
    status: 'Accepted',
  });
  assert.ok(bad.validateSync()?.errors?.language);
});

test('Vote enforces value enum (-1 or 1)', () => {
  const bad = new Vote({
    user_id: '507f1f77bcf86cd799439011',
    target_type: 'discussion',
    target_id: '507f1f77bcf86cd799439012',
    value: 5,
  });
  assert.ok(bad.validateSync()?.errors?.value);
});

test('UserProgress, Contest, Discussion, Comment instantiate cleanly', () => {
  const prog = new UserProgress({
    user_id: '507f1f77bcf86cd799439011',
    problem_id: '507f1f77bcf86cd799439012',
    status: 'Attempted',
  });
  assert.equal(prog.validateSync(), undefined);

  const contest = new Contest({
    slug: 'weekly-1',
    title: 'Weekly Contest 1',
    start_time: new Date('2027-01-10T10:00:00Z'),
    end_time: new Date('2027-01-10T12:00:00Z'),
  });
  assert.equal(contest.validateSync(), undefined);

  const disc = new Discussion({
    user_id: '507f1f77bcf86cd799439011',
    title: 'Best approach?',
    content: 'How to solve in O(n)?',
  });
  assert.equal(disc.validateSync(), undefined);

  const comment = new Comment({
    discussion_id: disc._id,
    user_id: '507f1f77bcf86cd799439011',
    content: 'Use a hash map!',
  });
  assert.equal(comment.validateSync(), undefined);
});
