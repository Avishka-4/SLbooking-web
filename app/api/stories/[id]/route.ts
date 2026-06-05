import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getAuth, unauthorized, forbidden } from '@/lib/auth';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  if (!supabase) {
    return NextResponse.json({ error: { message: 'Database not configured' } }, { status: 503 });
  }

  const { data: story, error: fetchErr } = await supabase
    .from('stories')
    .select('user_id')
    .eq('id', params.id)
    .maybeSingle();

  if (fetchErr || !story) {
    return NextResponse.json({ error: { message: 'Story not found' } }, { status: 404 });
  }

  if (story.user_id !== auth.sub && auth.role !== 'admin') {
    return forbidden('You are not allowed to delete this story');
  }

  /* Clean up votes then delete the story */
  await supabase.from('story_votes').delete().eq('story_id', params.id);

  const { error } = await supabase.from('stories').delete().eq('id', params.id);
  if (error) {
    console.error('[DELETE /api/stories/[id]]', error);
    return NextResponse.json({ error: { message: error.message } }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
