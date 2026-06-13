'use client'

import { useRouter } from 'next/navigation';
import { Header } from '@/app/components/Header';
import { Footer } from '@/app/components/Footer';
import {
  Home as HomeIcon, Sparkles, GraduationCap,
  Briefcase, TreePine, Car, ArrowLeft,
} from 'lucide-react';

const LISTING_TYPES = [
  { id: 'rental',    label: 'Rental',    desc: 'Holiday stays & properties',        icon: HomeIcon,       color: 'from-blue-500 to-blue-600' },
  { id: 'lifestyle', label: 'Lifestyle', desc: 'Spas, salons & personal care',       icon: Sparkles,       color: 'from-purple-500 to-purple-600' },
  { id: 'tutoring',  label: 'Tutoring',  desc: 'O/L, A/L & language classes',        icon: GraduationCap,  color: 'from-green-500 to-green-600' },
  { id: 'business',  label: 'Business',  desc: 'Restaurants, cafes & stores',         icon: Briefcase,      color: 'from-orange-500 to-orange-600' },
  { id: 'land',      label: 'Land',      desc: 'Real estate & agricultural plots',    icon: TreePine,       color: 'from-teal-500 to-teal-600' },
  { id: 'vehicle',   label: 'Vehicle',   desc: 'Cars, SUVs & motorbikes',             icon: Car,            color: 'from-red-500 to-red-600' },
];

export default function CreateListingPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-primary hover:text-accent mb-8"
        >
          <ArrowLeft className="h-5 w-5" /> Back
        </button>

        <div
          className="rounded-3xl p-8 mb-10 text-white"
          style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%)' }}
        >
          <h1 className="text-3xl font-bold mb-2">Post a Listing</h1>
          <p className="text-white/90">Choose a category to get started</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {LISTING_TYPES.map(({ id, label, desc, icon: Icon, color }) => (
            <button
              key={id}
              onClick={() => router.push(`/create-listing/${id}`)}
              className="group relative overflow-hidden rounded-2xl p-6 text-left border-2 border-border hover:border-transparent hover:shadow-xl transition-all hover:scale-[1.02] bg-white"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-0 group-hover:opacity-10 transition-opacity`} />
              <div className="relative">
                <div className={`w-14 h-14 bg-gradient-to-br ${color} rounded-2xl flex items-center justify-center mb-4 text-white shadow-lg group-hover:scale-110 transition-transform`}>
                  <Icon className="h-7 w-7" />
                </div>
                <h3 className="font-bold text-foreground text-lg mb-1">{label}</h3>
                <p className="text-sm text-muted-foreground">{desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}
