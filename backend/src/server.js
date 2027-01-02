import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env, isMongoConfigured, isJwtConfigured, isJudge0Configured } from './config/env.js';
import { connectDB, isMongoConnected } from './config/db.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import authRouter from './routes/auth.js';
import problemsRouter from './routes/problems.js';
import executeRouter from './routes/execute.js';
import submissionsRouter from './routes/submissions.js';
import usersRouter from './routes/users.js';
import contestsRouter from './routes/contests.js';
import discussionsRouter from './routes/discussions.js';
import adminRouter from './routes/admin.js';

const app = express();

app.set('trust proxy', 1);

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const allowed = env.frontendUrl.split(',').map((u) => u.trim());
      if (allowed.includes(origin) || env.nodeEnv === 'development') {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '512kb' }));
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
app.use('/api', apiLimiter);

// Health & Service Readiness Endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'DevRank API',
    database: 'mongodb',
    timestamp: new Date().toISOString(),
    integrations: {
      mongodbConfigured: isMongoConfigured(),
      mongodbConnected: isMongoConnected(),
      jwtConfigured: isJwtConfigured(),
      judge0Configured: isJudge0Configured(),
      judge0Url: isJudge0Configured() ? env.judge0ApiUrl : null,
    },
  });
});

app.use('/api/auth', authRouter);
app.use('/api/problems', problemsRouter);
app.use('/api/execute', executeRouter);
app.use('/api/submissions', submissionsRouter);
app.use('/api/users', usersRouter);
app.use('/api/contests', contestsRouter);
app.use('/api/discussions', discussionsRouter);
app.use('/api/admin', adminRouter);

// 404 handler
app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('[DevRank API Error]', err.message);
  res.status(err.statusCode || 500).json({
    error: env.nodeEnv === 'production' ? 'Internal server error.' : err.message,
  });
});

async function start() {
  await connectDB();
  app.listen(env.port, () => {
    console.log(`DevRank API running on http://localhost:${env.port}`);
    console.log(`  MongoDB configured:  ${isMongoConfigured()} (connected: ${isMongoConnected()})`);
    console.log(`  JWT configured:      ${isJwtConfigured()}`);
    console.log(`  Judge0 configured:   ${isJudge0Configured()} (${env.judge0ApiUrl})`);
  });
}

start();

export default app;
