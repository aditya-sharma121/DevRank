import { getSupabaseAdmin, verifySupabaseToken } from '../config/supabase.js';
import { isSupabaseConfigured } from '../config/env.js';

function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

async function resolveAuth(req) {
  const token = extractBearerToken(req);
  if (!token || !isSupabaseConfigured()) return null;

  const user = await verifySupabaseToken(token);
  if (!user) return null;

  const supabase = getSupabaseAdmin();
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  return { user, profile: profile || null };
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
  if (!isSupabaseConfigured()) {
    return res.status(503).json({
      error: 'Database and authentication service (Supabase) is not configured on the server.',
      code: 'SUPABASE_NOT_CONFIGURED',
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
