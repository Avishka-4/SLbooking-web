import { NextRequest, NextResponse } from 'next/server';
import { getAdminAuth, getAuth, type AuthUser, forbidden, unauthorized } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { createSignedDownloadUrl, getMediaDeliveryUrl, isS3Configured } from '@/lib/s3';

const PUBLIC_FOLDERS = new Set(['listings', 'stories', 'avatars', 'ads']);
const PRIVATE_FOLDERS = new Set(['messages', 'payment_slips', 'documents']);

function isSafeKey(key: string): boolean {
  return Boolean(
    key &&
    key.length <= 500 &&
    !key.startsWith('/') &&
    !key.includes('..') &&
    !key.includes('\\') &&
    !key.includes('\0'),
  );
}

async function canAccessPrivateMedia(key: string, auth: AuthUser): Promise<boolean> {
  if (auth.role === 'admin') return true;

  const [folder, ownerId] = key.split('/');
  if (ownerId === auth.sub) return true;

  const mediaUrl = getMediaDeliveryUrl(key);
  if (folder === 'payment_slips') {
    const { data } = await supabase
      .from('payments')
      .select('id')
      .eq('slip_url', mediaUrl)
      .eq('user_id', auth.sub)
      .limit(1)
      .maybeSingle();
    return Boolean(data);
  }

  if (folder === 'messages') {
    const { data: message } = await supabase
      .from('messages')
      .select('conversation_id')
      .eq('attachment_url', mediaUrl)
      .limit(1)
      .maybeSingle();
    if (!message) return false;
    const conversationId = (message as { conversation_id: string }).conversation_id;

    const { data: conversation } = await supabase
      .from('conversations')
      .select('id')
      .eq('id', conversationId)
      .or(`participant_a.eq.${auth.sub},participant_b.eq.${auth.sub}`)
      .maybeSingle();
    return Boolean(conversation);
  }

  return false;
}

export async function GET(request: NextRequest) {
  if (!isS3Configured()) {
    return NextResponse.json(
      { error: { message: 'Amazon S3 media delivery is not configured.' } },
      { status: 503 },
    );
  }

  const key = request.nextUrl.searchParams.get('key') ?? '';
  if (!isSafeKey(key)) {
    return NextResponse.json({ error: { message: 'Invalid media key' } }, { status: 400 });
  }

  const folder = key.split('/')[0];
  const isPublic = PUBLIC_FOLDERS.has(folder);
  if (!isPublic) {
    if (!PRIVATE_FOLDERS.has(folder)) return forbidden('Media location is not allowed');

    const auth = await getAuth(request) ?? await getAdminAuth(request);
    if (!auth) return unauthorized();
    if (!(await canAccessPrivateMedia(key, auth))) return forbidden('You cannot access this media');
  }

  try {
    const signedUrl = await createSignedDownloadUrl(key);
    const response = NextResponse.redirect(signedUrl, 307);
    response.headers.set('Cache-Control', isPublic ? 'public, max-age=300' : 'private, no-store');
    return response;
  } catch (err) {
    console.error('[GET /api/media]', err);
    return NextResponse.json({ error: { message: 'Media could not be loaded' } }, { status: 500 });
  }
}
