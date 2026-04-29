'use client'

import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { ListingCard } from '../../components/ListingCard';
import { LifestyleFilter, LifestyleFilters } from '../../components/LifestyleFilter';
import { PostAdSection } from '../../components/PostAdSection';
import { ListingDetailModal } from '../../components/ListingDetailModal';
import { Search } from 'lucide-react';
import { useState } from 'react';

const allServices = [
  { 
    image: 'https://images.unsplash.com/photo-1737352777897-e22953991a32?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzcGElMjBtYXNzYWdlJTIwdGhlcmFweXxlbnwxfHx8fDE3NzM5NDYyNDl8MA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Luxury Spa & Massage', 
    location: 'Kandy', 
    district: 'Kandy', 
    category: 'spa', 
    price: 'Rs 8,500/session', 
    rating: 4.9, 
    reviews: 234,
    serviceType: 'Spa & Wellness',
    duration: '90 minutes',
    includes: ['Swedish Massage', 'Aromatherapy', 'Herbal Tea', 'Towels & Robes', 'Steam Bath Access'],
    description: 'Relax and rejuvenate with our luxury spa treatments. Professional therapists trained in traditional and modern techniques.',
    requirements: ['Advance booking required', 'Health conditions must be disclosed'],
    hostName: 'Wellness Paradise',
    hostPhone: '+94 77 888 9999',
    hostEmail: 'info@wellnessparadise.lk',
    hostRating: 4.9,
  },
  { 
    image: 'https://images.unsplash.com/photo-1648243652780-c7f10cf8d33a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYWlyJTIwc2Fsb24lMjBzdHlsaW5nfGVufDF8fHx8MTc3Mzg4NzkzNnww&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Premium Hair Styling', 
    location: 'Colombo 7', 
    district: 'Colombo', 
    category: 'hair', 
    price: 'Rs 3,500/session', 
    rating: 4.7, 
    reviews: 178,
    serviceType: 'Hair Salon',
    duration: '60 minutes',
    includes: ['Consultation', 'Hair Wash', 'Cut/Style', 'Blow Dry', 'Styling Products'],
    description: 'Expert hair styling services using premium products. Experienced stylists for all hair types.',
    hostName: 'Style Studio Colombo',
    hostPhone: '+94 76 111 2222',
  },
  { 
    image: 'https://images.unsplash.com/photo-1768489038903-b9f420a81b8d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmb3JtYWwlMjBzdWl0JTIwdGFpbG9yaW5nfGVufDF8fHx8MTc3Mzk0NjI1MHww&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Bespoke Suit Tailoring', 
    location: 'Mount Lavinia', 
    district: 'Colombo', 
    category: 'coats', 
    price: 'Rs 12,000', 
    rating: 5.0, 
    reviews: 92,
    serviceType: 'Custom Tailoring',
    duration: '2-3 fittings over 2 weeks',
    includes: ['Premium Fabric', '3 Fittings', 'Custom Measurements', 'Alterations Included'],
    description: 'Handcrafted bespoke suits tailored to perfection. Choose from a wide range of premium fabrics.',
    requirements: ['Minimum 2 weeks lead time', 'Deposit required'],
    hostName: 'Master Tailors',
    hostPhone: '+94 77 333 4444',
  },
  { 
    image: 'https://images.unsplash.com/photo-1737352777897-e22953991a32?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzcGElMjBtYXNzYWdlJTIwdGhlcmFweXxlbnwxfHx8fDE3NzM5NDYyNDl8MA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Thai Massage Center', 
    location: 'Negombo', 
    district: 'Gampaha', 
    category: 'massage', 
    price: 'Rs 6,000/session', 
    rating: 4.8, 
    reviews: 167,
    serviceType: 'Therapeutic Massage',
    duration: '75 minutes',
    includes: ['Thai Massage', 'Oil Treatment', 'Refreshments'],
    description: 'Authentic Thai massage by certified therapists. Relief from stress and muscle tension.',
  },
  { 
    image: 'https://images.unsplash.com/photo-1648243652780-c7f10cf8d33a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYWlyJTIwc2Fsb24lMjBzdHlsaW5nfGVufDF8fHx8MTc3Mzg4NzkzNnww&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Bridal Hair & Makeup', 
    location: 'Colombo 5', 
    district: 'Colombo', 
    category: 'hair', 
    price: 'Rs 15,000', 
    rating: 4.9, 
    reviews: 145,
    serviceType: 'Bridal Services',
    duration: '3-4 hours',
    includes: ['Hair Styling', 'Full Makeup', 'Trial Session', 'Travel to Venue', 'Touch-up Kit'],
    description: 'Complete bridal beauty package with trial session. Specializing in traditional and contemporary looks.',
  },
  { 
    image: 'https://images.unsplash.com/photo-1768489038903-b9f420a81b8d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmb3JtYWwlMjBzdWl0JTIwdGFpbG9yaW5nfGVufDF8fHx8MTc3Mzk0NjI1MHww&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Wedding Saree Rental', 
    location: 'Galle', 
    district: 'Galle', 
    category: 'sarees', 
    price: 'Rs 18,000', 
    rating: 5.0, 
    reviews: 76,
    serviceType: 'Costume Rental',
    duration: '3 day rental',
    includes: ['Designer Saree', 'Blouse Piece', 'Accessories', 'Dry Cleaning'],
    description: 'Exclusive collection of designer wedding sarees for rent. Perfect for special occasions.',
  },
  { 
    image: 'https://images.unsplash.com/photo-1737352777897-e22953991a32?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzcGElMjBtYXNzYWdlJTIwdGhlcmFweXxlbnwxfHx8fDE3NzM5NDYyNDl8MA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Ayurveda Spa Retreat', 
    location: 'Colombo 3', 
    district: 'Colombo', 
    category: 'spa', 
    price: 'Rs 10,000/session', 
    rating: 4.8, 
    reviews: 201,
    serviceType: 'Ayurvedic Spa',
    duration: '120 minutes',
    includes: ['Ayurvedic Consultation', 'Full Body Massage', 'Herbal Steam Bath', 'Herbal Tea'],
    description: 'Traditional Ayurvedic treatments for holistic wellness. Certified Ayurvedic practitioners.',
  },
  { 
    image: 'https://images.unsplash.com/photo-1648243652780-c7f10cf8d33a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYWlyJTIwc2Fsb24lMjBzdHlsaW5nfGVufDF8fHx8MTc3Mzg4NzkzNnww&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Gents Grooming Studio', 
    location: 'Kandy', 
    district: 'Kandy', 
    category: 'hair', 
    price: 'Rs 2,500/session', 
    rating: 4.6, 
    reviews: 312,
    serviceType: 'Men\'s Grooming',
    duration: '45 minutes',
    includes: ['Haircut', 'Beard Trim', 'Hot Towel', 'Styling'],
    description: 'Modern grooming services for men. Professional barbers with years of experience.',
  },
];

export default function LifestyleServices() {
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<LifestyleFilters>({
    category: '',
    district: '',
  });
  const [selectedListing, setSelectedListing] = useState<typeof allServices[0] | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filtered = allServices.filter((s) => {
    // Search filter
    if (search && !s.title.toLowerCase().includes(search.toLowerCase()) && !s.location.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }

    // Category filter
    if (filters.category && s.category !== filters.category) {
      return false;
    }

    // District filter
    if (filters.district && s.district !== filters.district) {
      return false;
    }

    return true;
  });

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
          <h1 className="text-4xl font-bold text-foreground mb-1">Lifestyle Services</h1>
          <p className="text-muted-foreground">Discover hairstyling, tailoring, spa and personal care services</p>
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
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map((service, i) => (
                  <ListingCard 
                    key={i} 
                    {...service} 
                    onViewDetails={() => handleViewDetails(service)}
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
        listingType="lifestyle"
      />

      <Footer />
    </div>
  );
}
