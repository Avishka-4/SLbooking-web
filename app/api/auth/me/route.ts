import { NextRequest, NextResponse } from 'next/server';
import { supabase as db } from '@/app/lib/supabase';
import { getAuth, unauthorized } from '@/app/lib/auth';

export async function GET(req: NextRequest) {
  const auth = await getAuth(req);
  if (!auth) return unauthorized();
  // Admin accounts must use /api/admin/me. Clear any stale public cookies and reject.
  if (auth.role === 'admin') {
    const res = unauthorized('Admin must use admin portal');
    res.cookies.set('slb_access',  '', { httpOnly: true, path: '/', maxAge: 0 });
    res.cookies.set('slb_refresh', '', { httpOnly: true, path: '/', maxAge: 0 });
    return res;
  }

  const [{ data: u }, { data: p }] = await Promise.all([
    db.from('users').select('email, is_verified, role').eq('id', auth.sub).maybeSingle(),
    db.from('profiles').select('name, phone, location, bio, avatar_url, joined_date').eq('id', auth.sub).maybeSingle(),
  ]);

  if (!p) return unauthorized('User not found');

  return NextResponse.json({
    id: auth.sub,
    email: u?.email,
    isVerified: u?.is_verified ?? false,
    role: (u?.role as 'user' | 'admin') ?? auth.role ?? 'user',
    name: p.name,
    phone: p.phone,
    location: p.location,
    bio: p.bio,
    avatar: p.avatar_url,
    joinedDate: p.joined_date,
  });
}
