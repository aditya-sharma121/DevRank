import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env, isJwtConfigured } from '../config/env.js';

const SALT_ROUNDS = 10;

export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
}

export async function comparePassword(plainPassword, hash) {
  return bcrypt.compare(plainPassword, hash);
}

export function signAccessToken(userId, role = 'user') {
  if (!isJwtConfigured()) {
    const err = new Error('JWT_SECRET is not configured on the server (minimum 16 characters required).');
    err.statusCode = 503;
    err.code = 'JWT_NOT_CONFIGURED';
    throw err;
  }
  return jwt.sign({ sub: String(userId), role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

export function verifyAccessToken(token) {
  if (!isJwtConfigured() || !token) return null;
  try {
    return jwt.verify(token, env.jwtSecret);
  } catch {
    return null;
  }
}
