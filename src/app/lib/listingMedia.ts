const VIDEO_EXTENSION = /\.(mp4|mov|m4v|webm|avi)(?:$|[?#])/i;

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

export async function uploadListingMedia(files: File[]): Promise<string[]> {
  // Images are stored first so list cards always receive a valid cover image.
  const ordered = [...files].sort((left, right) =>
    Number(left.type.startsWith('video/')) - Number(right.type.startsWith('video/')),
  );
  const urls: string[] = [];

  for (const file of ordered) {
    const data = new FormData();
    data.append('file', file);

    const response = await fetch('/api/upload/listing-image', {
      method: 'POST',
      body: data,
      credentials: 'include',
    });
    const result = await response.json().catch(() => null) as {
      public_url?: string;
      error?: { message?: string };
    } | null;

    if (!response.ok || !result?.public_url) {
      throw new Error(result?.error?.message ?? `Could not upload ${file.name}`);
    }
    urls.push(result.public_url);
  }

  return urls;
}
