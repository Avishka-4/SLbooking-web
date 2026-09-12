export const GOOGLE_MAPS_LINK_ERROR = 'Please paste a Google Maps share link for the exact location.';

/** Accept Maps destinations and shared pins, never arbitrary external URLs. */
export function normalizeGoogleMapsUrl(value: unknown): string | null {
  if (typeof value !== 'string' || value.trim().length > 2048) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
    const host = url.hostname;
    const path = url.pathname;
    if (host === 'maps.app.goo.gl' && /^\/[A-Za-z0-9_-]+\/?$/.test(path)) return url.href;
    if (host === 'goo.gl' && /^\/maps\/[A-Za-z0-9_-]+\/?$/.test(path)) return url.href;
    const googleHost = /^(www\.|maps\.)?google\.(com|lk|co\.uk|co\.in|com\.au)$/.test(host);
    if (!googleHost) return null;
    const isMapsPath = /^\/maps(?:\/|$)/.test(path) || (host.startsWith('maps.') && path === '/');
    if (!isMapsPath) return null;
    const hasDestination = ['q', 'query', 'll', 'destination', 'cid'].some(key => url.searchParams.get(key)?.trim())
      || /^\/maps\/(?:place|search)\/[^/]+/.test(path)
      || /^\/maps\/@-?\d/.test(path);
    return hasDestination ? url.href : null;
  } catch {
    return null;
  }
}

export function getListingMapUrl(pinUrl: unknown, location: string, district?: string): string {
  const query = [location, district, 'Sri Lanka'].filter(Boolean).join(', ');
  // Existing listings retain their address search until their owner adds a pin.
  return normalizeGoogleMapsUrl(pinUrl)
    ?? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
