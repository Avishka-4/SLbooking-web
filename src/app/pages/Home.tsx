'use client'

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import {
  Search, MapPin, Briefcase,
  Building2, TreePine, Upload, Star, Shield,
  CheckCircle, Sparkles, Wrench, ArrowRight, MessageCircle,
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';

const CATEGORIES = [
  {
    href: '/services/repair',
    image: '/repair-service-hero.jpg',
    icon: Wrench,
    label: 'Repair Services',
    desc: 'Plumbing, electrical, AC & more',
    color: '#f59e0b',
    badge: 'New',
  },
  {
    href: '/services/lifestyle',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&h=500&fit=crop&q=80',
    icon: Sparkles,
    label: 'Lifestyle',
    desc: 'Clothing rentals, salons & spas',
    color: '#a855f7',
    badge: 'Trending',
  },
  {
    href: '/market/businesses',
    image: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=700&h=500&fit=crop&q=80',
    icon: Briefcase,
    label: 'Businesses',
    desc: 'Hotels, restaurants & banquet halls',
    color: '#f97316',
    badge: null,
  },
  {
    href: '/market/lands',
    image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=700&h=500&fit=crop&q=80',
    icon: TreePine,
    label: 'Lands',
    desc: 'Residential & agricultural plots',
    color: '#16a34a',
    badge: 'New',
  },
];

const HOW_IT_WORKS = [
  { icon: Search, step: '01', title: 'Search', desc: 'Browse listings by category, location, or keyword.' },
  { icon: Star, step: '02', title: 'Choose', desc: 'Read details and contact the host directly.' },
  { icon: CheckCircle, step: '03', title: 'Enjoy', desc: 'Book or message through the platform \u2014 done!' },
];


const MARQUEE_ITEMS = [
  'Beachfront Villas', 'Luxury Spas', 'Prime Businesses',
  'Agricultural Lands', 'Boutique Shops', 'Hillside Cottages',
  'Hair Salons', 'Ocean-view Properties', 'Eco Retreats', 'City Apartments',
];


function useScrollReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, visible };
}


