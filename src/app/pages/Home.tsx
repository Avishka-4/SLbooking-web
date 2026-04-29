'use client'

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { ListingCard } from '../components/ListingCard';
import { ListingDetailModal } from '../components/ListingDetailModal';
import { ArrowRight, Search, MapPin, Briefcase, GraduationCap, Car, Building2, TreePine, Settings, Upload, PlusCircle } from 'lucide-react';
import { useState } from 'react';

const featuredRentals = [
  {
    image: 'https://images.unsplash.com/photo-1594873604892-b599f847e859?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBhcGFydG1lbnQlMjBpbnRlcmlvcnxlbnwxfHx8fDE3NzM4MzY0NDR8MA&ixlib=rb-4.1.0&q=80&w=1080',
    title: 'Modern Apartment in City Center',
    location: 'Colombo, Sri Lanka',
    price: 'Rs 15,000/night',
    rating: 4.9,
    reviews: 128,
    type: 'Apartment',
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
    location: 'Galle, Sri Lanka',
    price: 'Rs 45,000/night',
    rating: 5.0,
    reviews: 89,
    type: 'Villa',
    maxGuests: 8,
    bedrooms: 4,
    bathrooms: 3,
    amenities: ['WiFi', 'AC', 'Kitchen', 'Pool', 'Garden', 'Security', 'Balcony'],
    description: 'Stunning luxury villa with breathtaking ocean views. Features private pool, garden, and modern amenities.',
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
    location: 'Bentota, Sri Lanka',
    price: 'Rs 25,000/night',
    rating: 4.8,
    reviews: 156,
    type: 'House',
    maxGuests: 6,
    bedrooms: 3,
    bathrooms: 2,
    amenities: ['WiFi', 'Kitchen', 'Parking', 'Garden', 'Hot Water'],
    description: 'Charming beach house just steps from the ocean. Perfect for a relaxing getaway.',
    checkInTime: '3:00 PM',
    checkOutTime: '10:00 AM',
    hostName: 'Kamal Silva',
    hostPhone: '+94 76 555 1234',
    hostEmail: 'kamal@example.com',
    hostRating: 4.7,
    hostListings: 2,
  },
  {
    image: 'https://images.unsplash.com/photo-1598635031829-4bfae29d33eb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjB2aWxsYSUyMGV4dGVyaW9yfGVufDF8fHx8MTc3Mzk0NjI0OHww&ixlib=rb-4.1.0&q=80&w=1080',
    title: 'Hillside Villa Retreat',
    location: 'Nuwara Eliya, Sri Lanka',
    price: 'Rs 38,000/night',
    rating: 4.9,
    reviews: 112,
    type: 'Villa',
    maxGuests: 10,
    bedrooms: 5,
    bathrooms: 4,
    amenities: ['WiFi', 'Kitchen', 'Parking', 'Garden', 'Hot Water', 'Balcony'],
    description: 'Spacious hillside villa with stunning mountain views.',
    checkInTime: '1:00 PM',
    checkOutTime: '11:00 AM',
    hostName: 'Dilini Rajapakse',
    hostPhone: '+94 75 222 3333',
    hostEmail: 'dilini@example.com',
    hostRating: 4.9,
    hostListings: 4,
  },
];

