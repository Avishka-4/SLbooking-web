'use client'

import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { ListingCard } from '../../components/ListingCard';
import { RentalsFilter, RentalsFilters } from '../../components/RentalsFilter';
import { PostAdSection } from '../../components/PostAdSection';
import { ListingDetailModal } from '../../components/ListingDetailModal';
import { Search } from 'lucide-react';
import { useState } from 'react';

const allRentals = [
  { 
    image: 'https://images.unsplash.com/photo-1594873604892-b599f847e859?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBhcGFydG1lbnQlMjBpbnRlcmlvcnxlbnwxfHx8fDE3NzM4MzY0NDR8MA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Modern Apartment in City Center', 
    location: 'Colombo 3', 
    district: 'Colombo',
    town: 'Colombo 3',
    price: 'Rs 15,000/night', 
    rating: 4.9, 
    reviews: 128, 
    type: 'Apartment', 
    minPrice: 15000,
    maxGuests: 4,
    bedrooms: 2,
    bathrooms: 2,
    amenities: ['WiFi', 'AC', 'Kitchen', 'Parking', 'TV', 'Hot Water'],
    description: 'Beautiful modern apartment in the heart of Colombo with stunning city views. Perfect for business travelers and families.',
    checkInTime: '2:00 PM',
    checkOutTime: '11:00 AM',
    hostName: 'Saman Perera',
    hostPhone: '+94 77 123 4567',
    hostEmail: 'saman@example.com',
    hostRating: 4.8,
    hostListings: 3,
  },
  { 
    image: 'https://images.unsplash.com/photo-1598635031829-4bfae29d33eb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjB2aWxsYSUyMGV4dGVyaW9yfGVufDF8fHx8MTc3Mzk0NjI0OHww&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Luxury Villa with Ocean View', 
    location: 'Galle', 
    district: 'Galle',
    town: 'Galle',
    price: 'Rs 45,000/night', 
    rating: 5.0, 
    reviews: 89, 
    type: 'Villa', 
    minPrice: 45000,
    maxGuests: 8,
    bedrooms: 4,
    bathrooms: 3,
    amenities: ['WiFi', 'AC', 'Kitchen', 'Pool', 'Garden', 'Security', 'Balcony'],
    description: 'Stunning luxury villa with breathtaking ocean views. Features private pool, garden, and modern amenities. Ideal for large families and groups.',
    checkInTime: '1:00 PM',
    checkOutTime: '12:00 PM',
    hostName: 'Nimali Fernando',
    hostPhone: '+94 71 987 6543',
    hostEmail: 'nimali@example.com',
    hostRating: 5.0,
    hostListings: 5,
  },
  { 
    image: 'https://images.unsplash.com/photo-1654024439475-c12d4c218582?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb3p5JTIwYmVhY2glMjBob3VzZXxlbnwxfHx8fDE3NzM5NDYyNDh8MA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Cozy Beach House', 
    location: 'Bentota', 
    district: 'Galle',
    town: 'Bentota',
    price: 'Rs 25,000/night', 
    rating: 4.8, 
    reviews: 156, 
    type: 'House', 
    minPrice: 25000,
    maxGuests: 6,
    bedrooms: 3,
    bathrooms: 2,
    amenities: ['WiFi', 'Kitchen', 'Parking', 'Garden', 'Hot Water'],
    description: 'Charming beach house just steps from the ocean. Perfect for a relaxing getaway with family and friends.',
    checkInTime: '3:00 PM',
    checkOutTime: '10:00 AM',
    hostName: 'Kamal Silva',
    hostPhone: '+94 76 555 1234',
    hostEmail: 'kamal@example.com',
    hostRating: 4.7,
    hostListings: 2,
  },
  { 
    image: 'https://images.unsplash.com/photo-1594873604892-b599f847e859?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBhcGFydG1lbnQlMjBpbnRlcmlvcnxlbnwxfHx8fDE3NzM4MzY0NDR8MA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Studio Apartment Downtown', 
    location: 'Kandy', 
    district: 'Kandy',
    town: 'Kandy',
    price: 'Rs 12,000/night', 
    rating: 4.7, 
    reviews: 94, 
    type: 'Apartment', 
    minPrice: 12000,
    maxGuests: 2,
    bedrooms: 1,
    bathrooms: 1,
    amenities: ['WiFi', 'AC', 'Kitchen', 'TV'],
    description: 'Cozy studio apartment in downtown Kandy, perfect for couples or solo travelers.',
    checkInTime: '2:00 PM',
    checkOutTime: '11:00 AM',
  },
  { 
    image: 'https://images.unsplash.com/photo-1598635031829-4bfae29d33eb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjB2aWxsYSUyMGV4dGVyaW9yfGVufDF8fHx8MTc3Mzk0NjI0OHww&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Hillside Villa Retreat', 
    location: 'Nuwara Eliya', 
    district: 'Nuwara Eliya',
    town: 'Nuwara Eliya',
    price: 'Rs 38,000/night', 
    rating: 4.9, 
    reviews: 112, 
    type: 'Villa', 
    minPrice: 38000,
    maxGuests: 10,
    bedrooms: 5,
    bathrooms: 4,
    amenities: ['WiFi', 'Kitchen', 'Parking', 'Garden', 'Hot Water', 'Balcony'],
    description: 'Spacious hillside villa with stunning mountain views in Nuwara Eliya.',
    checkInTime: '1:00 PM',
    checkOutTime: '11:00 AM',
  },
  { 
    image: 'https://images.unsplash.com/photo-1654024439475-c12d4c218582?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb3p5JTIwYmVhY2glMjBob3VzZXxlbnwxfHx8fDE3NzM5NDYyNDh8MA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Beachfront Cottage', 
    location: 'Mirissa', 
    district: 'Matara',
    town: 'Mirissa',
    price: 'Rs 28,000/night', 
    rating: 4.8, 
    reviews: 203, 
    type: 'Cottage', 
    minPrice: 28000,
    maxGuests: 5,
    bedrooms: 2,
    bathrooms: 2,
    amenities: ['WiFi', 'Kitchen', 'Garden', 'Hot Water'],
    description: 'Beautiful beachfront cottage with direct beach access in Mirissa.',
    checkInTime: '2:00 PM',
    checkOutTime: '10:00 AM',
  },
  { 
    image: 'https://images.unsplash.com/photo-1594873604892-b599f847e859?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBhcGFydG1lbnQlMjBpbnRlcmlvcnxlbnwxfHx8fDE3NzM4MzY0NDR8MA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Garden Cottage – Kandy Hills', 
    location: 'Kandy', 
    district: 'Kandy',
    town: 'Kandy',
    price: 'Rs 18,000/night', 
    rating: 4.6, 
    reviews: 78, 
    type: 'Cottage', 
    minPrice: 18000,
    maxGuests: 4,
    bedrooms: 2,
    bathrooms: 1,
    amenities: ['WiFi', 'Kitchen', 'Garden'],
    description: 'Peaceful garden cottage nestled in the Kandy hills.',
    checkInTime: '3:00 PM',
    checkOutTime: '11:00 AM',
  },
  { 
    image: 'https://images.unsplash.com/photo-1598635031829-4bfae29d33eb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjB2aWxsYSUyMGV4dGVyaW9yfGVufDF8fHx8MTc3Mzk0NjI0OHww&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Heritage House – Galle Fort', 
    location: 'Galle', 
    district: 'Galle',
    town: 'Galle Fort',
    price: 'Rs 32,000/night', 
    rating: 5.0, 
    reviews: 145, 
    type: 'House', 
    minPrice: 32000,
    maxGuests: 7,
    bedrooms: 3,
    bathrooms: 3,
    amenities: ['WiFi', 'AC', 'Kitchen', 'Security'],
    description: 'Historic heritage house in Galle Fort with modern amenities.',
    checkInTime: '2:00 PM',
    checkOutTime: '11:00 AM',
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
                {filtered.map((rental, i) => (
                  <ListingCard 
                    key={i} 
                    {...rental} 
                    onViewDetails={() => handleViewDetails(rental)}
                  />
                ))}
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