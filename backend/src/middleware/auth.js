import { isMongoConnected } from '../config/db.js';
import { isJwtConfigured } from '../config/env.js';
import { User, isValidObjectId } from '../models/index.js';
import { verifyAccessToken } from '../utils/authTokens.js';

function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

async function resolveAuth(req) {
  const token = extractBearerToken(req);
  if (!token || !isMongoConnected() || !isJwtConfigured()) return null;

  const payload = verifyAccessToken(token);
  const userId = payload?.sub;
  if (!userId || !isValidObjectId(userId)) return null;

  const userDoc = await User.findById(userId);
  if (!userDoc) return null;

  const user = userDoc.toJSON();
  return { user, profile: user };
}

export async function optionalAuth(req, _res, next) {
  try {
    const auth = await resolveAuth(req);
    req.user = auth?.user || null;
    req.profile = auth?.profile || null;
  } catch {
    req.user = null;
    req.profile = null;
  }
  next();
}

export async function requireAuth(req, res, next) {
  if (!isMongoConnected()) {
    return res.status(503).json({
      error: 'Database service (MongoDB) is not connected on the server.',
      code: 'MONGODB_NOT_CONNECTED',
    });
  }
  if (!isJwtConfigured()) {
    return res.status(503).json({
      error: 'Authentication secret (JWT_SECRET) is not configured on the server.',
      code: 'JWT_NOT_CONFIGURED',
    });
  }

  try {
    const auth = await resolveAuth(req);
    if (!auth?.user) {
      return res.status(401).json({
        error: 'Authentication required. Please log in with a valid session.',
        code: 'UNAUTHORIZED',
      });
    }
    req.user = auth.user;
    req.profile = auth.profile;
    next();
  } catch {
    return res.status(401).json({
      error: 'Invalid or expired authentication token.',
      code: 'UNAUTHORIZED',
    });
  }
}

export async function requireAdmin(req, res, next) {
  await requireAuth(req, res, () => {
    if (!req.profile || req.profile.role !== 'admin') {
      return res.status(403).json({
        error: 'Administrator access required.',
        code: 'FORBIDDEN',
      });
    }
    next();
  });
}
