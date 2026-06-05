import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getAuth, unauthorized } from '@/lib/auth';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  if (!supabase) {
    return NextResponse.json({ error: { message: 'Database not configured' } }, { status: 503 });
  }

  let vote: string;
  try {
    ({ vote } = await request.json());
  } catch {
    return NextResponse.json({ error: { message: 'Invalid request body' } }, { status: 400 });
  }

  if (vote !== 'up' && vote !== 'down') {
    return NextResponse.json({ error: { message: 'vote must be "up" or "down"' } }, { status: 400 });
  }

  const { data, error } = await supabase.rpc('vote_story', {
    p_story_id: params.id,
    p_user_id:  auth.sub,
    p_vote:     vote,
  });

  if (error) {
    console.error('[POST /api/stories/[id]/vote]', error);
    return NextResponse.json({ error: { message: error.message } }, { status: 500 });
  }

  return NextResponse.json(data);
}
