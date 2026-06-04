import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getAuth, unauthorized } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') ?? '').trim();

  if (q.length < 2) {
    return NextResponse.json({ data: [] });
  }

  try {
    const [{ data: byName }, { data: byEmail }] = await Promise.all([
      supabase
        .from('profiles')
        .select('id, name, avatar_url')
        .ilike('name', `%${q}%`)
        .neq('id', auth.sub)
        .limit(8),
      supabase
        .from('users')
        .select('id, email, profiles!inner(name, avatar_url)')
        .ilike('email', `%${q}%`)
        .neq('id', auth.sub)
        .limit(8),
    ]);

    const results = new Map<string, { id: string; name: string; email?: string; avatar_url: string | null }>();

    for (const p of byName ?? []) {
      results.set(p.id, { id: p.id, name: p.name, avatar_url: p.avatar_url });
    }
    for (const u of byEmail ?? []) {
      const p = (u.profiles as any) ?? {};
      if (results.has(u.id)) {
        results.set(u.id, { ...results.get(u.id)!, email: u.email });
      } else {
        results.set(u.id, { id: u.id, name: p.name ?? 'Unknown', email: u.email, avatar_url: p.avatar_url ?? null });
      }
    }

    return NextResponse.json({ data: Array.from(results.values()).slice(0, 8) });
  } catch (err) {
    console.error('[GET /api/users/search]', err);
    return NextResponse.json({ error: { message: 'Search failed' } }, { status: 500 });
  }
}
