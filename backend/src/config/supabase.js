import { createClient } from '@supabase/supabase-js';
import { env, isSupabaseConfigured } from './env.js';

let adminClient = null;

/**
 * Returns the server-side Supabase client using the service role key.
 * NEVER import or expose this key in frontend code.
 */
export function getSupabaseAdmin() {
  if (!isSupabaseConfigured()) {
    return null;
  }
  if (!adminClient) {
    adminClient = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }
  return adminClient;
}

/**
 * Verifies a user's JWT access token using Supabase Auth.
 */
export async function verifySupabaseToken(token) {
  const client = getSupabaseAdmin();
  if (!client || !token) return null;
  const { data, error } = await client.auth.getUser(token);
  if (error || !data?.user) return null;
  return data.user;
}
