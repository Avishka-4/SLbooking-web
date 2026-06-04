import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getAuth, unauthorized } from '@/lib/auth';

export async function PATCH(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const body = await request.json() as {
      name?: string; phone?: string; location?: string; bio?: string; avatar?: string;
    };

    const update: Record<string, string> = {};
    if (body.name     !== undefined) update.name       = body.name.trim();
    if (body.phone    !== undefined) update.phone      = body.phone.trim();
    if (body.location !== undefined) update.location   = body.location.trim();
    if (body.bio      !== undefined) update.bio        = body.bio.trim();
    if (body.avatar   !== undefined) update.avatar_url = body.avatar;

    if (!Object.keys(update).length) {
      return NextResponse.json({ error: { message: 'No fields to update' } }, { status: 400 });
    }

    await supabase.from('profiles').update(update).eq('id', auth.sub);

    const { data } = await supabase
      .from('users')
      .select('id, email, profiles(name, phone, location, bio, avatar_url, joined_date)')
      .eq('id', auth.sub)
      .maybeSingle();

    if (!data) return NextResponse.json({ error: { message: 'User not found' } }, { status: 404 });
    const p = (data.profiles as any) ?? {};

    return NextResponse.json({
      id: data.id, email: data.email,
      name: p.name, phone: p.phone ?? undefined,
      location: p.location ?? undefined, bio: p.bio ?? undefined,
      avatar: p.avatar_url ?? undefined,
      joinedDate: new Date(p.joined_date).toLocaleString('en-US', { month: 'long', year: 'numeric' }),
    });
  } catch (err) {
    console.error('[users/me PATCH]', err);
    return NextResponse.json({ error: { message: 'Update failed' } }, { status: 500 });
  }
}
