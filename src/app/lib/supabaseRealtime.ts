import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

// Supabase client used ONLY for Realtime broadcast channels (messaging).
// Auth and database remain on our own PostgreSQL stack — no Supabase tables used.
export const supabaseRt = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});
