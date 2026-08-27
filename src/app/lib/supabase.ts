import { createClient } from '@supabase/supabase-js';

const g = globalThis as typeof globalThis & { _supabase?: ReturnType<typeof createClient> | null };

function buildClient(): ReturnType<typeof createClient> | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  if (g._supabase) return g._supabase;
  try {
    g._supabase = createClient(url, key, { auth: { persistSession: false } });
    return g._supabase;
  } catch {
    return null;
  }
}

export const supabase = buildClient() as ReturnType<typeof createClient>;
