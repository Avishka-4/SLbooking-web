import { Ad } from '../components/AdCard';

// Per-page-load cache (cleared on each hard refresh automatically)
let _adsCache: Ad[] | null = null;

// Evaluated once per module load — a new random number on every full page refresh
const PAGE_LOAD_AD_OFFSET = typeof window !== 'undefined' ? Math.floor(Math.random() * 997) : 0;

export async function fetchAds(): Promise<Ad[]> {
  if (_adsCache !== null) return _adsCache;
  try {
    const res = await fetch('/api/ads');
    if (!res.ok) return [];
    const json = await res.json();
    _adsCache = (json.data ?? []).map((a: any): Ad => ({
      id: a.id,
      isAd: true,
      headline: a.headline ?? '',
      description: a.description ?? '',
      imageUrl: a.image_url ?? '',
      ctaText: a.cta_text ?? 'Learn More',
      advertiserName: a.advertiser_name ?? '',
      category: a.category ?? '',
      link: a.link ?? undefined,
    }));
    return _adsCache!;
  } catch {
    return [];
  }
}

export function interleaveAds<T>(items: T[], ads: Ad[], pageIndex = 0): (T | Ad)[] {
  if (!ads.length || !items.length) return items;
  const offset = PAGE_LOAD_AD_OFFSET;
  const ad = { ...ads[(pageIndex + offset) % ads.length], id: `ad-page-${pageIndex}` } as Ad;
  const result: (T | Ad)[] = [...items];
  result.splice(Math.min(5, result.length), 0, ad);
  return result;
}
