'use client'

import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { CategorySeoContent } from '../../components/CategorySeoContent';
import { FeedListingCard } from '../../components/FeedListingCard';
import { LifestyleFilter, LifestyleFilters } from '../../components/LifestyleFilter';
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
  const price = item.price != null
    ? `Rs ${Number(item.price).toLocaleString()}${item.price_unit ? `/${item.price_unit}` : ''}`
    : 'Price on request';
  return {
    ...item,
    image: item.images?.[0] ?? '',
    location: item.address ?? item.district ?? '',
    googleMapsUrl: item.google_maps_url ?? null,
    price,
    rating: Number(item.avg_rating ?? 0),
    reviews: Number(item.review_count ?? 0),
    hostName: item.host_name ?? undefined,
    hostPhone: item.host_phone ?? undefined,
    hostEmail: item.host_email ?? undefined,
  };
}

export default function LifestyleServices() {
  const sponsoredAds = useSponsoredAds();
  const [allServices, setAllServices] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<LifestyleFilters>({
    category: '',
    district: '',
  });
  const [selectedListing, setSelectedListing] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    api.get<{ data: any[] }>('/api/listings?category=lifestyle&status=active&limit=50')
      .then((res) => setAllServices((res.data ?? []).map(mapListing)))
      .catch(() => setAllServices([]));
  }, []);

  useEffect(() => { setCurrentPage(1); }, [search, filters]);

  const filtered = allServices.filter((s) => {
    if (search && !s.title.toLowerCase().includes(search.toLowerCase()) && !(s.location || '').toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    if (filters.category && s.category !== filters.category) {
      return false;
    }
    if (filters.district && s.district !== filters.district) {
      return false;
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const paginated = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const handleViewDetails = (service: typeof allServices[0]) => {
    setSelectedListing(service);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Page Header */}
      <div className="bg-gradient-to-r from-primary/10 via-white to-accent/5 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-4xl font-bold text-foreground mb-1">Lifestyle Services &amp; Clothing Rentals in Sri Lanka</h1>
          <p className="text-muted-foreground">Find occasion wear, salons, massage, spa, and wellness listings</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Bar */}
        <div className="flex gap-3 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search lifestyle services..."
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
                <LifestyleFilter onFilterChange={setFilters} />
              </div>
            </div>
            <div className="mt-auto pt-6">
              <PostAdSection />
            </div>
          </div>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            <p className="text-muted-foreground text-sm mb-5">{filtered.length} services found</p>
            {filtered.length === 0 ? (
              <div className="text-center py-16 bg-white border border-border rounded-2xl">
                <p className="text-muted-foreground mb-3">No services found.</p>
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
                    const service = item as typeof filtered[0];
                    return (
                      <FeedListingCard
                        key={service.id ?? i}
                        {...service}
                        theme="purple"
                        onViewDetails={() => handleViewDetails(service)}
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
                    <span className="text-sm text-muted-foreground">Page {currentPage} of {totalPages}</span>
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
        listingType="lifestyle"
      />

      <CategorySeoContent category="lifestyle" />
      <Footer />
    </div>
  );
}
