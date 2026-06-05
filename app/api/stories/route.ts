import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getAuth, unauthorized } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    if (!supabase) {
      return NextResponse.json({ error: { message: 'Database not configured' } }, { status: 503 });
    }

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const limit    = Math.min(parseInt(searchParams.get('limit') ?? '20', 10), 50);
    const offset   = Math.max(parseInt(searchParams.get('offset') ?? '0', 10), 0);

    let query = supabase
      .from('stories')
      .select('id, user_id, author_name, author_avatar, title, description, category, media_urls, created_at, upvotes, downvotes')
      .eq('status', 'published')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (category && category !== 'All') {
      query = query.eq('category', category);
    }

    const { data, error } = await query;
    if (error) throw error;

    return NextResponse.json({ data: data ?? [] });
  } catch (err) {
    console.error('[GET /api/stories]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch stories' } }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  if (!supabase) {
    return NextResponse.json(
      { error: { message: 'Database not configured — add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env.local' } },
      { status: 503 },
    );
  }

  try {
    const { title, description, category, media_urls } = await request.json() as {
      title: string;
      description: string;
      category: string;
      media_urls: { url: string; type: 'image' | 'video' }[];
    };

    if (!title?.trim()) {
      return NextResponse.json({ error: { message: 'Title is required' } }, { status: 400 });
    }
    if (!description?.trim()) {
      return NextResponse.json({ error: { message: 'Description is required' } }, { status: 400 });
    }

    /* fetch profile — fail silently, fallback to 'Community Member' */
    const { data: profile } = await supabase
      .from('profiles')
      .select('name, avatar_url')
      .eq('id', auth.sub)
      .maybeSingle();

    const { data: story, error } = await supabase
      .from('stories')
      .insert({
        user_id:       auth.sub,
        author_name:   profile?.name ?? 'Community Member',
        author_avatar: profile?.avatar_url ?? null,
        title:         title.trim(),
        description:   description.trim(),
        category:      category ?? 'Travel',
        media_urls:    media_urls ?? [],
        status:        'published',
      })
      .select()
      .single();

    if (error) {
      console.error('[POST /api/stories] Supabase error:', error);
      return NextResponse.json(
        { error: { message: error.message ?? 'Failed to create story' } },
        { status: 500 },
      );
    }

    return NextResponse.json(story, { status: 201 });
  } catch (err) {
    console.error('[POST /api/stories]', err);
    const msg = err instanceof Error ? err.message : 'Failed to create story';
    return NextResponse.json({ error: { message: msg } }, { status: 500 });
  }
}
