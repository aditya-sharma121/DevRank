import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

export const apiLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.rateLimitMaxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many requests. Please slow down and try again shortly.',
    code: 'RATE_LIMITED',
  },
});

export const codeExecutionLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.codeExecRateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Code execution rate limit reached. Please wait a few seconds before running again.',
    code: 'EXEC_RATE_LIMITED',
  },
});
