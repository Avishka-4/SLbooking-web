const VIDEO_EXTENSION = /\.(mp4|mov|m4v|webm|avi)(?:$|[?#])/i;
const IMAGE_CONTENT_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
const VIDEO_CONTENT_TYPES = ['video/mp4', 'video/quicktime', 'video/webm'] as const;
const IMAGE_MAX_BYTES = 8 * 1024 * 1024;
const VIDEO_MAX_BYTES = 15 * 1024 * 1024;

const CONTENT_TYPE_BY_EXTENSION: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  mp4: 'video/mp4',
  mov: 'video/quicktime',
  webm: 'video/webm',
};

export function isListingVideo(url: string) {
  return VIDEO_EXTENSION.test(url);
}

export function splitListingMedia(urls: string[] | null | undefined) {
  const unique = [...new Set((urls ?? []).filter(Boolean))];
  return {
    images: unique.filter(url => !isListingVideo(url)),
    videos: unique.filter(isListingVideo),
  };
}

export function getListingThumbnail(urls: string[] | null | undefined) {
  return splitListingMedia(urls).images[0] ?? '';
}

function getListingContentType(file: File) {
  const browserType = file.type.toLowerCase().split(';', 1)[0];
  const normalizedBrowserType = browserType === 'image/jpg' ? 'image/jpeg' : browserType;
  if ([...IMAGE_CONTENT_TYPES, ...VIDEO_CONTENT_TYPES].includes(normalizedBrowserType as any)) {
    return normalizedBrowserType;
  }

  const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
  return CONTENT_TYPE_BY_EXTENSION[extension] ?? normalizedBrowserType;
}

export function getListingMediaKind(file: File): 'image' | 'video' | null {
  const contentType = getListingContentType(file);
  if (IMAGE_CONTENT_TYPES.includes(contentType as (typeof IMAGE_CONTENT_TYPES)[number])) return 'image';
  if (VIDEO_CONTENT_TYPES.includes(contentType as (typeof VIDEO_CONTENT_TYPES)[number])) return 'video';
  return null;
}

function getApiError(result: unknown, fallback: string) {
  if (!result || typeof result !== 'object') return fallback;
  const value = result as { message?: string; error?: { message?: string } };
  return value.error?.message ?? value.message ?? fallback;
}

function getStorageError(xml: string) {
  const match = xml.match(/<Message>([^<]+)<\/Message>/i);
  return match?.[1]?.trim();
}

export async function uploadListingMedia(files: File[]): Promise<string[]> {
  // Images are stored first so list cards always receive a valid cover image.
  const ordered = [...files].sort((left, right) =>
    Number(getListingMediaKind(left) === 'video') - Number(getListingMediaKind(right) === 'video'),
  );
  const urls: string[] = [];

  for (const file of ordered) {
    const contentType = getListingContentType(file);
    const mediaKind = getListingMediaKind(file);
    if (!mediaKind) {
      throw new Error(`${file.name} must be JPG, PNG, WebP, MP4, MOV, or WebM.`);
    }

    const isVideo = mediaKind === 'video';
    const maxBytes = isVideo ? VIDEO_MAX_BYTES : IMAGE_MAX_BYTES;
    if (file.size > maxBytes) {
      throw new Error(`${file.name} is too large. Maximum ${isVideo ? 'video' : 'image'} size is ${isVideo ? '15 MB' : '8 MB'}.`);
    }
    if (file.size === 0) {
      throw new Error(`${file.name} is empty and cannot be uploaded.`);
    }

    // Ask the app only for a short-lived signed URL. The file itself then goes
    // straight to S3, avoiding the deployment platform's API body-size limit.
    const presignResponse = await fetch('/api/upload/presign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filename: file.name,
        contentType,
        context: 'listing',
        size: file.size,
      }),
      credentials: 'include',
    });
    const presignResult = await presignResponse.json().catch(() => null) as {
      upload_url?: string;
      public_url?: string;
      error?: { message?: string };
    } | null;

    if (!presignResponse.ok || !presignResult?.upload_url || !presignResult.public_url) {
      throw new Error(getApiError(
        presignResult,
        `Could not prepare ${file.name} for upload (${presignResponse.status}).`,
      ));
    }

    let uploadResponse: Response;
    try {
      uploadResponse = await fetch(presignResult.upload_url, {
        method: 'PUT',
        headers: { 'Content-Type': contentType },
        body: file,
      });
    } catch {
      throw new Error(`Could not connect to media storage while uploading ${file.name}. Please check your connection and try again.`);
    }

    if (!uploadResponse.ok) {
      const storageBody = await uploadResponse.text().catch(() => '');
      const detail = getStorageError(storageBody);
      throw new Error(detail
        ? `Could not upload ${file.name}: ${detail}`
        : `Could not upload ${file.name} to media storage (${uploadResponse.status}).`);
    }

    urls.push(presignResult.public_url);
  }

  return urls;
}
