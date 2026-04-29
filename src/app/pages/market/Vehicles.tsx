'use client'

import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { ListingCard } from '../../components/ListingCard';
import { VehiclesFilter, VehiclesFilters } from '../../components/VehiclesFilter';
import { PostAdSection } from '../../components/PostAdSection';
import { ListingDetailModal } from '../../components/ListingDetailModal';
import { Search } from 'lucide-react';
import { useState } from 'react';

const allVehicles = [
  { 
    image: 'https://images.unsplash.com/photo-1615908397724-6dc711db34a7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBjYXIlMjBTVVZ8ZW58MXx8fHwxNzczOTQ2MjUyfDA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Luxury SUV 2024', 
    location: 'Colombo', 
    district: 'Colombo', 
    type: 'suv', 
    price: 'Rs 18,000/day', 
    rating: 4.8, 
    reviews: 67,
    vehicleType: 'SUV',
    year: '2024',
    fuelType: 'Diesel',
    transmission: 'Automatic',
    seatingCapacity: 7,
    features: ['AC', 'GPS', 'Bluetooth', 'Cruise Control', 'Leather Seats', 'Sunroof'],
    description: 'Luxury SUV perfect for family trips and long journeys. Spacious and comfortable with modern features.',
    hostName: 'Rohan Mendis',
    hostPhone: '+94 77 234 5678',
    hostRating: 4.9,
  },
  { 
    image: 'https://images.unsplash.com/photo-1758990090475-5d2da7be129c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3RvcmN5Y2xlJTIwYmlrZSUyMHRyYW5zcG9ydHxlbnwxfHx8fDE3NzM5NDYyNTN8MA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Sport Motorcycle', 
    location: 'Negombo', 
    district: 'Gampaha', 
    type: 'motorbike', 
    price: 'Rs 5,000/day', 
    rating: 4.9, 
    reviews: 143,
    vehicleType: 'Motorcycle',
    year: '2023',
    fuelType: 'Petrol',
    transmission: 'Manual',
    seatingCapacity: 2,
    features: ['Helmet Included', 'Storage Box', 'USB Charger'],
    description: 'High-performance sport motorcycle for adventure enthusiasts.',
    hostName: 'Tharaka Fernando',
    hostPhone: '+94 76 345 6789',
  },
  { 
    image: 'https://images.unsplash.com/photo-1615908397724-6dc711db34a7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBjYXIlMjBTVVZ8ZW58MXx8fHwxNzczOTQ2MjUyfDA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Family Sedan 2023', 
    location: 'Kandy', 
    district: 'Kandy', 
    type: 'car', 
    price: 'Rs 12,000/day', 
    rating: 4.7, 
    reviews: 89,
    vehicleType: 'Sedan',
    year: '2023',
    fuelType: 'Hybrid',
    transmission: 'Automatic',
    seatingCapacity: 5,
    features: ['AC', 'GPS', 'Bluetooth', 'Backup Camera'],
    description: 'Comfortable family sedan with excellent fuel efficiency.',
  },
  { 
    image: 'https://images.unsplash.com/photo-1758990090475-5d2da7be129c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3RvcmN5Y2xlJTIwYmlrZSUyMHRyYW5zcG9ydHxlbnwxfHx8fDE3NzM5NDYyNTN8MA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Scooter – City Ride', 
    location: 'Colombo 7', 
    district: 'Colombo', 
    type: 'motorbike', 
    price: 'Rs 2,500/day', 
    rating: 4.6, 
    reviews: 234,
    vehicleType: 'Scooter',
    year: '2024',
    fuelType: 'Petrol',
    transmission: 'Automatic',
    seatingCapacity: 2,
    features: ['Helmet Included', 'Storage Box'],
    description: 'Easy-to-ride scooter perfect for city commuting.',
  },
  { 
    image: 'https://images.unsplash.com/photo-1615908397724-6dc711db34a7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBjYXIlMjBTVVZ8ZW58MXx8fHwxNzczOTQ2MjUyfDA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Premium SUV with Driver', 
    location: 'Galle', 
    district: 'Galle', 
    type: 'suv', 
    price: 'Rs 22,000/day', 
    rating: 5.0, 
    reviews: 56,
    vehicleType: 'SUV',
    year: '2024',
    fuelType: 'Diesel',
    transmission: 'Automatic',
    seatingCapacity: 7,
    features: ['Professional Driver', 'AC', 'GPS', 'Bluetooth', 'Leather Seats'],
    description: 'Premium SUV with experienced driver for comfortable tours.',
  },
  { 
    image: 'https://images.unsplash.com/photo-1615908397724-6dc711db34a7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBjYXIlMjBTVVZ8ZW58MXx8fHwxNzczOTQ2MjUyfDA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Electric Car 2024', 
    location: 'Colombo 3', 
    district: 'Colombo', 
    type: 'car', 
    price: 'Rs 15,000/day', 
    rating: 4.9, 
    reviews: 72,
    vehicleType: 'Electric Car',
    year: '2024',
    fuelType: 'Electric',
    transmission: 'Automatic',
    seatingCapacity: 5,
    features: ['AC', 'GPS', 'Bluetooth', 'Fast Charging'],
    description: 'Modern electric car with zero emissions and low operating costs.',
  },
  { 
    image: 'https://images.unsplash.com/photo-1758990090475-5d2da7be129c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3RvcmN5Y2xlJTIwYmlrZSUyMHRyYW5zcG9ydHxlbnwxfHx8fDE3NzM5NDYyNTN8MA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Adventure Bike', 
    location: 'Nuwara Eliya', 
    district: 'Nuwara Eliya', 
    type: 'motorbike', 
    price: 'Rs 7,500/day', 
    rating: 4.8, 
    reviews: 98,
    vehicleType: 'Adventure Bike',
    year: '2023',
    fuelType: 'Petrol',
    transmission: 'Manual',
    seatingCapacity: 2,
    features: ['Helmet Included', 'Panniers', 'GPS', 'USB Charger'],
    description: 'Rugged adventure bike perfect for mountain roads and off-road trails.',
  },
  { 
    image: 'https://images.unsplash.com/photo-1615908397724-6dc711db34a7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBjYXIlMjBTVVZ8ZW58MXx8fHwxNzczOTQ2MjUyfDA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Compact Car – Economy', 
    location: 'Bentota', 
    district: 'Galle', 
    type: 'car', 
    price: 'Rs 8,000/day', 
    rating: 4.5, 
    reviews: 156,
    vehicleType: 'Compact',
    year: '2023',
    fuelType: 'Petrol',
    transmission: 'Manual',
    seatingCapacity: 5,
    features: ['AC', 'Bluetooth'],
    description: 'Affordable compact car ideal for budget-conscious travelers.',
  },
];

