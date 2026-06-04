'use client'

import { Menu, X, ChevronDown, BookOpen, Mail, LogOut, User, HelpCircle, LogIn, Settings, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useAuth } from '../contexts/AuthContext';
import HeaderAuthSection from './HeaderAuthSection';

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen]     = useState(false);
  const [marketOpen, setMarketOpen]         = useState(false);
  const { isLoggedIn, logout }              = useAuth();
  const router                              = useRouter();

  const handleMobileLogout = async () => {
    await logout();
    setMobileMenuOpen(false);
    router.push('/');
  };

  return (
    <header
      className="sticky top-0 z-50 shadow-lg"
      style={{ background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 50%, #a7f3d0 100%)', borderBottom: '1px solid rgba(255,255,255,0.3)' }}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-24">

          {/* Logo */}
          <Link href="/" className="flex items-center group relative">
            <div className="relative z-10 transition-transform duration-300 group-hover:scale-105 p-2">
              <Image
                src="/e33f22c8f57ac029d2b21b7b913303c58a34d5a4.png"
                alt="SLbooking"
                width={120}
                height={120}
                style={{ width: 'auto', height: '96px' }}
                className="object-contain drop-shadow-sm"
                priority
              />
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {/* Services Dropdown */}
            <div
              className="relative group"
              onMouseEnter={() => setServicesOpen(true)}
              onMouseLeave={() => setServicesOpen(false)}
            >
              <Link href="/services" className="flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all duration-300 group-hover:shadow-md" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', fontWeight: 600 }}>
                <Settings className="h-4 w-4 text-white group-hover:rotate-90 transition-transform duration-300" />
                <span className="text-white">Services</span>
                <ChevronDown className="h-4 w-4 text-white/90 group-hover:translate-y-0.5 transition-transform" />
              </Link>
              {servicesOpen && (
                <div className="absolute top-full left-0 mt-1 w-60 bg-white rounded-2xl shadow-xl border border-emerald-100 py-2 z-50">
                  <div className="px-3 py-2 mb-1">
                    <p className="text-xs text-emerald-600 uppercase tracking-wide" style={{ fontWeight: 600 }}>Explore local · Enjoy deals</p>
                  </div>
                  <Link href="/services/rentals" className="block px-4 py-3 hover:bg-emerald-50 transition-colors rounded-xl mx-1" onClick={() => setServicesOpen(false)}>
                    <div className="text-gray-900" style={{ fontWeight: 600 }}>Rentals</div>
                    <div className="text-sm text-gray-500">Holiday stays & properties</div>
                  </Link>
                  <Link href="/services/lifestyle" className="block px-4 py-3 hover:bg-emerald-50 transition-colors rounded-xl mx-1" onClick={() => setServicesOpen(false)}>
                    <div className="text-gray-900" style={{ fontWeight: 600 }}>Lifestyle Services</div>
                    <div className="text-sm text-gray-500">Suits, spas, hair styling</div>
                  </Link>
                  <Link href="/services/tutoring" className="block px-4 py-3 hover:bg-emerald-50 transition-colors rounded-xl mx-1" onClick={() => setServicesOpen(false)}>
                    <div className="text-gray-900" style={{ fontWeight: 600 }}>Tutoring</div>
                    <div className="text-sm text-gray-500">O/L, A/L, English</div>
                  </Link>
                </div>
              )}
            </div>

            {/* Market Dropdown */}
            <div
              className="relative group"
              onMouseEnter={() => setMarketOpen(true)}
              onMouseLeave={() => setMarketOpen(false)}
            >
              <Link href="/market" className="flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all duration-300 group-hover:shadow-md" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', fontWeight: 600 }}>
                <ShoppingBag className="h-4 w-4 text-white group-hover:scale-110 transition-transform duration-300" />
                <span className="text-white">Market</span>
                <ChevronDown className="h-4 w-4 text-white/90 group-hover:translate-y-0.5 transition-transform" />
              </Link>
              {marketOpen && (
                <div className="absolute top-full left-0 mt-1 w-60 bg-white rounded-2xl shadow-xl border border-emerald-100 py-2 z-50">
                  <div className="px-3 py-2 mb-1">
                    <p className="text-xs text-emerald-600 uppercase tracking-wide" style={{ fontWeight: 600 }}>Explore the island · Enjoy the comfort</p>
                  </div>
                  <Link href="/market/businesses" className="block px-4 py-3 hover:bg-emerald-50 transition-colors rounded-xl mx-1" onClick={() => setMarketOpen(false)}>
                    <div className="text-gray-900" style={{ fontWeight: 600 }}>Businesses</div>
                    <div className="text-sm text-gray-500">Hotels, venues, wedding halls</div>
                  </Link>
                  <Link href="/market/lands" className="block px-4 py-3 hover:bg-emerald-50 transition-colors rounded-xl mx-1" onClick={() => setMarketOpen(false)}>
                    <div className="text-gray-900" style={{ fontWeight: 600 }}>Lands</div>
                    <div className="text-sm text-gray-500">Property for sale/rent</div>
                  </Link>
                  <Link href="/market/vehicles" className="block px-4 py-3 hover:bg-emerald-50 transition-colors rounded-xl mx-1" onClick={() => setMarketOpen(false)}>
                    <div className="text-gray-900" style={{ fontWeight: 600 }}>Vehicles</div>
                    <div className="text-sm text-gray-500">Bikes, cars, SUVs</div>
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Desktop right section */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/blogs"
              className="flex items-center gap-1.5 px-3 py-2 text-gray-700 hover:text-gray-900 hover:bg-white/20 rounded-xl transition-colors text-sm"
              style={{ fontWeight: 500 }}
            >
              <BookOpen className="h-4 w-4" />
              Blogs
            </Link>

            <HeaderAuthSection />
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6 text-gray-700" />
            ) : (
              <Menu className="h-6 w-6 text-gray-700" />
            )}
          </button>
        </div>

        {/* Mobile Menu — only rendered on client after user interaction, no SSR concern */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4" style={{ borderTop: '1px solid rgba(255,255,255,0.12)' }}>
            <div className="flex flex-col gap-2">
              <div>
                <div className="mb-1 text-emerald-300 px-3 text-xs uppercase tracking-widest" style={{ fontWeight: 600 }}>Services</div>
                <div className="space-y-1">
                  {[
                    { href: '/services/rentals',   label: 'Rentals' },
                    { href: '/services/lifestyle',  label: 'Lifestyle Services' },
                    { href: '/services/tutoring',   label: 'Tutoring' },
                  ].map((l) => (
                    <Link
                      key={l.href}
                      href={l.href}
                      className="block py-2 px-3 text-white/90 hover:text-white hover:bg-white/10 rounded-xl transition-colors text-sm"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {l.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1 text-emerald-300 px-3 text-xs uppercase tracking-widest" style={{ fontWeight: 600 }}>Market</div>
                <div className="space-y-1">
                  {[
                    { href: '/market/businesses', label: 'Businesses' },
                    { href: '/market/lands',      label: 'Lands' },
                    { href: '/market/vehicles',   label: 'Vehicles' },
                  ].map((l) => (
                    <Link
                      key={l.href}
                      href={l.href}
                      className="block py-2 px-3 text-white/90 hover:text-white hover:bg-white/10 rounded-xl transition-colors text-sm"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {l.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="pt-3 mt-2 space-y-1" style={{ borderTop: '1px solid rgba(255,255,255,0.12)' }}>
                <Link
                  href="/blogs"
                  className="flex items-center gap-2 py-2 px-3 text-white/90 hover:text-white hover:bg-white/10 rounded-xl transition-colors text-sm"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <BookOpen className="h-4 w-4" />
                  Blogs
                </Link>

                {/* Mobile menu opens only after user click — isLoggedIn is always current here */}
                {isLoggedIn ? (
                  <>
                    <Link
                      href="/messages"
                      className="flex items-center gap-2 py-2 px-3 text-white/90 hover:text-white hover:bg-white/10 rounded-xl transition-colors text-sm"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Mail className="h-4 w-4" />
                      Messages
                    </Link>
                    <Link
                      href="/profile"
                      className="flex items-center gap-2 py-2 px-3 text-white/90 hover:text-white hover:bg-white/10 rounded-xl transition-colors text-sm"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <User className="h-4 w-4" />
                      Profile
                    </Link>
                    <button
                      onClick={handleMobileLogout}
                      className="flex items-center gap-2 w-full py-2 px-3 text-red-300 hover:bg-red-900/20 rounded-xl transition-colors text-sm"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/faqs"
                      className="flex items-center gap-2 py-2 px-3 text-white/90 hover:text-white hover:bg-white/10 rounded-xl transition-colors text-sm"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <HelpCircle className="h-4 w-4" />
                      FAQs
                    </Link>
                    <Link
                      href="/login"
                      className="flex items-center gap-2 py-2 px-3 rounded-xl transition-colors text-sm text-white"
                      style={{ background: 'linear-gradient(135deg, #10b981, #059669)', fontWeight: 500 }}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <LogIn className="h-4 w-4" />
                      Login / Register
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
