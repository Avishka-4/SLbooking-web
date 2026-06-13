import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getAuth, getAdminAuth, unauthorized } from '@/lib/auth';

export async function GET(request: NextRequest) {
  let auth = await getAuth(request);
  if (!auth) auth = await getAdminAuth(request);
  if (!auth) return unauthorized();

  try {
    // 1. All conversations this user participates in
    const { data: convs, error: convErr } = await supabase
      .from('conversations')
      .select('id, listing_id, participant_a, participant_b')
      .or(`participant_a.eq.${auth.sub},participant_b.eq.${auth.sub}`);

    if (convErr) throw convErr;
    if (!convs?.length) return NextResponse.json({ data: [] });

    // 2. Other-user profiles
    const otherIds = [...new Set(
      convs.map((c) => (c.participant_a === auth.sub ? c.participant_b : c.participant_a)),
    )];
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, name, avatar_url')
      .in('id', otherIds);
    const profileMap = new Map(profiles?.map((p) => [p.id, p]) ?? []);

    // 3. All messages for these conversations (for last message + unread)
    const convIds = convs.map((c) => c.id);
    const { data: msgs } = await supabase
      .from('messages')
      .select('id, conversation_id, body, attachment_url, created_at, sender_id, read_at')
      .in('conversation_id', convIds)
      .order('created_at', { ascending: false });

    // last message and unread count per conversation
    const lastMsgMap = new Map<string, any>();
    const unreadMap = new Map<string, number>();
    for (const m of msgs ?? []) {
      if (!lastMsgMap.has(m.conversation_id)) lastMsgMap.set(m.conversation_id, m);
      if (m.sender_id !== auth.sub && !m.read_at) {
        unreadMap.set(m.conversation_id, (unreadMap.get(m.conversation_id) ?? 0) + 1);
      }
    }

    // 4. Listing info (optional)
    const listingIds = [...new Set(convs.filter((c) => c.listing_id).map((c) => c.listing_id!))];
    const { data: listings } = listingIds.length
      ? await supabase.from('listings').select('id, title, category').in('id', listingIds)
      : { data: [] };
    const listingMap = new Map(listings?.map((l) => [l.id, l]) ?? []);

    // 5. Build and sort result
    const result = convs
      .map((c) => {
        const otherId = c.participant_a === auth.sub ? c.participant_b : c.participant_a;
        const profile = profileMap.get(otherId);
        const last = lastMsgMap.get(c.id);
        const listing = c.listing_id ? listingMap.get(c.listing_id) : null;
        return {
          id: c.id,
          listing_id: c.listing_id ?? null,
          listing_title: listing?.title ?? null,
          listing_category: listing?.category ?? null,
          other_user_id: otherId,
          other_user_name: profile?.name ?? 'Unknown',
          other_user_avatar: profile?.avatar_url ?? null,
          last_message: last?.body || (last?.attachment_url ? '📎 Attachment' : null),
          unread_count: unreadMap.get(c.id) ?? 0,
          last_message_at: last?.created_at ?? null,
        };
      })
      .sort((a, b) => {
        if (!a.last_message_at) return 1;
        if (!b.last_message_at) return -1;
        return new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime();
      });

    return NextResponse.json({ data: result });
  } catch (err) {
    console.error('[GET /api/conversations]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch conversations' } }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  let auth = await getAuth(request);
  if (!auth) auth = await getAdminAuth(request);
  if (!auth) return unauthorized();

  try {
    const { other_user_id, listing_id } = await request.json() as {
      other_user_id?: string; listing_id?: string;
    };

    if (!other_user_id) {
      return NextResponse.json(
        { error: { message: 'other_user_id is required', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }
    if (other_user_id === auth.sub) {
      return NextResponse.json(
        { error: { message: 'Cannot message yourself', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    // Return existing conversation if one exists
    let existingQuery = supabase
      .from('conversations')
      .select('*')
      .or(
        `and(participant_a.eq.${auth.sub},participant_b.eq.${other_user_id}),` +
        `and(participant_a.eq.${other_user_id},participant_b.eq.${auth.sub})`,
      );
    if (listing_id) existingQuery = existingQuery.eq('listing_id', listing_id);
    const { data: existing } = await existingQuery.maybeSingle();
    if (existing) return NextResponse.json(existing);

    const { data: conv, error: convErr } = await supabase
      .from('conversations')
      .insert({ participant_a: auth.sub, participant_b: other_user_id, listing_id: listing_id ?? null })
      .select().single();
    if (convErr) throw convErr;

    return NextResponse.json(conv, { status: 201 });
  } catch (err) {
    console.error('[POST /api/conversations]', err);
    return NextResponse.json({ error: { message: 'Failed to create conversation' } }, { status: 500 });
  }
}
