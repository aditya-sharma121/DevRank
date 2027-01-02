import dotenv from 'dotenv';
dotenv.config();

const parseIntEnv = (val, fallback) => {
  const n = Number.parseInt(val, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

export const env = {
  port: parseIntEnv(process.env.PORT, 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',

  mongodbUri: (process.env.MONGODB_URI || '').trim(),
  jwtSecret: (process.env.JWT_SECRET || '').trim(),
  jwtExpiresIn: (process.env.JWT_EXPIRES_IN || '7d').trim(),

  judge0ApiUrl: (process.env.JUDGE0_API_URL || 'https://ce.judge0.com').replace(/\/+$/, ''),
  judge0ApiKey: (process.env.JUDGE0_API_KEY || '').trim(),
  judge0ApiHost: (process.env.JUDGE0_API_HOST || '').trim(),

  executionTimeoutMs: parseIntEnv(process.env.EXECUTION_TIMEOUT_MS, 15000),
  maxSourceCodeBytes: parseIntEnv(process.env.MAX_SOURCE_CODE_BYTES, 65536),
  maxCustomInputBytes: parseIntEnv(process.env.MAX_CUSTOM_INPUT_BYTES, 65536),

  rateLimitWindowMs: parseIntEnv(process.env.RATE_LIMIT_WINDOW_MS, 60000),
  rateLimitMaxRequests: parseIntEnv(process.env.RATE_LIMIT_MAX_REQUESTS, 120),
  codeExecRateLimitMax: parseIntEnv(process.env.CODE_EXEC_RATE_LIMIT_MAX, 15),
};

export const isMongoConfigured = () =>
  Boolean(
    env.mongodbUri &&
      /^mongodb(\+srv)?:\/\//i.test(env.mongodbUri) &&
      !env.mongodbUri.includes('<username>') &&
      !env.mongodbUri.includes('<password>')
  );

export const isJwtConfigured = () =>
  Boolean(env.jwtSecret && env.jwtSecret.length >= 16 && !env.jwtSecret.includes('replace-with-'));

export const isJudge0Configured = () =>
  Boolean(env.judge0ApiUrl && /^https?:\/\//i.test(env.judge0ApiUrl));
