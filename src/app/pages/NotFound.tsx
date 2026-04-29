'use client'

import Link from 'next/link';
import { Home, Search, ArrowLeft, MapPin, Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-primary/20 to-accent/20 flex items-center justify-center p-4 overflow-hidden relative">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl animate-pulse delay-500" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto text-center">
        {/* Animated 404 */}
        <div className="relative mb-8">
          <div className="absolute inset-0 flex items-center justify-center">
            <Compass className="w-48 h-48 text-primary/10 animate-spin-slow" />
          </div>
          <h1 className="text-[180px] sm:text-[240px] font-black text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-primary animate-gradient leading-none">
            404
          </h1>
        </div>

        {/* Message */}
        <div className="mb-12 space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/20 text-primary rounded-full text-sm backdrop-blur-sm border border-primary/30 mb-4">
            <MapPin className="h-4 w-4" />
            <span>Lost in Sri Lanka?</span>
          </div>
          
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Oops! Page Not Found
          </h2>
          <p className="text-xl text-white/80 max-w-2xl mx-auto mb-2">
            Looks like you've ventured off the beaten path.
          </p>
          <p className="text-white/60 max-w-xl mx-auto">
            The page you're looking for doesn't exist or has been moved. Let's get you back on track!
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
          <Link
            to="/"
            className="group flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-primary to-accent text-white rounded-xl hover:shadow-2xl hover:shadow-primary/50 transition-all duration-300 hover:scale-105 font-bold"
          >
            <Home className="h-5 w-5 group-hover:scale-110 transition-transform" />
            Back to Home
          </Link>
          
          <Link
            to="/services"
            className="flex items-center gap-3 px-8 py-4 bg-white/10 backdrop-blur-sm text-white border-2 border-white/30 rounded-xl hover:bg-white/20 hover:border-white/50 transition-all duration-300 hover:scale-105 font-bold"
          >
            <Search className="h-5 w-5" />
            Browse Services
          </Link>
        </div>

        {/* Popular Links */}
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8 max-w-2xl mx-auto">
          <h3 className="text-white font-semibold mb-6 text-lg">Popular Destinations</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { label: 'Services', path: '/services' },
              { label: 'Market', path: '/market' },
              { label: 'Rentals', path: '/services/rentals' },
              { label: 'Lifestyle', path: '/services/lifestyle' },
              { label: 'Vehicles', path: '/market/vehicles' },
              { label: 'Businesses', path: '/market/businesses' },
            ].map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="px-4 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl border border-white/10 hover:border-primary/50 transition-all hover:scale-105 font-medium text-sm"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Fun Element */}
        <div className="mt-12 text-white/40 text-sm flex items-center justify-center gap-2">
          <ArrowLeft className="h-4 w-4 animate-bounce-horizontal" />
          <span>Error Code: SL-404 | SLbooking</span>
        </div>
      </div>

      <style>{`
        @keyframes spin-slow {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        
        @keyframes gradient {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }
        
        @keyframes bounce-horizontal {
          0%, 100% {
            transform: translateX(0);
          }
          50% {
            transform: translateX(-10px);
          }
        }
        
        .animate-spin-slow {
          animation: spin-slow 20s linear infinite;
        }
        
        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 3s ease infinite;
        }
        
        .animate-bounce-horizontal {
          animation: bounce-horizontal 2s ease-in-out infinite;
        }
        
        .delay-500 {
          animation-delay: 500ms;
        }
        
        .delay-1000 {
          animation-delay: 1000ms;
        }
      `}</style>
    </div>
  );
}
