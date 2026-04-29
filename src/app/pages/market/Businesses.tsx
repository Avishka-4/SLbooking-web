'use client'

import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { ListingCard } from '../../components/ListingCard';
import { BusinessesFilter, BusinessesFilters } from '../../components/BusinessesFilter';
import { PostAdSection } from '../../components/PostAdSection';
import { ListingDetailModal } from '../../components/ListingDetailModal';
import { Search } from 'lucide-react';
import { useState } from 'react';

const allBusinesses = [
  { 
    image: 'https://images.unsplash.com/photo-1723465308831-29da05e011f3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBob3RlbCUyMGV4dGVyaW9yfGVufDF8fHx8MTc3Mzk0NjI1MHww&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Grand Luxury Hotel', 
    location: 'Colombo 3', 
    district: 'Colombo', 
    town: 'Colombo 3', 
    type: 'hotel', 
    capacity: 200, 
    pricePerPlate: 5000, 
    amenities: ['AC', 'Parking', 'WiFi', 'Bar'], 
    price: 'Rs 85,000/event', 
    rating: 4.9, 
    reviews: 342,
    businessType: 'Luxury Hotel & Event Venue',
    established: '2010',
    employees: '50-100',
    services: ['Wedding Receptions', 'Corporate Events', 'Conferences', 'Birthday Parties', 'Catering Services'],
    openingHours: '24/7 (Events by reservation)',
    description: 'Premier luxury hotel offering world-class event facilities with professional catering services. Perfect for weddings and corporate events.',
    hostName: 'Grand Hotels Ltd',
    hostPhone: '+94 11 777 8888',
    hostEmail: 'events@grandhotel.lk',
  },
  { 
    image: 'https://images.unsplash.com/photo-1521543387600-c745f8e83d77?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3ZWRkaW5nJTIwdmVudWUlMjBoYWxsfGVufDF8fHx8MTc3Mzk0NjI1MXww&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Royal Wedding Hall', 
    location: 'Kandy', 
    district: 'Kandy', 
    town: 'Kandy', 
    type: 'banquet', 
    capacity: 500, 
    pricePerPlate: 3500, 
    amenities: ['AC', 'Parking', 'Garden'], 
    price: 'Rs 125,000/event', 
    rating: 5.0, 
    reviews: 187,
    businessType: 'Banquet Hall',
    established: '2015',
    employees: '20-50',
    services: ['Wedding Ceremonies', 'Reception Halls', 'Stage Decoration', 'Audio/Visual Equipment', 'Parking Management'],
    openingHours: '9:00 AM - 11:00 PM',
    description: 'Spacious banquet hall with beautiful garden area. Ideal for large-scale weddings and celebrations.',
    hostName: 'Royal Events',
    hostPhone: '+94 81 222 3333',
  },
  { 
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyZXN0YXVyYW50JTIwaW50ZXJpb3J8ZW58MXx8fHwxNzM5OTQ2MzUyfDA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Seaside Seafood Restaurant', 
    location: 'Bentota', 
    district: 'Galle', 
    town: 'Bentota', 
    type: 'restaurant', 
    capacity: 150, 
    pricePerPlate: 2500, 
    amenities: ['Sea View', 'Parking', 'WiFi'], 
    cuisine: 'Seafood', 
    price: 'Rs 2,500/plate', 
    rating: 4.8, 
    reviews: 256,
    businessType: 'Seafood Restaurant',
    established: '2018',
    employees: '10-20',
    services: ['Fresh Seafood', 'Grilled Fish', 'Prawns Specialties', 'Private Dining', 'Event Catering'],
    openingHours: '11:00 AM - 10:00 PM',
    description: 'Premium seafood restaurant with stunning ocean views. Fresh catch daily from local fishermen.',
  },
  { 
    image: 'https://images.unsplash.com/photo-1521543387600-c745f8e83d77?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3ZWRkaW5nJTIwdmVudWUlMjBoYWxsfGVufDF8fHx8MTc3Mzk0NjI1MXww&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Garden Event Venue', 
    location: 'Galle', 
    district: 'Galle', 
    town: 'Galle', 
    type: 'banquet', 
    capacity: 300, 
    pricePerPlate: 4000, 
    amenities: ['Garden', 'Parking', 'Non-AC'], 
    price: 'Rs 75,000/event', 
    rating: 4.7, 
    reviews: 143,
    businessType: 'Outdoor Venue',
    established: '2012',
    employees: '15-30',
    services: ['Outdoor Weddings', 'Garden Parties', 'Photography Sessions', 'Decoration Services'],
    openingHours: '8:00 AM - 10:00 PM',
    description: 'Beautiful garden venue with lush greenery, perfect for outdoor ceremonies and events.',
  },
  { 
    image: 'https://images.unsplash.com/photo-1723465308831-29da05e011f3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBob3RlbCUyMGV4dGVyaW9yfGVufDF8fHx8MTc3Mzk0NjI1MHww&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Mountain View Hotel', 
    location: 'Nuwara Eliya', 
    district: 'Nuwara Eliya', 
    town: 'Nuwara Eliya', 
    type: 'hotel', 
    capacity: 100, 
    pricePerPlate: 6000, 
    amenities: ['AC', 'Parking', 'WiFi', 'Bar'], 
    price: 'Rs 68,000/event', 
    rating: 4.9, 
    reviews: 198,
    businessType: 'Boutique Hotel',
    established: '2008',
    employees: '30-50',
    services: ['Event Hosting', 'Accommodation', 'Restaurant', 'Bar Services'],
    openingHours: '24/7',
    description: 'Charming boutique hotel nestled in the mountains with breathtaking views and cozy event spaces.',
  },
  { 
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyZXN0YXVyYW50JTIwaW50ZXJpb3J8ZW58MXx8fHwxNzM5OTQ2MzUyfDA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Italian Fine Dining', 
    location: 'Colombo 7', 
    district: 'Colombo', 
    town: 'Colombo 7', 
    type: 'restaurant', 
    capacity: 80, 
    pricePerPlate: 8000, 
    amenities: ['AC', 'WiFi', 'Bar'], 
    cuisine: 'Italian', 
    price: 'Rs 8,000/plate', 
    rating: 5.0, 
    reviews: 234,
    businessType: 'Fine Dining Restaurant',
    established: '2016',
    employees: '15-25',
    services: ['Authentic Italian Cuisine', 'Wine Pairing', 'Private Dining Rooms', 'Chef Table Experience'],
    openingHours: '12:00 PM - 11:00 PM',
    description: 'Elegant Italian restaurant featuring authentic cuisine prepared by award-winning chefs.',
  },
  { 
    image: 'https://images.unsplash.com/photo-1723465308831-29da05e011f3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBob3RlbCUyMGV4dGVyaW9yfGVufDF8fHx8MTc3Mzk0NjI1MHww&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Boutique Beach Hotel', 
    location: 'Mirissa', 
    district: 'Matara', 
    town: 'Mirissa', 
    type: 'hotel', 
    capacity: 60, 
    pricePerPlate: 4500, 
    amenities: ['Poolside', 'Parking', 'WiFi'], 
    price: 'Rs 55,000/event', 
    rating: 4.8, 
    reviews: 122,
    businessType: 'Beach Resort',
    established: '2019',
    employees: '10-20',
    services: ['Beach Weddings', 'Poolside Events', 'Catering', 'Accommodation'],
    openingHours: '24/7',
    description: 'Intimate beachfront hotel perfect for small weddings and private events with ocean backdrop.',
  },
  { 
    image: 'https://images.unsplash.com/photo-1521543387600-c745f8e83d77?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3ZWRkaW5nJTIwdmVudWUlMjBoYWxsfGVufDF8fHx8MTc3Mzk0NjI1MXww&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Outdoor Garden Venue', 
    location: 'Negombo', 
    district: 'Gampaha', 
    town: 'Negombo', 
    type: 'banquet', 
    capacity: 250, 
    pricePerPlate: 3000, 
    amenities: ['Garden', 'Parking', 'Non-AC'], 
    price: 'Rs 60,000/event', 
    rating: 4.6, 
    reviews: 87,
    businessType: 'Event Venue',
    established: '2017',
    employees: '10-15',
    services: ['Outdoor Events', 'Stage Setup', 'Catering Support', 'Parking Management'],
    openingHours: '9:00 AM - 11:00 PM',
    description: 'Spacious outdoor venue with beautiful landscaping, ideal for daytime events and ceremonies.',
  },
];

