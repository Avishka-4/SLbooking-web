'use client'

import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { CategorySeoContent } from '../../components/CategorySeoContent';
import { FeedListingCard } from '../../components/FeedListingCard';
import { RepairFilter, RepairFilters } from '../../components/RepairFilter';
import { PostAdSection } from '../../components/PostAdSection';
import { ListingDetailModal } from '../../components/ListingDetailModal';
import { AdCard } from '../../components/AdCard';
import { interleaveAds } from '../../lib/adUtils';
import { useSponsoredAds } from '../../hooks/useSponsoredAds';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { api } from '../../lib/apiClient';

const ITEMS_PER_PAGE = 10;

function mapListing(item: any) {
  const categoryData = item.category_data && typeof item.category_data === 'object'
    ? item.category_data
    : {};
  const price = item.price != null
    ? `Rs ${Number(item.price).toLocaleString()}${item.price_unit ? `/${item.price_unit}` : ''}`
    : 'Price on request';
  return {
    ...item,
    ...categoryData,
    image: item.images?.[0] ?? '',
    location: item.address ?? item.district ?? '',
    googleMapsUrl: item.google_maps_url ?? null,
    price,
    priceRaw: Number(item.price ?? 0),
    rating: Number(item.avg_rating ?? 0),
    reviews: Number(item.review_count ?? 0),
    hostName: item.host_name ?? undefined,
    hostPhone: item.host_phone ?? undefined,
    hostEmail: item.host_email ?? undefined,
  };
}

export default function Repair() {
  const sponsoredAds = useSponsoredAds();
  const [allListings, setAllListings] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<RepairFilters>({
    district: '',
    serviceType: '',
    minPrice: '',
    maxPrice: '',
    tag: '',
  });
  const [selectedListing, setSelectedListing] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    api.get<{ data: any[] }>('/api/listings?category=repair&status=active&limit=50')
      .then((res) => setAllListings((res.data ?? []).map(mapListing)))
      .catch(() => setAllListings([]));
  }, []);

  useEffect(() => { setCurrentPage(1); }, [search, filters]);

  const filtered = allListings.filter((r) => {
    // Text search (title + location + tags)
    if (search) {
      const q = search.toLowerCase();
      const matchesTitle = r.title?.toLowerCase().includes(q);
      const matchesLocation = (r.location || '').toLowerCase().includes(q);
      const matchesTags = (r.tags || []).some((t: string) => t.toLowerCase().includes(q));
      const matchesTagline = (r.tagline || '').toLowerCase().includes(q);
      if (!matchesTitle && !matchesLocation && !matchesTags && !matchesTagline) return false;
    }

    // District filter
    if (filters.district && r.district !== filters.district) return false;

    // Service type filter
    if (filters.serviceType && r.service_type !== filters.serviceType) return false;

    // Price range filter
    if (filters.minPrice && r.priceRaw < Number(filters.minPrice)) return false;
    if (filters.maxPrice && Number(filters.maxPrice) > 0 && r.priceRaw > Number(filters.maxPrice)) return false;

    // Tag keyword search
    if (filters.tag) {
      const q = filters.tag.toLowerCase();
      const matchesTags = (r.tags || []).some((t: string) => t.toLowerCase().includes(q));
      const matchesTagline = (r.tagline || '').toLowerCase().includes(q);
      const matchesTitle = (r.title || '').toLowerCase().includes(q);
      const matchesDesc = (r.description || '').toLowerCase().includes(q);
      if (!matchesTags && !matchesTagline && !matchesTitle && !matchesDesc) return false;
    }

    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const paginated = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const handleViewDetails = (listing: typeof allListings[0]) => {
    setSelectedListing(listing);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Page Header */}
      <div className="bg-gradient-to-r from-primary/10 via-white to-accent/5 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-4xl font-bold text-foreground mb-1">Repair Services in Sri Lanka</h1>
          <p className="text-muted-foreground">Browse local repair listings by service type and district</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Bar */}
        <div className="flex gap-3 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search repair services..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <div className="flex gap-8">
          {/* Left Sidebar */}
          <div className="w-full md:w-72 flex-shrink-0 flex flex-col" style={{ minHeight: 'calc(100vh - 600px)' }}>
            <div className="flex-1">
              <div className="sticky top-32">
                <RepairFilter onFilterChange={setFilters} />
              </div>
            </div>
            <div className="mt-auto pt-6">
              <PostAdSection />
            </div>
          </div>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            <p className="text-muted-foreground text-sm mb-5">{filtered.length} service{filtered.length !== 1 ? 's' : ''} found</p>
            {filtered.length === 0 ? (
              <div className="text-center py-16 bg-white border border-border rounded-2xl">
                <p className="text-muted-foreground mb-3">No repair services found.</p>
                <p className="text-sm text-muted-foreground/60">Try adjusting your filters</p>
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-5">
                  {interleaveAds(paginated, sponsoredAds, currentPage - 1).map((item, i) => {
                    if ('isAd' in item) {
                      return (
                        <AdCard
                          key={item.id}
                          ad={item}
                          style={{ animationDelay: `${i * 0.04}s` }}
                        />
                      );
                    }
                    const listing = item as typeof filtered[0];
                    return (
                      <FeedListingCard
                        key={listing.id ?? i}
                        {...listing}
                        theme="amber"
                        onViewDetails={() => handleViewDetails(listing)}
                        style={{ animationDelay: `${i * 0.04}s` }}
                      />
                    );
                  })}
                </div>
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-3 mt-8">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-border bg-white text-sm font-medium hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronLeft className="h-4 w-4" /> Previous
                    </button>
                    <span className="text-sm text-muted-foreground">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-border bg-white text-sm font-medium hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      Next <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>

      <ListingDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        listing={selectedListing}
        listingType="repair"
      />

      <CategorySeoContent category="repair" />
      <Footer />
    </div>
  );
}