export default function Vehicles() {
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<VehiclesFilters>({
    type: '',
    district: '',
  });
  const [selectedListing, setSelectedListing] = useState<typeof allVehicles[0] | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filtered = allVehicles.filter((v) => {
    // Search filter
    if (search && !v.title.toLowerCase().includes(search.toLowerCase()) && !v.location.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }

    // Type filter
    if (filters.type && v.type !== filters.type) {
      return false;
    }

    // District filter
    if (filters.district && v.district !== filters.district) {
      return false;
    }

    return true;
  });

  const handleViewDetails = (vehicle: typeof allVehicles[0]) => {
    setSelectedListing(vehicle);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Page Header */}
      <div className="bg-gradient-to-r from-primary/10 via-white to-accent/5 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-4xl font-bold text-foreground mb-1">Vehicles</h1>
          <p className="text-muted-foreground">Rent cars, SUVs, and motorbikes for your journey</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Bar */}
        <div className="flex gap-3 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search vehicles..."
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
                <VehiclesFilter onFilterChange={setFilters} />
              </div>
            </div>
            <div className="mt-auto pt-6">
              <PostAdSection />
            </div>
          </div>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            <p className="text-muted-foreground text-sm mb-5">{filtered.length} vehicles found</p>
            {filtered.length === 0 ? (
              <div className="text-center py-16 bg-white border border-border rounded-2xl">
                <p className="text-muted-foreground mb-3">No vehicles found.</p>
                <p className="text-sm text-muted-foreground/60">Try adjusting your filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map((vehicle, i) => (
                  <ListingCard 
                    key={i} 
                    {...vehicle} 
                    onViewDetails={() => handleViewDetails(vehicle)}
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
        listingType="vehicle"
      />

      <Footer />
    </div>
  );
}