export default function Businesses() {
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<BusinessesFilters>({
    type: '',
    district: '',
    town: '',
    minCapacity: 0,
    maxCapacity: 500,
    minPrice: 0,
    maxPrice: 100000,
    amenities: [],
    cuisine: '',
  });
  const [selectedListing, setSelectedListing] = useState<typeof allBusinesses[0] | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filtered = allBusinesses.filter((b) => {
    // Search filter
    if (search && !b.title.toLowerCase().includes(search.toLowerCase()) && !b.location.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }

    // Type filter
    if (filters.type && b.type !== filters.type) {
      return false;
    }

    // District filter
    if (filters.district && b.district !== filters.district) {
      return false;
    }

    // Town filter
    if (filters.town && !b.town.toLowerCase().includes(filters.town.toLowerCase())) {
      return false;
    }

    // Capacity filter
    if (b.capacity < filters.minCapacity || b.capacity > filters.maxCapacity) {
      return false;
    }

    // Price filter
    if (b.pricePerPlate < filters.minPrice || b.pricePerPlate > filters.maxPrice) {
      return false;
    }

    // Amenities filter
    if (filters.amenities.length > 0 && !filters.amenities.every((a) => b.amenities.includes(a))) {
      return false;
    }

    // Cuisine filter
    if (filters.cuisine && b.cuisine !== filters.cuisine) {
      return false;
    }

    return true;
  });

  const handleViewDetails = (business: typeof allBusinesses[0]) => {
    setSelectedListing(business);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Page Header */}
      <div className="bg-gradient-to-r from-primary/10 via-white to-accent/5 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-4xl font-bold text-foreground mb-1">Businesses</h1>
          <p className="text-muted-foreground">Discover event venues, hotels, and restaurants</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Bar */}
        <div className="flex gap-3 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search businesses..."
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
                <BusinessesFilter onFilterChange={setFilters} />
              </div>
            </div>
            <div className="mt-auto pt-6">
              <PostAdSection />
            </div>
          </div>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            <p className="text-muted-foreground text-sm mb-5">{filtered.length} businesses found</p>
            {filtered.length === 0 ? (
              <div className="text-center py-16 bg-white border border-border rounded-2xl">
                <p className="text-muted-foreground mb-3">No businesses found.</p>
                <p className="text-sm text-muted-foreground/60">Try adjusting your filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map((business, i) => (
                  <ListingCard 
                    key={i} 
                    {...business} 
                    onViewDetails={() => handleViewDetails(business)}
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
        listingType="business"
      />

      <Footer />
    </div>
  );
}