const featuredLifestyle = [
  {
    image: 'https://images.unsplash.com/photo-1737352777897-e22953991a32?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzcGElMjBtYXNzYWdlJTIwdGhlcmFweXxlbnwxfHx8fDE3NzM5NDYyNDl8MA&ixlib=rb-4.1.0&q=80&w=1080',
    title: 'Luxury Spa & Massage',
    location: 'Kandy, Sri Lanka',
    price: 'Rs 8,500',
    rating: 4.9,
    reviews: 234,
    category: 'Spa',
  },
  {
    image: 'https://images.unsplash.com/photo-1648243652780-c7f10cf8d33a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYWlyJTIwc2Fsb24lMjBzdHlsaW5nfGVufDF8fHx8MTc3Mzg4NzkzNnww&ixlib=rb-4.1.0&q=80&w=1080',
    title: 'Premium Hair Styling',
    location: 'Colombo 7, Sri Lanka',
    price: 'Rs 3,500',
    rating: 4.7,
    reviews: 178,
    category: 'Hair',
  },
  {
    image: 'https://images.unsplash.com/photo-1768489038903-b9f420a81b8d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmb3JtYWwlMjBzdWl0JTIwdGFpbG9yaW5nfGVufDF8fHx8MTc3Mzk0NjI1MHww&ixlib=rb-4.1.0&q=80&w=1080',
    title: 'Bespoke Suit Tailoring',
    location: 'Mount Lavinia, Sri Lanka',
    price: 'Rs 12,000',
    rating: 5.0,
    reviews: 92,
    category: 'Tailoring',
  },
  {
    image: 'https://images.unsplash.com/photo-1737352777897-e22953991a32?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzcGElMjBtYXNzYWdlJTIwdGhlcmFweXxlbnwxfHx8fDE3NzM5NDYyNDl8MA&ixlib=rb-4.1.0&q=80&w=1080',
    title: 'Thai Massage Center',
    location: 'Negombo, Sri Lanka',
    price: 'Rs 6,000',
    rating: 4.8,
    reviews: 167,
    category: 'Spa',
  },
];