export default function Home() {
  const [search, setSearch] = useState('');
  const router = useRouter();
  const heroLoaded = true;
  const categoriesReveal = useScrollReveal();
  const howItWorksReveal = useScrollReveal();
  const ctaReveal = useScrollReveal();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) router.push(`/services/repair?q=${encodeURIComponent(search.trim())}`);
  };

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      <Header />

      {/* Hero */}
      <section className="relative overflow-hidden" style={{ minHeight: 560 }}>
        <img
          src="https://images.unsplash.com/photo-1568918223182-5ab2f1d87ec5?w=1600&h=700&fit=crop&q=80"
          alt="Explore local services, venues, and land on SLbooking Sri Lanka"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ transform: heroLoaded ? 'scale(1)' : 'scale(1.06)', transition: 'transform 7s ease-out' }}
        />
        <div className="absolute inset-0 hero-gradient-anim" />
        <div className="absolute top-12 left-8 w-64 h-64 rounded-full opacity-10 blur-3xl blob-anim" style={{ background: '#10b981' }} />
        <div className="absolute bottom-16 right-12 w-80 h-80 rounded-full opacity-10 blur-3xl blob-anim-reverse" style={{ background: '#0ea5e9', animationDelay: '1.5s' }} />

        <div className="relative max-w-4xl mx-auto px-6 py-28 text-center">
          <div
            className="inline-flex items-center gap-2 bg-emerald-400/20 border border-emerald-400/40 text-emerald-300 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-6 backdrop-blur-sm"
            style={{ opacity: heroLoaded ? 1 : 0, transform: heroLoaded ? 'translateY(0)' : 'translateY(16px)', transition: 'all 0.6s cubic-bezier(0.22,1,0.36,1)' }}
          >
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            Sri Lanka's Local Marketplace
          </div>

          <h1
            className="text-4xl sm:text-6xl font-black text-white mb-5 leading-tight"
            style={{ opacity: heroLoaded ? 1 : 0, transform: heroLoaded ? 'translateY(0)' : 'translateY(28px)', transition: 'all 0.65s cubic-bezier(0.22,1,0.36,1) 0.1s' }}
          >
            SLbooking Sri Lanka<br />
            <span className="text-emerald-400" style={{ textShadow: '0 0 40px rgba(52,211,153,0.45)' }}>Find what you need locally.</span>
          </h1>

          <p
            className="text-white/70 text-lg mb-10 max-w-xl mx-auto"
            style={{ opacity: heroLoaded ? 1 : 0, transform: heroLoaded ? 'translateY(0)' : 'translateY(20px)', transition: 'all 0.65s cubic-bezier(0.22,1,0.36,1) 0.2s' }}
          >
            Explore repair services, clothing rentals, salons, spas, hotels, restaurants,
            banquet halls, and land listings across Sri Lanka.
          </p>

          <form
            onSubmit={handleSearch}
            className="max-w-2xl mx-auto"
            style={{ opacity: heroLoaded ? 1 : 0, transform: heroLoaded ? 'translateY(0) scale(1)' : 'translateY(20px) scale(0.97)', transition: 'all 0.7s cubic-bezier(0.22,1,0.36,1) 0.3s' }}
          >
            <div className="flex items-center gap-3 bg-white rounded-2xl p-2 shadow-2xl ring-1 ring-white/20 hover:ring-2 hover:ring-emerald-300/50 transition-all duration-300">
              <div className="flex items-center gap-3 flex-1 px-4">
                <Search className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search repair services, lifestyle, businesses..."
                  className="w-full py-3 bg-transparent focus:outline-none text-gray-800 text-base placeholder:text-gray-400"
                />
              </div>
              <button
                type="submit"
                className="px-7 py-3 text-white font-bold rounded-xl flex-shrink-0 relative overflow-hidden group"
                style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}
              >
                <span className="relative z-10">Search</span>
                <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-all duration-300" />
                <div className="absolute inset-0 btn-shimmer" />
              </button>
            </div>
          </form>

          <div
            className="flex items-center justify-center gap-2 mt-5 flex-wrap"
            style={{ opacity: heroLoaded ? 1 : 0, transition: 'opacity 0.7s ease 0.5s' }}
          >
            <span className="text-white/40 text-xs">Popular:</span>
            {['AC Repair', 'Saree Rentals', 'Banquet Halls', 'Land for Sale'].map((tag) => (
              <button
                key={tag}
                onClick={() => setSearch(tag)}
                className="px-3 py-1 bg-white/10 hover:bg-white/20 text-white/80 hover:text-white text-xs rounded-full border border-white/15 hover:border-white/30 transition-all duration-200 hover:scale-105"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Marquee ticker */}
      <div className="bg-emerald-500 py-3 overflow-hidden">
        <div className="flex marquee-track gap-12 whitespace-nowrap">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span key={i} className="text-white font-semibold text-sm flex-shrink-0 flex items-center gap-3">
              <span className="w-1.5 h-1.5 bg-white/60 rounded-full" />
              {item}
            </span>
          ))}
        </div>
      </div>

      <section className="border-b border-gray-100 bg-white px-6 py-14">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="mb-4 text-3xl font-black text-gray-900">What is SLbooking?</h2>
          <p className="mx-auto max-w-3xl text-base leading-7 text-gray-600">
            <strong className="text-gray-900">SLbooking.lk</strong>, also known as SL Booking,
            is a Sri Lankan marketplace that connects people with local service providers,
            hospitality businesses, event venues, clothing rentals, and land listings.
          </p>
          <p className="mx-auto mt-3 max-w-3xl text-base leading-7 text-gray-600">
            Browse the four main sections, filter listings by location and category, review
            the available details, and contact the advertiser directly through the platform.
          </p>
        </div>
      </section>


      {/* Categories */}
      <section className="max-w-6xl mx-auto px-6 py-16" ref={categoriesReveal.ref}>
        <div
          className="text-center mb-10"
          style={{
            opacity: categoriesReveal.visible ? 1 : 0,
            transform: categoriesReveal.visible ? 'translateY(0)' : 'translateY(20px)',
            transition: 'all 0.6s cubic-bezier(0.22,1,0.36,1)',
          }}
        >
          <h2 className="text-3xl font-black text-gray-900 mb-2">Explore by Category</h2>
          <p className="text-gray-500">Tap a category to browse all listings</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-2xl mx-auto">
          {CATEGORIES.map(({ href, image, icon: Icon, label, desc, color, badge }, idx) => (
            <Link
              key={label}
              href={href}
              className="group relative rounded-2xl overflow-hidden block"
              style={{
                height: 230,
                opacity: categoriesReveal.visible ? 1 : 0,
                transform: categoriesReveal.visible ? 'translateY(0) scale(1)' : 'translateY(28px) scale(0.96)',
                transition: `opacity 0.55s cubic-bezier(0.22,1,0.36,1) ${0.1 + idx * 0.09}s, transform 0.55s cubic-bezier(0.22,1,0.36,1) ${0.1 + idx * 0.09}s, box-shadow 0.3s ease`,
                boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
              }}
              onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 20px 56px rgba(0,0,0,0.22)')}
              onMouseLeave={e => (e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.08)')}
            >
              <img src={image} alt={label} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <div className="absolute inset-0" style={{ background: 'linear-gradient(0deg, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.18) 55%, transparent 100%)' }} />
              <div className="absolute inset-0 card-shine opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              {badge && (
                <div
                  className="absolute top-3 left-3 px-2.5 py-1 text-white text-xs font-bold rounded-full"
                  style={{ background: color, boxShadow: `0 0 14px ${color}90` }}
                >
                  {badge}
                </div>
              )}
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <div className="flex items-center gap-3 mb-1">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300" style={{ background: color }}>
                    <Icon className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-white font-bold text-lg">{label}</span>
                </div>
                <p className="text-white/75 text-sm">{desc}</p>
              </div>
              <div className="absolute top-3 right-3 w-9 h-9 bg-white/0 group-hover:bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center transition-all duration-300 opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0">
                <ArrowRight className="h-4 w-4 text-white" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-50 py-16 px-6" ref={howItWorksReveal.ref}>
        <div className="max-w-4xl mx-auto">
          <div
            className="text-center mb-12"
            style={{
              opacity: howItWorksReveal.visible ? 1 : 0,
              transform: howItWorksReveal.visible ? 'translateY(0)' : 'translateY(20px)',
              transition: 'all 0.6s cubic-bezier(0.22,1,0.36,1)',
            }}
          >
            <h2 className="text-3xl font-black text-gray-900 mb-2">How it works</h2>
            <p className="text-gray-500">Simple steps to find what you need</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {HOW_IT_WORKS.map(({ icon: Icon, step, title, desc }, idx) => (
              <div
                key={step}
                className="text-center group cursor-default"
                style={{
                  opacity: howItWorksReveal.visible ? 1 : 0,
                  transform: howItWorksReveal.visible ? 'translateY(0)' : 'translateY(32px)',
                  transition: `opacity 0.6s cubic-bezier(0.22,1,0.36,1) ${0.1 + idx * 0.14}s, transform 0.6s cubic-bezier(0.22,1,0.36,1) ${0.1 + idx * 0.14}s`,
                }}
              >
                <div className="relative inline-flex mb-5">
                  <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-200 group-hover:-translate-y-2 group-hover:shadow-xl group-hover:shadow-emerald-300 transition-all duration-300">
                    <Icon className="h-7 w-7 text-white" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-6 h-6 bg-gray-900 text-white text-xs font-black rounded-full flex items-center justify-center">
                    {step.slice(-1)}
                  </span>
                </div>
                <h3 className="font-bold text-gray-900 text-lg mb-1 group-hover:text-emerald-600 transition-colors">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust row */}
      <section className="border-y border-gray-100 py-8 px-6 bg-white">
        <div className="max-w-4xl mx-auto flex flex-wrap justify-center gap-8">
          {[
            { icon: Shield, label: 'Local Listings' },
            { icon: MapPin, label: 'Island-wide Coverage' },
            { icon: MessageCircle, label: 'Direct Messaging' },
            { icon: Building2, label: 'All Categories' },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-2.5 text-gray-600 group hover:text-emerald-600 transition-colors duration-200 cursor-default">
              <div className="w-8 h-8 bg-emerald-50 group-hover:bg-emerald-100 rounded-lg flex items-center justify-center transition-colors duration-200">
                <Icon className="h-4 w-4 text-emerald-500" />
              </div>
              <span className="font-semibold text-sm">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6" ref={ctaReveal.ref}>
        <div
          className="max-w-3xl mx-auto rounded-3xl p-12 text-center relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #064e3b, #065f46, #0f172a)',
            opacity: ctaReveal.visible ? 1 : 0,
            transform: ctaReveal.visible ? 'translateY(0) scale(1)' : 'translateY(32px) scale(0.97)',
            transition: 'all 0.7s cubic-bezier(0.22,1,0.36,1)',
          }}
        >
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
          <div className="absolute -top-12 -left-12 w-48 h-48 bg-emerald-500/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl" />
          <div className="relative">
            <div className="w-16 h-16 bg-emerald-500/20 border border-emerald-400/30 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <Upload className="h-8 w-8 text-emerald-400 float-y" />
            </div>
            <h2 className="text-3xl font-black text-white mb-3">Have something to offer?</h2>
            <p className="text-white/60 mb-8 text-base">List your property, service, or venue and reach people across Sri Lanka.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/profile/create-listing"
                className="px-8 py-3.5 text-white font-bold rounded-xl relative overflow-hidden group"
                style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}
              >
                <span className="relative z-10">Post a Listing</span>
                <div className="absolute inset-0 btn-shimmer" />
                <div className="absolute inset-0 rounded-xl pulse-ring" />
              </Link>
              <Link
                href="/profile/create-ad"
                className="px-8 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition-all duration-200 border border-white/20 hover:border-white/40 hover:scale-105"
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
