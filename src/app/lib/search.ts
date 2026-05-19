import { MeiliSearch } from 'meilisearch';

export const search = new MeiliSearch({
  host: process.env.MEILISEARCH_HOST ?? 'http://localhost:7700',
  apiKey: process.env.MEILISEARCH_API_KEY,
});

export const LISTINGS_INDEX = 'listings';

export async function indexListing(listing: {
  id: string;
  title: string;
  description?: string | null;
  category: string;
  district: string;
  province?: string;
  price?: number | null;
  status?: string;
}) {
  const index = search.index(LISTINGS_INDEX);
  await index.addDocuments([listing]);
}

export async function searchListings(
  q: string,
  opts: { category?: string; district?: string; limit?: number } = {},
) {
  const index = search.index(LISTINGS_INDEX);
  const filters: string[] = [];
  if (opts.category) filters.push(`category = "${opts.category}"`);
  if (opts.district) filters.push(`district = "${opts.district}"`);

  const result = await index.search(q, {
    limit: opts.limit ?? 20,
    filter: filters.join(' AND ') || undefined,
  });
  return result.hits;
}

export async function syncListingToSearch(listing: {
  id: string;
  title: string;
  description?: string | null;
  category: string;
  district: string;
  province: string;
  price?: number | null;
  status: string;
}) {
  try {
    await indexListing(listing);
  } catch {
    console.warn('[Meilisearch] Failed to sync listing', listing.id);
  }
}

export async function removeListingFromSearch(listingId: string) {
  try {
    const index = search.index(LISTINGS_INDEX);
    await index.deleteDocument(listingId);
  } catch {
    console.warn('[Meilisearch] Failed to remove listing', listingId);
  }
}
