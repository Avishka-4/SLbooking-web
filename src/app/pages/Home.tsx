'use client'

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import {
  Search, MapPin, Briefcase, GraduationCap, Car,
  Building2, TreePine, Upload, Star, Shield,
  CheckCircle, Sparkles, Home as HomeIcon, ArrowRight, MessageCircle,
} from 'lucide-react';
import { useState } from 'react';

const CATEGORIES = [
  {
    href: '/services/rentals',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=700&h=500&fit=crop&q=80',
    icon: HomeIcon,
    label: 'Rentals',
    desc: 'Beach villas, cottages & apartments',
    color: '#0ea5e9',
  },
  {
    href: '/services/lifestyle',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&h=500&fit=crop&q=80',
    icon: Sparkles,
    label: 'Lifestyle',
    desc: 'Spas, salons & personal care',
    color: '#a855f7',
  },
  {
    href: '/services/tutoring',
    image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=700&h=500&fit=crop&q=80',
    icon: GraduationCap,
    label: 'Tutoring',
    desc: 'O/L, A/L & language classes',
    color: '#10b981',
  },
  {
    href: '/market/businesses',
    image: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=700&h=500&fit=crop&q=80',
    icon: Briefcase,
    label: 'Businesses',
    desc: 'Restaurants, shops & hotels',
    color: '#f97316',
  },
  {
    href: '/market/lands',
    image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=700&h=500&fit=crop&q=80',
    icon: TreePine,
    label: 'Lands',
    desc: 'Residential & agricultural plots',
    color: '#16a34a',
  },
  {
    href: '/market/vehicles',
    image: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=700&h=500&fit=crop&q=80',
    icon: Car,
    label: 'Vehicles',
    desc: 'Cars, SUVs & motorbikes',
    color: '#6366f1',
  },
];

const HOW_IT_WORKS = [
  { icon: Search, step: '01', title: 'Search', desc: 'Browse listings by category, location, or keyword.' },
  { icon: Star, step: '02', title: 'Choose', desc: 'Read details and contact the host directly.' },
  { icon: CheckCircle, step: '03', title: 'Enjoy', desc: 'Book or message through the platform — done!' },
];

export default function Home() {
  const [search, setSearch] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) router.push(`/services/rentals?q=${encodeURIComponent(search.trim())}`);
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* ── Hero ── */}
      <section className="relative overflow-hidden" style={{ minHeight: 520 }}>
        <img
          src="https://images.unsplash.com/photo-1568918223182-5ab2f1d87ec5?w=1600&h=700&fit=crop&q=80"
          alt="Sri Lanka"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(2,6,23,0.80) 0%, rgba(2,6,23,0.55) 60%, rgba(5,150,105,0.35) 100%)' }} />

        <div className="relative max-w-4xl mx-auto px-6 py-24 text-center">
          <p className="text-emerald-400 font-semibold text-sm tracking-widest uppercase mb-4">Sri Lanka's Booking Platform</p>
          <h1 className="text-4xl sm:text-6xl font-black text-white mb-4 leading-tight">
            Find anything.<br />
            <span className="text-emerald-400">Book with trust.</span>
          </h1>
          <p className="text-white/70 text-lg mb-10 max-w-xl mx-auto">
            Rentals, lifestyle services, tutoring, lands, vehicles & businesses — all across Sri Lanka.
          </p>

          {/* Search */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
            <div className="flex items-center gap-3 bg-white rounded-2xl p-2 shadow-2xl">
              <div className="flex items-center gap-3 flex-1 px-4">
                <Search className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search rentals, services, tutors..."
                  className="w-full py-3 bg-transparent focus:outline-none text-gray-800 text-base placeholder:text-gray-400"
                />
              </div>
              <button
                type="submit"
                className="px-7 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition-colors flex-shrink-0"
              >
                Search
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* ── Categories ── */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-black text-gray-900 mb-2">Explore by Category</h2>
          <p className="text-gray-500">Tap a category to browse all listings</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {CATEGORIES.map(({ href, image, icon: Icon, label, desc, color }) => (
            <Link
              key={label}
              href={href}
              className="group relative rounded-2xl overflow-hidden block"
              style={{ height: 200 }}
            >
              <img
                src={image}
                alt={label}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {/* Dark gradient always visible */}
              <div className="absolute inset-0" style={{ background: 'linear-gradient(0deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.15) 60%, transparent 100%)' }} />

              {/* Content */}
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <div className="flex items-center gap-3 mb-1">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: color }}>
                    <Icon className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-white font-bold text-lg">{label}</span>
                </div>
                <p className="text-white/75 text-sm">{desc}</p>
              </div>

              {/* Hover arrow */}
              <div className="absolute top-4 right-4 w-8 h-8 bg-white/0 group-hover:bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center transition-all duration-300 opacity-0 group-hover:opacity-100">
                <ArrowRight className="h-4 w-4 text-white" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="bg-gray-50 py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-gray-900 mb-2">How it works</h2>
            <p className="text-gray-500">Simple steps to find what you need</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {HOW_IT_WORKS.map(({ icon: Icon, step, title, desc }) => (
              <div key={step} className="text-center">
                <div className="relative inline-flex mb-5">
                  <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-200">
                    <Icon className="h-7 w-7 text-white" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-6 h-6 bg-gray-900 text-white text-xs font-black rounded-full flex items-center justify-center">
                    {step.slice(-1)}
                  </span>
                </div>
                <h3 className="font-bold text-gray-900 text-lg mb-1">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Trust row ── */}
      <section className="border-y border-gray-100 py-8 px-6">
        <div className="max-w-4xl mx-auto flex flex-wrap justify-center gap-8">
          {[
            { icon: Shield, label: 'Verified Listings' },
            { icon: MapPin, label: 'Island-wide Coverage' },
            { icon: MessageCircle, label: 'Direct Messaging' },
            { icon: Building2, label: 'All Categories' },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-2.5 text-gray-600">
              <Icon className="h-5 w-5 text-emerald-500" />
              <span className="font-semibold text-sm">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-16 px-6">
        <div
          className="max-w-3xl mx-auto rounded-3xl p-12 text-center relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #064e3b, #065f46, #0f172a)' }}
        >
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
          <div className="relative">
            <Upload className="h-10 w-10 text-emerald-400 mx-auto mb-4" />
            <h2 className="text-3xl font-black text-white mb-3">Have something to offer?</h2>
            <p className="text-white/60 mb-8 text-base">List your property, service, or product and reach thousands of people across Sri Lanka.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/profile/create-listing"
                className="px-8 py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition-colors"
              >
                Post a Listing
              </Link>
              <Link
                href="/profile/create-ad"
                className="px-8 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition-colors border border-white/20"
              >
                Run an Ad
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
