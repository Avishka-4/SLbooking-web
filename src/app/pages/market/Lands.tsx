'use client'

import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { ListingCard } from '../../components/ListingCard';
import { LandsFilter, LandsFilters } from '../../components/LandsFilter';
import { PostAdSection } from '../../components/PostAdSection';
import { ListingDetailModal } from '../../components/ListingDetailModal';
import { Search } from 'lucide-react';
import { useState } from 'react';

const allLands = [
  { 
    image: 'https://images.unsplash.com/photo-1700025381480-8297144a18f7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZ3JpY3VsdHVyYWwlMjBsYW5kJTIwZmFybXxlbnwxfHx8fDE3NzM5NDYyNTV8MA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: '5 Acres Agricultural Land', 
    location: 'Kurunegala', 
    district: 'Kurunegala', 
    town: 'Kurunegala', 
    priceValue: 2500000, 
    area: 5, 
    areaUnit: 'acres', 
    price: 'Rs 2.5M', 
    rating: 4.7, 
    reviews: 23,
    landSize: '5 Acres',
    landType: 'Agricultural',
    ownership: 'Freehold',
    zoning: 'Agricultural Zone',
    utilities: ['Electricity', 'Water', 'Road Access'],
    roadAccess: 'Main Road (100m)',
    description: 'Fertile agricultural land perfect for farming. Good water access and electricity connection available.',
    hostName: 'Thilak Properties',
    hostPhone: '+94 77 999 1111',
  },
  { 
    image: 'https://images.unsplash.com/photo-1700025381480-8297144a18f7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZ3JpY3VsdHVyYWwlMjBsYW5kJTIwZmFybXxlbnwxfHx8fDE3NzM5NDYyNTV8MA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Residential Plot – 15 Perches', 
    location: 'Colombo 5', 
    district: 'Colombo', 
    town: 'Colombo 5', 
    priceValue: 12500000, 
    area: 15, 
    areaUnit: 'perches', 
    price: 'Rs 12.5M', 
    rating: 4.9, 
    reviews: 34,
    landSize: '15 Perches',
    landType: 'Residential',
    ownership: 'Freehold',
    zoning: 'Residential',
    utilities: ['Electricity', 'Water', 'Sewerage', 'Telephone'],
    roadAccess: 'Main Road Frontage',
    description: 'Prime residential plot in a highly sought-after location. All utilities available. Perfect for building your dream home.',
    hostName: 'Metro Land Sales',
    hostPhone: '+94 11 222 3333',
    hostEmail: 'info@metroland.lk',
  },
  { 
    image: 'https://images.unsplash.com/photo-1700025381480-8297144a18f7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZ3JpY3VsdHVyYWwlMjBsYW5kJTIwZmFybXxlbnwxfHx8fDE3NzM5NDYyNTV8MA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Commercial Property', 
    location: 'Kandy', 
    district: 'Kandy', 
    town: 'Kandy', 
    priceValue: 8500000, 
    area: 25, 
    areaUnit: 'perches', 
    price: 'Rs 8.5M', 
    rating: 4.8, 
    reviews: 18,
    landSize: '25 Perches',
    landType: 'Commercial',
    ownership: 'Freehold',
    zoning: 'Commercial Zone',
    utilities: ['Electricity', 'Water', 'Three-Phase Power'],
    roadAccess: 'Main Road (Direct)',
    description: 'Excellent commercial property with high visibility on main road. Ideal for retail, office, or showroom.',
  },
  { 
    image: 'https://images.unsplash.com/photo-1700025381480-8297144a18f7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZ3JpY3VsdHVyYWwlMjBsYW5kJTIwZmFybXxlbnwxfHx8fDE3NzM5NDYyNTV8MA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Coconut Estate – 10 Acres', 
    location: 'Galle', 
    district: 'Galle', 
    town: 'Galle', 
    priceValue: 15000000, 
    area: 10, 
    areaUnit: 'acres', 
    price: 'Rs 15M', 
    rating: 4.9, 
    reviews: 27,
    landSize: '10 Acres',
    landType: 'Agricultural (Coconut Estate)',
    ownership: 'Freehold',
    zoning: 'Agricultural',
    utilities: ['Electricity', 'Well Water'],
    roadAccess: 'Tar Road',
    description: 'Productive coconut estate with mature trees. Steady income potential from coconut harvesting.',
  },
  { 
    image: 'https://images.unsplash.com/photo-1700025381480-8297144a18f7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZ3JpY3VsdHVyYWwlMjBsYW5kJTIwZmFybXxlbnwxfHx8fDE3NzM5NDYyNTV8MA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Land with Lake View', 
    location: 'Nuwara Eliya', 
    district: 'Nuwara Eliya', 
    town: 'Nuwara Eliya', 
    priceValue: 6800000, 
    area: 40, 
    areaUnit: 'perches', 
    price: 'Rs 6.8M', 
    rating: 4.8, 
    reviews: 15,
    landSize: '40 Perches',
    landType: 'Residential/Retreat',
    ownership: 'Freehold',
    zoning: 'Residential',
    utilities: ['Electricity', 'Water'],
    roadAccess: 'Paved Road (50m)',
    description: 'Scenic land with stunning lake views. Perfect location for a holiday home or retreat center.',
  },
  { 
    image: 'https://images.unsplash.com/photo-1700025381480-8297144a18f7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZ3JpY3VsdHVyYWwlMjBsYW5kJTIwZmFybXxlbnwxfHx8fDE3NzM5NDYyNTV8MA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Main Road Frontage Land', 
    location: 'Negombo', 
    district: 'Gampaha', 
    town: 'Negombo', 
    priceValue: 9500000, 
    area: 18, 
    areaUnit: 'perches', 
    price: 'Rs 9.5M', 
    rating: 4.7, 
    reviews: 21,
    landSize: '18 Perches',
    landType: 'Commercial',
    ownership: 'Freehold',
    zoning: 'Mixed Use',
    utilities: ['Electricity', 'Water', 'Three-Phase Power'],
    roadAccess: 'Main Road Frontage (60ft)',
    description: 'Excellent commercial land with wide main road frontage. High traffic area, ideal for business.',
  },
  { 
    image: 'https://images.unsplash.com/photo-1700025381480-8297144a18f7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZ3JpY3VsdHVyYWwlMjBsYW5kJTIwZmFybXxlbnwxfHx8fDE3NzM5NDYyNTV8MA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Tea Estate – 25 Acres', 
    location: 'Nuwara Eliya', 
    district: 'Nuwara Eliya', 
    town: 'Nuwara Eliya', 
    priceValue: 35000000, 
    area: 25, 
    areaUnit: 'acres', 
    price: 'Rs 35M', 
    rating: 5.0, 
    reviews: 9,
    landSize: '25 Acres',
    landType: 'Tea Estate',
    ownership: 'Freehold',
    zoning: 'Agricultural',
    utilities: ['Electricity', 'Natural Springs'],
    roadAccess: 'Estate Road',
    description: 'Beautiful tea estate with active cultivation. Includes factory access and worker quarters. Established plantation.',
  },
  { 
    image: 'https://images.unsplash.com/photo-1700025381480-8297144a18f7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZ3JpY3VsdHVyYWwlMjBsYW5kJTIwZmFybXxlbnwxfHx8fDE3NzM5NDYyNTV8MA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Corner Residential Plot – 20P', 
    location: 'Colombo 5', 
    district: 'Colombo', 
    town: 'Colombo 5', 
    priceValue: 18000000, 
    area: 20, 
    areaUnit: 'perches', 
    price: 'Rs 18M', 
    rating: 4.9, 
    reviews: 42,
    landSize: '20 Perches',
    landType: 'Residential',
    ownership: 'Freehold',
    zoning: 'Residential',
    utilities: ['Electricity', 'Water', 'Sewerage', 'Telephone', 'Fiber Internet'],
    roadAccess: 'Corner Plot - Two Road Access',
    description: 'Premium corner residential plot in exclusive neighborhood. Full utilities and dual road access.',
  },
];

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
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map((land, i) => (
                  <ListingCard 
                    key={i} 
                    {...land} 
                    onViewDetails={() => handleViewDetails(land)}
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
        listingType="land"
      />

      <Footer />
    </div>
  );
}
