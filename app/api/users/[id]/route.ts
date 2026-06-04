import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { data } = await supabase
      .from('profiles')
      .select('id, name, avatar_url, bio, joined_date')
      .eq('id', id)
      .maybeSingle();

    if (!data) return NextResponse.json({ error: { message: 'User not found' } }, { status: 404 });

    return NextResponse.json({
      id: data.id, name: data.name,
      avatar: data.avatar_url ?? undefined, bio: data.bio ?? undefined,
      joinedDate: new Date(data.joined_date).toLocaleString('en-US', { month: 'long', year: 'numeric' }),
    });
  } catch (err) {
    console.error('[users/:id]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch user' } }, { status: 500 });
  }
}
