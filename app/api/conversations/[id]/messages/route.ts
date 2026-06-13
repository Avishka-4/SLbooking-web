import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getAuth, getAdminAuth, unauthorized, forbidden } from '@/lib/auth';

async function assertParticipant(convId: string, userId: string) {
  const { data } = await supabase
    .from('conversations')
    .select('id')
    .eq('id', convId)
    .or(`participant_a.eq.${userId},participant_b.eq.${userId}`)
    .maybeSingle();
  return !!data;
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  let auth = await getAuth(request);
  if (!auth) auth = await getAdminAuth(request);
  if (!auth) return unauthorized();

  const { id: convId } = await context.params;

  if (!(await assertParticipant(convId, auth.sub))) {
    return forbidden('Not a participant in this conversation');
  }

  try {
    const { searchParams } = new URL(request.url);
    const before = searchParams.get('before');
    const since  = searchParams.get('since');
    const limit  = Math.min(100, parseInt(searchParams.get('limit') ?? '50', 10));

    // Select messages without FK join — avoids FK name mismatch errors
    let query = supabase
      .from('messages')
      .select('id, conversation_id, sender_id, body, attachment_url, read_at, created_at')
      .eq('conversation_id', convId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (before) query = query.lt('created_at', before);
    if (since)  query = query.gt('created_at', since);

    const { data: messages, error } = await query;
    if (error) throw error;

    // Fetch sender profiles separately (reliable — no FK naming dependency)
    const senderIds = [...new Set((messages ?? []).map((m) => m.sender_id))];
    const { data: profiles } = senderIds.length
      ? await supabase.from('profiles').select('id, name, avatar_url').in('id', senderIds)
      : { data: [] };
    const profileMap = new Map((profiles ?? []).map((p) => [p.id, p]));

    // Mark unread messages as read (fire-and-forget)
    supabase
      .from('messages')
      .update({ read_at: new Date().toISOString() })
      .eq('conversation_id', convId)
      .neq('sender_id', auth.sub)
      .is('read_at', null)
      .then(() => {});

    const enriched = (messages ?? []).reverse().map((m) => {
      const p = profileMap.get(m.sender_id);
      return { ...m, sender_name: p?.name ?? null, sender_avatar: p?.avatar_url ?? null };
    });

    return NextResponse.json({ data: enriched });
  } catch (err) {
    console.error('[GET /api/conversations/[id]/messages]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch messages' } }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  let auth = await getAuth(request);
  if (!auth) auth = await getAdminAuth(request);
  if (!auth) return unauthorized();

  const { id: convId } = await context.params;

  if (!(await assertParticipant(convId, auth.sub))) {
    return forbidden('Not a participant in this conversation');
  }

  try {
    const { body, attachment_url } = await request.json() as {
      body?: string; attachment_url?: string;
    };

    if (!body?.trim() && !attachment_url) {
      return NextResponse.json(
        { error: { message: 'Message body or attachment required', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    const { data: msg, error: msgErr } = await supabase
      .from('messages')
      .insert({
        conversation_id: convId,
        sender_id:       auth.sub,
        body:            body?.trim() ?? '',
        attachment_url:  attachment_url ?? null,
      })
      .select()
      .single();

    if (msgErr) throw msgErr;

    const { data: profile } = await supabase
      .from('profiles')
      .select('name, avatar_url')
      .eq('id', auth.sub)
      .maybeSingle();

    return NextResponse.json(
      { ...msg, sender_name: profile?.name ?? null, sender_avatar: profile?.avatar_url ?? null },
      { status: 201 },
    );
  } catch (err) {
    console.error('[POST /api/conversations/[id]/messages]', err);
    return NextResponse.json({ error: { message: 'Failed to send message' } }, { status: 500 });
  }
}
