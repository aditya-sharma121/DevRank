import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { isMongoConnected } from '../config/db.js';
import { isJwtConfigured } from '../config/env.js';
import { User } from '../models/index.js';
import { requireAuth } from '../middleware/auth.js';
import { hashPassword, comparePassword, signAccessToken } from '../utils/authTokens.js';

const router = Router();

const registerSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.').max(128),
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters.')
    .max(32)
    .regex(/^[a-zA-Z0-9_]+$/, 'Username may only contain letters, numbers, and underscores.'),
  fullName: z.string().trim().max(100).optional().default(''),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1, 'Password is required.'),
});

const forgotSchema = z.object({
  email: z.string().trim().email(),
});

// POST /api/auth/register — Never allows clients to set role:'admin'
router.post('/register', async (req, res) => {
  if (!isMongoConnected()) {
    return res.status(503).json({
      error: 'Database service (MongoDB) is not connected. Set MONGODB_URI in backend/.env.',
      code: 'MONGODB_NOT_CONNECTED',
    });
  }
  if (!isJwtConfigured()) {
    return res.status(503).json({
      error: 'JWT_SECRET is not configured on the server.',
      code: 'JWT_NOT_CONFIGURED',
    });
  }

  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid registration data.',
      details: parsed.error.flatten(),
    });
  }

  const { email, password, username, fullName } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  try {
    const escapedUsername = username.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const existing = await User.findOne({
      $or: [
        { email: normalizedEmail },
        { username: new RegExp(`^${escapedUsername}$`, 'i') },
      ],
    }).lean();

    if (existing) {
      const conflictField = existing.email === normalizedEmail ? 'email' : 'username';
      return res.status(409).json({
        error: `That ${conflictField} is already registered.`,
      });
    }

    const password_hash = await hashPassword(password);
    const user = await User.create({
      email: normalizedEmail,
      password_hash,
      username,
      full_name: fullName || '',
      role: 'user', // Strictly enforce lowest privilege on signup
    });

    const token = signAccessToken(user.id, user.role);
    return res.status(201).json({
      token,
      user: user.toJSON(),
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Email or username is already registered.' });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    console.error('[Auth Register Error]', err.message);
    return res.status(500).json({ error: 'Registration failed.', details: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  if (!isMongoConnected()) {
    return res.status(503).json({
      error: 'Database service (MongoDB) is not connected. Set MONGODB_URI in backend/.env.',
      code: 'MONGODB_NOT_CONNECTED',
    });
  }
  if (!isJwtConfigured()) {
    return res.status(503).json({
      error: 'JWT_SECRET is not configured on the server.',
      code: 'JWT_NOT_CONFIGURED',
    });
  }

  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please provide a valid email and password.' });
  }

  const normalizedEmail = parsed.data.email.toLowerCase();
  try {
    const user = await User.findOne({ email: normalizedEmail }).select('+password_hash');
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await comparePassword(parsed.data.password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signAccessToken(user.id, user.role);
    return res.json({
      token,
      user: user.toJSON(),
    });
  } catch (err) {
    return res.status(500).json({ error: 'Login failed.', details: err.message });
  }
});

// POST /api/auth/logout
router.post('/logout', (_req, res) => {
  return res.json({ ok: true, message: 'Logged out. Clear your stored session token.' });
});

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  return res.json({ user: req.user });
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  if (!isMongoConnected()) {
    return res.status(503).json({
      error: 'Database service (MongoDB) is not connected.',
      code: 'MONGODB_NOT_CONNECTED',
    });
  }

  const parsed = forgotSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  try {
    const user = await User.findOne({ email: parsed.data.email.toLowerCase() });
    if (user) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      user.reset_password_token_hash = tokenHash;
      user.reset_password_expires = new Date(Date.now() + 3600000);
      await user.save();
    }

    return res.json({
      ok: true,
      emailDeliveryConfigured: false,
      message:
        'Password reset request recorded. Configure an email provider (SMTP/Resend) on the backend to deliver recovery links.',
    });
  } catch (err) {
    return res.status(500).json({ error: 'Could not process password reset request.', details: err.message });
  }
});

export default router;
