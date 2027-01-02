import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { hashPassword, comparePassword } from '../src/utils/authTokens.js';
import { User } from '../src/models/User.js';

test('bcrypt password hashing and comparison works accurately', async () => {
  const hash = await hashPassword('DevRank#2027!');
  assert.notEqual(hash, 'DevRank#2027!');
  assert.equal(await comparePassword('DevRank#2027!', hash), true);
  assert.equal(await comparePassword('WrongPassword', hash), false);
});

test('User model toJSON strips password_hash and reset tokens', () => {
  const doc = new User({
    email: 'tester@example.com',
    password_hash: '$2a$10$secretHashValue',
    username: 'tester_01',
    role: 'user',
    reset_password_token_hash: 'secret-token',
    reset_password_expires: new Date(),
  });
  const json = doc.toJSON();
  assert.equal(json.username, 'tester_01');
  assert.equal(json.role, 'user');
  assert.ok(typeof json.id === 'string' && json.id.length > 0);
  assert.equal(json.password_hash, undefined);
  assert.equal(json.reset_password_token_hash, undefined);
  assert.equal(json.reset_password_expires, undefined);
  assert.equal(json._id, undefined);
});

test('User model defaults role to user (lowest privilege)', () => {
  const doc = new User({
    email: 'newuser@example.com',
    password_hash: '$2a$10$hash',
    username: 'newuser_01',
  });
  assert.equal(doc.role, 'user');
  assert.equal(doc.total_points, 0);
  assert.equal(doc.rating, 1200);
});

test('JWT payload sign/verify roundtrip', () => {
  const secret = 'unit-test-jwt-secret-key-at-least-32-bytes';
  const token = jwt.sign({ sub: '507f1f77bcf86cd799439011', role: 'user' }, secret, { expiresIn: '1h' });
  const decoded = jwt.verify(token, secret);
  assert.equal(decoded.sub, '507f1f77bcf86cd799439011');
  assert.equal(decoded.role, 'user');
});
