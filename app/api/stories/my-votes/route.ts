import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getAuth } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return NextResponse.json({ votes: {} });

  if (!supabase) return NextResponse.json({ votes: {} });

  const ids = (new URL(request.url).searchParams.get('ids') ?? '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  if (ids.length === 0) return NextResponse.json({ votes: {} });

  const { data } = await supabase
    .from('story_votes')
    .select('story_id, vote')
    .eq('user_id', auth.sub)
    .in('story_id', ids);

  const votes: Record<string, string> = {};
  for (const row of data ?? []) {
    votes[row.story_id] = row.vote;
  }

  return NextResponse.json({ votes });
}
