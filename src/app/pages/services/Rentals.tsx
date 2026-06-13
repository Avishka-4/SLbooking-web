'use client'

import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { FeedListingCard } from '../../components/FeedListingCard';
import { RentalsFilter, RentalsFilters } from '../../components/RentalsFilter';
import { PostAdSection } from '../../components/PostAdSection';
import { ListingDetailModal } from '../../components/ListingDetailModal';
import { Search } from 'lucide-react';
import { useState } from 'react';
import { AdCard } from '../../components/AdCard';
import { interleaveAds, mockAds } from '../../lib/adUtils';

const allRentals = [
  {
    id: '1',
    title: 'Luxury Beach Villa with Private Pool',
    location: 'Bentota, Galle District',
    district: 'Galle',
    town: 'Bentota',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&h=400&fit=crop',
    price: 'LKR 25,000 / night',
    pricePerNight: 25000,
    rating: 4.8,
    reviews: 24,
    maxGuests: 8,
    bedrooms: 4,
    bathrooms: 3,
    amenities: ['WiFi', 'Pool', 'AC', 'Parking', 'Kitchen', 'TV'],
    description: 'Stunning beachfront villa with private pool and breathtaking ocean views. Perfect for large families or groups seeking a luxurious coastal escape.',
    category: 'Villa',
    type: 'villa',
    blockedDates: [{ from: '2026-07-01', to: '2026-07-15' }],
    minNights: 2,
  },
  {
    id: '2',
    title: 'Cosy Studio in Colombo City Centre',
    location: 'Colombo 3, Colombo District',
    district: 'Colombo',
    town: 'Colombo 3',
    image: 'https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?w=600&h=400&fit=crop',
    price: 'LKR 8,500 / night',
    pricePerNight: 8500,
    rating: 4.5,
    reviews: 41,
    maxGuests: 2,
    bedrooms: 1,
    bathrooms: 1,
    amenities: ['WiFi', 'AC', 'Kitchen', 'TV'],
    description: 'Modern studio apartment in the heart of Colombo, walking distance to top restaurants, shops, and the beach.',
    category: 'Studio',
    type: 'studio',
    blockedDates: [{ from: '2026-06-20', to: '2026-06-30' }],
    minNights: 1,
  },
  {
    id: '3',
    title: 'Mountain Retreat Cottage in Nuwara Eliya',
    location: 'Nuwara Eliya Town',
    district: 'Nuwara Eliya',
    town: 'Nuwara Eliya',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&h=400&fit=crop',
    price: 'LKR 12,000 / night',
    pricePerNight: 12000,
    rating: 4.9,
    reviews: 18,
    maxGuests: 5,
    bedrooms: 2,
    bathrooms: 2,
    amenities: ['WiFi', 'Kitchen', 'Hot Water', 'Garden', 'Parking'],
    description: 'Charming cottage nestled in the misty mountains of Nuwara Eliya. Wake up to cool air, lush greenery, and stunning hill country views.',
    category: 'Cottage',
    type: 'cottage',
    blockedDates: [],
    minNights: 2,
  },
  {
    id: '4',
    title: 'Heritage House in Galle Fort',
    location: 'Galle Fort, Galle',
    district: 'Galle',
    town: 'Galle Fort',
    image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600&h=400&fit=crop',
    price: 'LKR 18,000 / night',
    pricePerNight: 18000,
    rating: 4.7,
    reviews: 35,
    maxGuests: 6,
    bedrooms: 3,
    bathrooms: 2,
    amenities: ['WiFi', 'AC', 'Kitchen', 'TV', 'Balcony'],
    description: 'Step back in time in this beautifully restored colonial house inside Galle Fort, a UNESCO World Heritage Site. Rooftop terrace with ocean views.',
    category: 'House',
    type: 'house',
    blockedDates: [{ from: '2026-08-01', to: '2026-08-20' }],
    minNights: 3,
  },
  {
    id: '5',
    title: 'Modern Apartment Near Kandy Lake',
    location: 'Kandy City, Kandy District',
    district: 'Kandy',
    town: 'Kandy',
    image: 'https://images.unsplash.com/photo-1516455590571-18256e5bb9ff?w=600&h=400&fit=crop',
    price: 'LKR 7,000 / night',
    pricePerNight: 7000,
    rating: 4.3,
    reviews: 52,
    maxGuests: 4,
    bedrooms: 2,
    bathrooms: 1,
    amenities: ['WiFi', 'AC', 'TV', 'Hot Water', 'Parking'],
    description: 'Comfortable modern apartment just 5 minutes walk from Kandy Lake and the famous Temple of the Tooth. Ideal for couples or small families.',
    category: 'Apartment',
    type: 'apartment',
    blockedDates: [],
    minNights: 1,
  },
  {
    id: '6',
    title: 'Mirissa Surf Bungalow',
    location: 'Mirissa Beach, Matara',
    district: 'Matara',
    town: 'Mirissa',
    image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=600&h=400&fit=crop',
    price: 'LKR 14,000 / night',
    pricePerNight: 14000,
    rating: 4.6,
    reviews: 29,
    maxGuests: 4,
    bedrooms: 2,
    bathrooms: 1,
    amenities: ['WiFi', 'Kitchen', 'Balcony', 'Hot Water'],
    description: 'Laid-back surf bungalow steps from Mirissa beach. Watch whale pods from your terrace and walk to the best surf spots on the south coast.',
    category: 'Bungalow',
    type: 'cottage',
    blockedDates: [{ from: '2026-06-25', to: '2026-07-05' }],
    minNights: 2,
  },
];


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

  const totalFilterGuests =
    filters.localAdults + filters.localChildren + filters.foreignAdults + filters.foreignChildren;

  const filtered = allRentals.filter((r) => {
    if (
      search &&
      !r.title.toLowerCase().includes(search.toLowerCase()) &&
      !r.location.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }

    if (
      filters.location &&
      !r.town.toLowerCase().includes(filters.location.toLowerCase()) &&
      !r.location.toLowerCase().includes(filters.location.toLowerCase())
    ) {
      return false;
    }

    if (filters.district && r.district !== filters.district) {
      return false;
    }

    if (totalFilterGuests > 0 && r.maxGuests < totalFilterGuests) {
      return false;
    }

    if (filters.checkIn && filters.checkOut && filters.checkOut > filters.checkIn) {
      const hasConflict = (r.blockedDates ?? []).some(
        (block: { from: string; to: string }) =>
          filters.checkIn <= block.to && filters.checkOut >= block.from,
      );
      if (hasConflict) return false;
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
                  const rental = item as typeof filtered[0];
                  return (
                    <FeedListingCard
                      key={i}
                      {...rental}
                      theme="emerald"
                      checkInDate={filters.checkIn || undefined}
                      checkOutDate={filters.checkOut || undefined}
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
        filterCheckIn={filters.checkIn}
        filterCheckOut={filters.checkOut}
        filterGuests={totalFilterGuests}
      />

      <Footer />
    </div>
  );
}
