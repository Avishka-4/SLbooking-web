'use client'

import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { ListingCard } from '../../components/ListingCard';
import { RentalsFilter, RentalsFilters } from '../../components/RentalsFilter';
import { PostAdSection } from '../../components/PostAdSection';
import { ListingDetailModal } from '../../components/ListingDetailModal';
import { Search } from 'lucide-react';
import { useState } from 'react';
import { AdCard } from '../../components/AdCard';
import { interleaveAds, mockAds } from '../../lib/adUtils';

const allRentals: any[] = [];


export default function Rentals() {
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<RentalsFilters>({
    location: '',
    district: '',
    localAdults: 0,
    localChildren: 0,
    foreignAdults: 0,
    foreignChildren: 0,
    checkIn: '',
    checkOut: '',
  });
  const [selectedListing, setSelectedListing] = useState<typeof allRentals[0] | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filtered = allRentals.filter((r) => {
    // Search filter
    if (search && !r.title.toLowerCase().includes(search.toLowerCase()) && !r.location.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }

    // Location filter
    if (filters.location && !r.town.toLowerCase().includes(filters.location.toLowerCase()) && !r.location.toLowerCase().includes(filters.location.toLowerCase())) {
      return false;
    }

    // District filter
    if (filters.district && r.district !== filters.district) {
      return false;
    }

    // Guest count filter
    const totalGuests = filters.localAdults + filters.localChildren + filters.foreignAdults + filters.foreignChildren;
    if (totalGuests > 0 && r.maxGuests < totalGuests) {
      return false;
    }

    return true;
  });

  const handleViewDetails = (rental: typeof allRentals[0]) => {
    setSelectedListing(rental);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Page Header */}
      <div className="bg-gradient-to-r from-primary/10 via-white to-accent/5 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-4xl font-bold text-foreground mb-1">Rentals</h1>
          <p className="text-muted-foreground">Discover your perfect stay across Sri Lanka</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Bar */}
        <div className="flex gap-3 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search rentals..."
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
                <RentalsFilter onFilterChange={setFilters} />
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
                <p className="text-muted-foreground mb-3">No rentals found.</p>
                <p className="text-sm text-muted-foreground/60">Try adjusting your filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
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
                  const rental = item as typeof filtered[0];
                  return (
                    <ListingCard
                      key={i}
                      {...rental}
                      onViewDetails={() => handleViewDetails(rental)}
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
        listingType="rental"
      />

      <Footer />
    </div>
  );
}
