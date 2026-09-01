import { supabase } from '@/lib/supabase';

const PUBLIC_LISTING_CATEGORIES = ['rental', 'repair', 'lifestyle', 'business', 'land'];

export async function searchListings(
  q: string,
  opts: { category?: string; district?: string; limit?: number } = {},
) {
  if (opts.category && !PUBLIC_LISTING_CATEGORIES.includes(opts.category)) return [];
  const { data, error } = await supabase.rpc('search_listings_fts', {
    p_query:    q,
    p_category: opts.category ?? null,
    p_district: opts.district ?? null,
    p_limit:    opts.limit ?? 20,
  });
  if (error) throw error;
  return ((data ?? []) as Array<{ category?: string }>).filter(
    listing => !listing.category || PUBLIC_LISTING_CATEGORIES.includes(listing.category),
  );
}

export async function autocompleteListings(
  q: string,
  opts: { category?: string; limit?: number } = {},
) {
  if (opts.category && !PUBLIC_LISTING_CATEGORIES.includes(opts.category)) return [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any).rpc('autocomplete_listings', {
    p_query:    q,
    p_category: opts.category ?? null,
    p_limit:    opts.limit ?? 5,
  });
  if (error) throw error;
  return ((data ?? []) as Array<{ category?: string }>).filter(
    listing => !listing.category || PUBLIC_LISTING_CATEGORIES.includes(listing.category),
  );
}

// No-ops — indexing no longer needed; search runs directly against PostgreSQL
export async function indexListing(_: unknown) {}
export async function syncListingToSearch(_: unknown) {}
export async function removeListingFromSearch(_: string) {}
