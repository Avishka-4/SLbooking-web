import { createServerClient } from '@supabase/ssr';
import type { NextRequest } from 'next/server';

const url  = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

/**
 * Creates a Supabase client for API Route handlers.
 * Reads session cookies from the request; captured cookies can be
 * flushed onto the response after the call.
 */
export function createRouteClient(request: NextRequest) {
  const captured: Array<{ name: string; value: string; options: Record<string, unknown> }> = [];

  const client = createServerClient(url, anon, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => captured.push(...list),
    },
  });

  return { client, captured };
}
