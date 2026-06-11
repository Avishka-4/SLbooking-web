'use client'

import Link from 'next/link';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { FilterSidebar } from '../components/FilterSidebar';
import { PostAdSection } from '../components/PostAdSection';
import { Home, Briefcase, GraduationCap, ArrowRight, Search, MapPin } from 'lucide-react';

const serviceCategories = [
  {
    title: 'Rentals',
    description: 'Houses, apartments & properties',
    icon: <Home className="h-8 w-8" />,
    image: 'https://images.unsplash.com/photo-1594873604892-b599f847e859?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBhcGFydG1lbnQlMjBpbnRlcmlvcnxlbnwxfHx8fDE3NzM4MzY0NDR8MA&ixlib=rb-4.1.0&q=80&w=1080',
    link: '/services/rentals',
  },
  {
    title: 'Lifestyle & Suits',
    description: 'Spa, salon & personal care',
    icon: <Briefcase className="h-8 w-8" />,
    image: 'https://images.unsplash.com/photo-1737352777897-e22953991a32?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzcGElMjBtYXNzYWdlJTIwdGhlcmFweXxlbnwxfHx8fDE3NzM5NDYyNDl8MA&ixlib=rb-4.1.0&q=80&w=1080',
    link: '/services/lifestyle',
  },
  {
    title: 'Tutoring',
    description: 'Education & skill development',
    icon: <GraduationCap className="h-8 w-8" />,
    image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0dXRvcmluZyUyMGVkdWNhdGlvbnxlbnwxfHx8fDE3NDIzOTk0NTZ8MA&ixlib=rb-4.1.0&q=80&w=1080',
    link: '/services/tutoring',
  },
];

export default function Services() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      {/* Hero Section - Enhanced */}
      <section className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-primary/30 py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none opacity-20" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1556740758-90de374c12ad?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzZXJ2aWNlcyUyMGJ1c2luZXNzfGVufDF8fHx8MTc0MjM5OTQ1Nnww&ixlib=rb-4.1.0&q=80&w=1080)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div className="max-w-7xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 bg-primary/20 text-primary px-4 py-1.5 rounded-full text-sm mb-6 border border-primary/30 backdrop-blur-sm">
            <Briefcase className="h-4 w-4" />
            Services Hub
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold text-white mb-4 leading-tight">
            Discover <span className="text-primary">Premium Services</span>
          </h1>
          <p className="text-xl text-white/80 mb-12 max-w-2xl mx-auto">
            Find the best service providers across Sri Lanka
          </p>
          
          {/* Enhanced Search Bar */}
          <div className="group max-w-3xl mx-auto">
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary via-accent to-primary rounded-3xl blur-lg opacity-30 group-hover:opacity-50 transition-opacity duration-500 animate-pulse" />
              
              <div className="relative flex flex-col sm:flex-row gap-3 bg-white rounded-2xl p-3 shadow-2xl">
                <div className="flex items-center gap-3 flex-1 px-4 py-2 bg-gray-50 rounded-xl focus-within:bg-white focus-within:ring-2 focus-within:ring-primary/30 transition-all">
                  <Search className="h-5 w-5 text-primary flex-shrink-0" />
                  <input
                    type="text"
                    placeholder="Search services, rentals, tutors..."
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
            
            {/* Quick filters */}
            <div className="flex items-center justify-center gap-2 mt-6 flex-wrap">
              <span className="text-white/60 text-sm">Popular:</span>
              {['Apartments', 'Spa Services', 'O/L Classes', 'Event Planning'].map((tag) => (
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1">
        <div className="flex gap-8">
          {/* Left Sidebar */}
          <div className="w-full md:w-72 flex-shrink-0 flex flex-col" style={{ minHeight: 'calc(100vh - 600px)' }}>
            <div className="flex-1">
              <div className="sticky top-32">
                <FilterSidebar />
              </div>
            </div>
            <div className="mt-auto pt-6">
              <PostAdSection />
            </div>
          </div>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            <div className="mb-8">
              <h2 className="text-gray-900 mb-2" style={{ fontSize: '1.875rem', fontWeight: 700 }}>Service Categories</h2>
              <p className="text-gray-600">Explore all service categories on SLbooking</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {serviceCategories.map((category) => (
                <Link
                  key={category.title}
                  href={category.link}
                  className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-primary"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={category.image}
                      alt={category.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-4 left-4 text-white">
                      <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center mb-2">
                        {category.icon}
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-gray-900 mb-2 group-hover:text-primary transition-colors" style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                      {category.title}
                    </h3>
                    <p className="text-gray-500 text-sm mb-4">{category.description}</p>
                    <div className="flex items-center gap-2 text-primary text-sm" style={{ fontWeight: 600 }}>
                      <span>Explore {category.title}</span>
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </main>
        </div>
      </div>

      <Footer />
    </div>
  );
}