const featuredVehicles = [
  {
    image: 'https://images.unsplash.com/photo-1615908397724-6dc711db34a7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBjYXIlMjBTVVZ8ZW58MXx8fHwxNzczOTQ2MjUyfDA&ixlib=rb-4.1.0&q=80&w=1080',
    title: 'Luxury SUV 2024',
    location: 'Colombo, Sri Lanka',
    price: 'Rs 18,000',
    rating: 4.8,
    reviews: 67,
    category: 'SUV',
  },
  {
    image: 'https://images.unsplash.com/photo-1758990090475-5d2da7be129c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3RvcmN5Y2xlJTIwYmlrZSUyMHRyYW5zcG9ydHxlbnwxfHx8fDE3NzM5NDYyNTN8MA&ixlib=rb-4.1.0&q=80&w=1080',
    title: 'Sport Motorcycle',
    location: 'Negombo, Sri Lanka',
    price: 'Rs 5,000',
    rating: 4.9,
    reviews: 143,
    category: 'Bike',
  },
  {
    image: 'https://images.unsplash.com/photo-1615908397724-6dc711db34a7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBjYXIlMjBTVVZ8ZW58MXx8fHwxNzczOTQ2MjUyfDA&ixlib=rb-4.1.0&q=80&w=1080',
    title: 'Family Sedan 2023',
    location: 'Kandy, Sri Lanka',
    price: 'Rs 12,000',
    rating: 4.7,
    reviews: 89,
    category: 'Car',
  },
  {
    image: 'https://images.unsplash.com/photo-1758990090475-5d2da7be129c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3RvcmN5Y2xlJTIwYmlrZSUyMHRyYW5zcG9ydHxlbnwxfHx8fDE3NzM5NDYyNTN8MA&ixlib=rb-4.1.0&q=80&w=1080',
    title: 'Scooter – City Ride',
    location: 'Colombo 7, Sri Lanka',
    price: 'Rs 2,500',
    rating: 4.6,
    reviews: 234,
    category: 'Bike',
  },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<'services' | 'market'>('services');
  const [selectedListing, setSelectedListing] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalListingType, setModalListingType] = useState<'rental' | 'vehicle' | 'tutoring' | 'business' | 'land' | 'lifestyle'>('rental');
  const router = useRouter();

  const handleViewDetails = (listing: any, type: 'rental' | 'vehicle' | 'tutoring' | 'business' | 'land' | 'lifestyle') => {
    setSelectedListing(listing);
    setModalListingType(type);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section - Services Theme by default */}
      {activeTab === 'services' ? (
        <section className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-primary/30 py-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
          <div className="absolute inset-0 pointer-events-none opacity-20" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1568918223182-5ab2f1d87ec5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzcmklMjBsYW5rYSUyMHRyYXZlbHxlbnwxfHx8fDE3NzM5ODA0MDV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral')`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
          <div className="max-w-7xl mx-auto text-center relative">
            <div className="inline-flex items-center gap-2 bg-primary/20 text-primary px-4 py-1.5 rounded-full text-sm mb-6 border border-primary/30">
              <Settings className="h-4 w-4" />
              SLbooking Services
            </div>
            <h1 className="text-5xl sm:text-6xl font-bold text-white mb-4 leading-tight">
              Explore local.<br />
              <span className="text-primary">Enjoy deals.</span>
            </h1>
            <p className="text-2xl text-white/80 mb-2">Experience Sri Lanka.</p>
            <p className="text-white/60 mb-10 max-w-2xl mx-auto">
              Book stays, lifestyle services, and tutoring — all from one trusted platform.
            </p>
            {/* Search Bar */}
            <div className="group max-w-3xl mx-auto">
              <div className="relative">
                {/* Glow effect */}
                <div className="absolute -inset-1 bg-gradient-to-r from-primary via-accent to-primary rounded-3xl blur-lg opacity-30 group-hover:opacity-50 transition-opacity duration-500 animate-pulse" />
                
                {/* Search bar container */}
                <div className="relative flex flex-col sm:flex-row gap-3 bg-white rounded-2xl p-3 shadow-2xl">
                  <div className="flex items-center gap-3 flex-1 px-4 py-2 bg-gray-50 rounded-xl focus-within:bg-white focus-within:ring-2 focus-within:ring-primary/30 transition-all">
                    <Search className="h-5 w-5 text-primary flex-shrink-0" />
                    <input
                      type="text"
                      placeholder="Search services, stays, tutors..."
                      className="w-full focus:outline-none text-foreground placeholder:text-muted-foreground bg-transparent font-medium"
                    />
                  </div>
                  <div className="flex items-center gap-3 px-4 py-2 bg-gray-50 rounded-xl focus-within:bg-white focus-within:ring-2 focus-within:ring-primary/30 transition-all sm:w-48">
                    <MapPin className="h-5 w-5 text-primary flex-shrink-0" />
                    <input
                      type="text"
                      placeholder="Location"
                      className="w-full focus:outline-none text-foreground placeholder:text-muted-foreground bg-transparent font-medium"
                    />
                  </div>
                  <button className="px-8 py-3 bg-gradient-to-r from-primary to-accent text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 flex-shrink-0 font-bold">
                    Search
                  </button>
                </div>
              </div>
              
              {/* Quick categories */}
              <div className="flex items-center justify-center gap-2 mt-6 flex-wrap">
                <span className="text-white/60 text-sm">Popular:</span>
                {['Beach Houses', 'Luxury Spas', 'A/L Tutors', 'City Apartments'].map((tag) => (
                  <button
                    key={tag}
                    className="px-4 py-1.5 bg-white/10 hover:bg-white/20 text-white text-sm rounded-full backdrop-blur-sm border border-white/20 hover:border-white/40 transition-all hover:scale-105"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-primary/30 py-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
          <div className="absolute inset-0 pointer-events-none opacity-20" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1607427733180-97d73ed27fe1?auto=format&fit=crop&w=1200&q=50)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
          <div className="max-w-7xl mx-auto text-center relative">
            <div className="inline-flex items-center gap-2 bg-primary/20 text-primary px-4 py-1.5 rounded-full text-sm mb-6 border border-primary/30">
              <Building2 className="h-4 w-4" />
              Sri Lanka Market
            </div>
            <h1 className="text-5xl sm:text-6xl font-bold text-white mb-4 leading-tight">
              Explore the island.<br />
              <span className="text-primary">Enjoy the comfort.</span>
            </h1>
            <p className="text-2xl text-white/80 mb-2">Experience Sri Lanka.</p>
            <p className="text-white/60 mb-10 max-w-2xl mx-auto">
              Discover businesses, lands, and vehicles across the island.
            </p>
            {/* Search Bar */}
            <div className="group max-w-3xl mx-auto">
              <div className="relative">
                {/* Glow effect */}
                <div className="absolute -inset-1 bg-gradient-to-r from-primary via-accent to-primary rounded-3xl blur-lg opacity-30 group-hover:opacity-50 transition-opacity duration-500 animate-pulse" />
                
                {/* Search bar container */}
                <div className="relative flex flex-col sm:flex-row gap-3 bg-white rounded-2xl p-3 shadow-2xl">
                  <div className="flex items-center gap-3 flex-1 px-4 py-2 bg-gray-50 rounded-xl focus-within:bg-white focus-within:ring-2 focus-within:ring-primary/30 transition-all">
                    <Search className="h-5 w-5 text-primary flex-shrink-0" />
                    <input
                      type="text"
                      placeholder="Search businesses, lands, vehicles..."
                      className="w-full focus:outline-none text-foreground placeholder:text-muted-foreground bg-transparent font-medium"
                    />
                  </div>
                  <div className="flex items-center gap-3 px-4 py-2 bg-gray-50 rounded-xl focus-within:bg-white focus-within:ring-2 focus-within:ring-primary/30 transition-all sm:w-48">
                    <MapPin className="h-5 w-5 text-primary flex-shrink-0" />
                    <input
                      type="text"
                      placeholder="Location"
                      className="w-full focus:outline-none text-foreground placeholder:text-muted-foreground bg-transparent font-medium"
                    />
                  </div>
                  <button className="px-8 py-3 bg-gradient-to-r from-primary to-accent text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 flex-shrink-0 font-bold">
                    Search
                  </button>
                </div>
              </div>
              
              {/* Quick categories */}
              <div className="flex items-center justify-center gap-2 mt-6 flex-wrap">
                <span className="text-white/60 text-sm">Popular:</span>
                {['Restaurants', 'Beachfront Land', 'Luxury Cars', 'Retail Shops'].map((tag) => (
                  <button
                    key={tag}
                    className="px-4 py-1.5 bg-white/10 hover:bg-white/20 text-white text-sm rounded-full backdrop-blur-sm border border-white/20 hover:border-white/40 transition-all hover:scale-105"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Main Content Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col md:flex-row gap-8">
        
        {/* Left Sidebar Options */}
        <aside className="w-full md:w-64 flex-shrink-0 md:sticky md:top-24 md:h-[calc(100vh-8rem)] md:flex md:flex-col">
          <div className="bg-white rounded-2xl p-5 border border-border shadow-sm flex-1 overflow-y-auto">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4 px-2">Explore SLbooking</h3>
            
            <div className="space-y-4">
              {/* Services Options */}
              <div>
                <button
                  onClick={() => setActiveTab('services')}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-left font-semibold transition-all duration-200 ${
                    activeTab === 'services' ? 'bg-primary text-white shadow-md shadow-primary/20 scale-105' : 'text-foreground hover:bg-primary/5 hover:text-primary'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Settings className="h-5 w-5" />
                    Services
                  </div>
                </button>
                
                {activeTab === 'services' && (
                  <div className="mt-3 ml-5 pl-5 border-l-2 border-primary/20 space-y-2 animate-fade-in-up">
                    {[
                      { href: '/services/rentals', label: 'Rentals' },
                      { href: '/services/lifestyle', label: 'Lifestyle' },
                      { href: '/services/tutoring', label: 'Tutoring' },
                    ].map((cat) => (
                      <Link
                        key={cat.label}
                        href={cat.href}
                        className="block px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-primary hover:bg-primary/5 transition-colors font-medium"
                      >
                        {cat.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Market Options */}
              <div>
                <button
                  onClick={() => setActiveTab('market')}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-left font-semibold transition-all duration-200 ${
                    activeTab === 'market' ? 'bg-primary text-white shadow-md shadow-primary/20 scale-105' : 'text-foreground hover:bg-primary/5 hover:text-primary'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Building2 className="h-5 w-5" />
                    Market
                  </div>
                </button>
                
                {activeTab === 'market' && (
                  <div className="mt-3 ml-5 pl-5 border-l-2 border-primary/20 space-y-2 animate-fade-in-up">
                    {[
                      { href: '/market/businesses', label: 'Businesses' },
                      { href: '/market/lands', label: 'Lands' },
                      { href: '/market/vehicles', label: 'Vehicles' },
                    ].map((cat) => (
                      <Link
                        key={cat.label}
                        href={cat.href}
                        className="block px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-primary hover:bg-primary/5 transition-colors font-medium"
                      >
                        {cat.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Post Ad Section */}
          <div className="mt-6">
            <div className="bg-white rounded-2xl p-5 border border-border shadow-sm">
              <button
                onClick={() => router.push('/ad-pricing')}
                className="w-full group relative overflow-hidden rounded-2xl p-6 text-center transition-all duration-300 hover:scale-[1.02] shadow-lg hover:shadow-xl"
                style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative">
                  <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                    <Upload className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-white mb-1" style={{ fontWeight: 700, fontSize: '1.125rem' }}>Post an Ad</h3>
                  <p className="text-white/90 text-xs">Share your listing with thousands</p>
                  <div className="flex items-center justify-center gap-2 mt-4 text-white/80 text-xs">
                    <PlusCircle className="h-4 w-4" />
                    <span>Click to get started</span>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </aside>

        {/* Right Content Area */}
        <div className="flex-1 min-w-0">
          {activeTab === 'services' && (
            <div className="space-y-10 animate-fade-in-up">
              {/* Rentals */}
              <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-border">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                  <div>
                    <h2 className="text-3xl font-bold text-foreground flex items-center gap-3">
                      <MapPin className="h-8 w-8 text-primary p-1.5 bg-primary/10 rounded-xl" />
                      Rentals
                    </h2>
                    <p className="text-muted-foreground mt-2">Holiday stays and short-term properties</p>
                  </div>
                  <Link href="/services/rentals" className="inline-flex items-center justify-center gap-2 text-primary hover:text-white transition-colors text-sm font-semibold bg-primary/10 hover:bg-primary px-5 py-2.5 rounded-xl">
                    View all <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {featuredRentals.slice(0,3).map((item, i) => (
                    <ListingCard key={i} {...item} onViewDetails={() => handleViewDetails(item, 'rental')} />
                  ))}
                </div>
              </section>

              {/* Lifestyle Services */}
              <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-border">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                  <div>
                    <h2 className="text-3xl font-bold text-foreground flex items-center gap-3">
                      <Settings className="h-8 w-8 text-primary p-1.5 bg-primary/10 rounded-xl" />
                      Lifestyle Services
                    </h2>
                    <p className="text-muted-foreground mt-2">Spas, salons, tailoring & more</p>
                  </div>
                  <Link href="/services/lifestyle" className="inline-flex items-center justify-center gap-2 text-primary hover:text-white transition-colors text-sm font-semibold bg-primary/10 hover:bg-primary px-5 py-2.5 rounded-xl">
                    View all <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {featuredLifestyle.slice(0,3).map((item, i) => (
                    <ListingCard key={i} {...item} onViewDetails={() => handleViewDetails(item, 'lifestyle')} />
                  ))}
                </div>
              </section>

              {/* Tutoring Banner */}
              <section className="bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary via-primary/90 to-accent rounded-3xl p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-8 shadow-xl shadow-primary/20 overflow-hidden relative">
                <div className="absolute inset-0 bg-[length:16px_16px]" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.1) 1px, transparent 1px)' }} />
                <div className="text-white relative z-10">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-md shadow-inner">
                      <GraduationCap className="h-8 w-8" />
                    </div>
                    <h2 className="text-3xl font-extrabold tracking-tight">Tutoring Services</h2>
                  </div>
                  <p className="text-white/90 text-lg max-w-lg leading-relaxed">
                    Expert tutors for O/L, A/L, and Spoken English. Learn from the best, wherever you are in Sri Lanka.
                  </p>
                </div>
                <Link
                  href="/services/tutoring"
                  className="relative z-10 flex-shrink-0 px-8 py-4 bg-white text-primary font-bold text-lg rounded-2xl hover:bg-gray-50 hover:-translate-y-1 transition-all duration-300 shadow-2xl"
                >
                  Browse Tutors
                </Link>
              </section>
            </div>
          )}

          {activeTab === 'market' && (
            <div className="space-y-10 animate-fade-in-up">
              {/* Businesses */}
              <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-border">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                  <div>
                    <h2 className="text-3xl font-bold text-foreground flex items-center gap-3">
                      <Briefcase className="h-8 w-8 text-primary p-1.5 bg-primary/10 rounded-xl" />
                      Businesses for Sale
                    </h2>
                    <p className="text-muted-foreground mt-2">Established businesses looking for new owners</p>
                  </div>
                  <Link href="/market/businesses" className="inline-flex items-center justify-center gap-2 text-primary hover:text-white transition-colors text-sm font-semibold bg-primary/10 hover:bg-primary px-5 py-2.5 rounded-xl">
                    View all <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {/* Reuse some listings as mock */}
                  {featuredRentals.slice(0,3).map((item, i) => (
                    <ListingCard key={i} {...item} onViewDetails={() => handleViewDetails(item, 'business')} />
                  ))}
                </div>
              </section>

              {/* Lands */}
              <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-border">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                  <div>
                    <h2 className="text-3xl font-bold text-foreground flex items-center gap-3">
                      <TreePine className="h-8 w-8 text-primary p-1.5 bg-primary/10 rounded-xl" />
                      Lands
                    </h2>
                    <p className="text-muted-foreground mt-2">Prime real estate across Sri Lanka</p>
                  </div>
                  <Link href="/market/lands" className="inline-flex items-center justify-center gap-2 text-primary hover:text-white transition-colors text-sm font-semibold bg-primary/10 hover:bg-primary px-5 py-2.5 rounded-xl">
                    View all <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {featuredLifestyle.slice(0,3).map((item, i) => (
                    <ListingCard key={i} {...item} onViewDetails={() => handleViewDetails(item, 'land')} />
                  ))}
                </div>
              </section>

              {/* Vehicles */}
              <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-border">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                  <div>
                    <h2 className="text-3xl font-bold text-foreground flex items-center gap-3">
                      <Car className="h-8 w-8 text-primary p-1.5 bg-primary/10 rounded-xl" />
                      Vehicles
                    </h2>
                    <p className="text-muted-foreground mt-2">Cars, SUVs, and vans</p>
                  </div>
                  <Link href="/market/vehicles" className="inline-flex items-center justify-center gap-2 text-primary hover:text-white transition-colors text-sm font-semibold bg-primary/10 hover:bg-primary px-5 py-2.5 rounded-xl">
                    View all <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {featuredVehicles.slice(0,3).map((item, i) => (
                    <ListingCard key={i} {...item} onViewDetails={() => handleViewDetails(item, 'vehicle')} />
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>
      </div>

      <Footer />

      {/* Listing Detail Modal */}
      {isModalOpen && (
        <ListingDetailModal
          isOpen={isModalOpen}
          listing={selectedListing}
          listingType={modalListingType}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
}