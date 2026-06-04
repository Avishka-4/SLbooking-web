'use client'

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { ListingCard } from '../components/ListingCard';
import { ListingDetailModal } from '../components/ListingDetailModal';
import { ArrowRight, Search, MapPin, Briefcase, GraduationCap, Car, Building2, TreePine, Settings, Upload, PlusCircle } from 'lucide-react';
import { useState } from 'react';

const featuredRentals: any[] = [];
const featuredLifestyle: any[] = [];
const featuredVehicles: any[] = [];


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
            <p className="text-2xl text-white/80 mb-2" suppressHydrationWarning>Experience Sri Lanka.</p>
            <p className="text-white/60 mb-10 max-w-2xl mx-auto" suppressHydrationWarning>
              Book stays, lifestyle services, and tutoring all from one trusted platform.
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
            <p className="text-2xl text-white/80 mb-2" suppressHydrationWarning>Experience Sri Lanka.</p>
            <p className="text-white/60 mb-10 max-w-2xl mx-auto" suppressHydrationWarning>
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
                onClick={() => router.push('/profile/create-ad')}
                className="w-full group relative overflow-hidden rounded-2xl p-6 text-center transition-all duration-300 hover:scale-[1.02] shadow-lg hover:shadow-xl"
                style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative">
                  <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                    <Upload className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-white mb-1" style={{ fontWeight: 700, fontSize: '1.125rem' }}>Post an Ad</h3>
                  <p className="text-white/90 text-xs" suppressHydrationWarning>Share your listing with thousands</p>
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
                    <p className="text-muted-foreground mt-2" suppressHydrationWarning>Holiday stays and short-term properties</p>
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
                    <p className="text-muted-foreground mt-2" suppressHydrationWarning>Spas, salons, tailoring & more</p>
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
                  <p className="text-white/90 text-lg max-w-lg leading-relaxed" suppressHydrationWarning>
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
                    <p className="text-muted-foreground mt-2" suppressHydrationWarning>Established businesses looking for new owners</p>
                  </div>
                  <Link href="/market/businesses" className="inline-flex items-center justify-center gap-2 text-primary hover:text-white transition-colors text-sm font-semibold bg-primary/10 hover:bg-primary px-5 py-2.5 rounded-xl">
                    View all <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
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
                    <p className="text-muted-foreground mt-2" suppressHydrationWarning>Prime real estate across Sri Lanka</p>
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
                    <p className="text-muted-foreground mt-2" suppressHydrationWarning>Cars, SUVs, and vans</p>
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
