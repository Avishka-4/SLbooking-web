import { MeiliSearch } from 'meilisearch';

export const search = new MeiliSearch({
  host: process.env.MEILISEARCH_HOST ?? 'http://localhost:7700',
  apiKey: process.env.MEILISEARCH_API_KEY,
});

export const LISTINGS_INDEX = 'listings';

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
    const index = search.index(LISTINGS_INDEX);
    await index.addDocuments([listing]);
  } catch {
    // Meilisearch is optional at this stage — log and continue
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
