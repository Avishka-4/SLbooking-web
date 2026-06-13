'use client'

import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { FeedListingCard } from '../../components/FeedListingCard';
import { LandsFilter, LandsFilters } from '../../components/LandsFilter';
import { PostAdSection } from '../../components/PostAdSection';
import { ListingDetailModal } from '../../components/ListingDetailModal';
import { Search } from 'lucide-react';
import { useState } from 'react';
import { AdCard } from '../../components/AdCard';
import { interleaveAds, mockAds } from '../../lib/adUtils';

const allLands: any[] = [];


export default function Lands() {
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<LandsFilters>({
    district: '',
    town: '',
    minPrice: 0,
    maxPrice: 100000000,
    minArea: 0,
    maxArea: 100,
    areaUnit: 'perches',
  });
  const [selectedListing, setSelectedListing] = useState<typeof allLands[0] | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filtered = allLands.filter((l) => {
    // Search filter
    if (search && !l.title.toLowerCase().includes(search.toLowerCase()) && !l.location.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }

    // District filter
    if (filters.district && l.district !== filters.district) {
      return false;
    }

    // Town filter
    if (filters.town && !l.town.toLowerCase().includes(filters.town.toLowerCase())) {
      return false;
    }

    // Price filter
    if (l.priceValue < filters.minPrice || l.priceValue > filters.maxPrice) {
      return false;
    }

    // Area filter - convert to same unit for comparison
    const landArea = l.areaUnit === filters.areaUnit ? l.area : (l.areaUnit === 'acres' ? l.area * 40 : l.area / 40);
    if (landArea < filters.minArea || (filters.maxArea < 100 && landArea > filters.maxArea)) {
      return false;
    }

    return true;
  });

  const handleViewDetails = (land: typeof allLands[0]) => {
    setSelectedListing(land);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Page Header */}
      <div className="bg-gradient-to-r from-primary/10 via-white to-accent/5 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-4xl font-bold text-foreground mb-1">Lands</h1>
          <p className="text-muted-foreground">Find agricultural, residential, and commercial land</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Bar */}
        <div className="flex gap-3 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search lands..."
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
                <LandsFilter onFilterChange={setFilters} />
              </div>
            </div>
            <div className="mt-auto pt-6">
              <PostAdSection />
            </div>
          </div>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            <p className="text-muted-foreground text-sm mb-5">{filtered.length} properties found</p>
            {filtered.length === 0 ? (
              <div className="text-center py-16 bg-white border border-border rounded-2xl">
                <p className="text-muted-foreground mb-3">No land found.</p>
                <p className="text-sm text-muted-foreground/60">Try adjusting your filters</p>
              </div>
            ) : (
              <div className="flex flex-col gap-5">
                {interleaveAds(filtered, mockAds).map((item, i) => {
                  if ('isAd' in item) {
                    return (
                      <AdCard
                        key={item.id}
                        ad={item}
                        style={{ animationDelay: `${i * 0.04}s` }}
                      />
                    );
                  }
                  const land = item as typeof filtered[0];
                  return (
                    <FeedListingCard
                      key={i}
                      {...land}
                      theme="teal"
                      onViewDetails={() => handleViewDetails(land)}
                      style={{ animationDelay: `${i * 0.04}s` }}
                    />
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>

      <ListingDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        listing={selectedListing}
        listingType="land"
      />

      <Footer />
    </div>
  );
}
