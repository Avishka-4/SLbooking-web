import { NextRequest, NextResponse } from 'next/server';
import { supabase as db } from '@/app/lib/supabase';
import { getAdminAuth, unauthorized } from '@/app/lib/auth';

export async function GET(req: NextRequest) {
  const auth = await getAdminAuth(req);
  if (!auth) return unauthorized();
  if (!db) return NextResponse.json({ data: [] });

  const { data, error } = await db
    .from('sponsored_ads')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data: data ?? [] });
}

export async function PATCH(req: NextRequest) {
  const auth = await getAdminAuth(req);
  if (!auth) return unauthorized();
  if (!db) return NextResponse.json({ error: 'DB not configured' }, { status: 500 });

  const { id, status } = await req.json() as { id: string; status: 'active' | 'rejected' | 'pending' };
  const { error } = await db
    .from('sponsored_ads')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}

export async function DELETE(req: NextRequest) {
  const auth = await getAdminAuth(req);
  if (!auth) return unauthorized();
  if (!db) return NextResponse.json({ error: 'DB not configured' }, { status: 500 });

  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  const { error } = await db.from('sponsored_ads').delete().eq('id', id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
