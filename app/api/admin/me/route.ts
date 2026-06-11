import { NextRequest, NextResponse } from 'next/server';
import { supabase as db } from '@/app/lib/supabase';
import { getAdminAuth, unauthorized } from '@/app/lib/auth';

export async function GET(req: NextRequest) {
  const auth = await getAdminAuth(req);
  if (!auth) return unauthorized();

  const [{ data: u }, { data: p }] = await Promise.all([
    db.from('users').select('email').eq('id', auth.sub).maybeSingle(),
    db.from('profiles').select('name, avatar_url').eq('id', auth.sub).maybeSingle(),
  ]);

  if (!p) return unauthorized('Admin not found');

  return NextResponse.json({
    id: auth.sub,
    email: u?.email,
    name: p.name,
    role: 'admin',
    avatar: p.avatar_url,
  });
}
