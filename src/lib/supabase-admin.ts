// ============================================================================
// SERVER-ONLY SUPABASE SERVICE ROLE CLIENT
// NEVER import this file inside any 'use client' component.
// ============================================================================

if (typeof window !== 'undefined') {
  throw new Error('SECURITY VIOLATION: supabase-admin cannot be imported in client code.');
}

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

export const isSupabaseAdminConfigured = Boolean(supabaseUrl && serviceRoleKey);

export const supabaseAdmin = isSupabaseAdminConfigured
  ? createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;
