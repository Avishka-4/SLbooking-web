'use client'

import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Plus, Trash2, Eye, Star, TrendingUp, ToggleRight, MoreVertical } from 'lucide-react';

const myAds = [
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1594873604892-b599f847e859?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBhcGFydG1lbnQlMjBpbnRlcmlvcnxlbnwxfHx8fDE3NzM4MzY0NDR8MA&ixlib=rb-4.1.0&q=80&w=1080',
    title: 'Modern Apartment - Colombo 3',
    category: 'Rental',
    price: 'Rs 15,000 / day',
    status: 'active',
    views: 1240,
    bookings: 8,
    rating: 4.9,
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1654024439475-c12d4c218582?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb3p5JTIwYmVhY2glMjBob3VzZXxlbnwxfHx8fDE3NzM5NDYyNDh8MA&ixlib=rb-4.1.0&q=80&w=1080',
    title: 'Cozy Beach House - Bentota',
    category: 'Rental',
    price: 'Rs 25,000 / day',
    status: 'active',
    views: 876,
    bookings: 5,
    rating: 4.8,
  },
  {
    id: 3,
    image: 'https://images.unsplash.com/photo-1615908397724-6dc711db34a7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBjYXIlMjBTVVZ8ZW58MXx8fHwxNzczOTQ2MjUyfDA&ixlib=rb-4.1.0&q=80&w=1080',
    title: 'Luxury SUV - Toyota Land Cruiser',
    category: 'Vehicle',
    price: 'Rs 18,000 / day',
    status: 'paused',
    views: 432,
    bookings: 2,
    rating: 4.7,
  },
  {
    id: 4,
    image: 'https://images.unsplash.com/photo-1700025381480-8297144a18f7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZ3JpY3VsdHVyYWwlMjBsYW5kJTIwZmFybXxlbnwxfHx8fDE3NzM5NDYyNTV8MA&ixlib=rb-4.1.0&q=80&w=1080',
    title: 'Residential Plot - 15 Perches, Kandy',
    category: 'Land',
    price: 'Rs 8.5M',
    status: 'draft',
    views: 98,
    bookings: 0,
    rating: null,
  },
];

const StatusBadge = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    active: 'bg-green-50 text-green-700',
    paused: 'bg-yellow-50 text-yellow-700',
    draft: 'bg-gray-100 text-gray-600',
  };
  return (
    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs capitalize ${styles[status] || styles.draft}`}>
      {status}
    </span>
  );
};

export default function ManageAds() {
  const { isLoggedIn } = useAuth();
  const router = useRouter();
  const [ads, setAds] = useState(myAds);
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    if (!isLoggedIn) router.push('/login');
  }, [isLoggedIn, navigate]);

  const toggleStatus = (id: number) => {
    setAds((prev) =>
      prev.map((ad) =>
        ad.id === id
          ? { ...ad, status: ad.status === 'active' ? 'paused' : 'active' }
          : ad
      )
    );
  };

  const handleEditAd = (ad: typeof myAds[0]) => {
    // Navigate to edit page - in real app, map category to service type
    const typeMap: Record<string, string> = {
      'Rental': 'rental',
      'Vehicle': 'vehicle',
      'Land': 'land',
      'Lifestyle': 'lifestyle',
      'Tutoring': 'tutoring',
      'Business': 'business',
    };
    const serviceType = typeMap[ad.category] || 'rental';
    router.push(`/edit-listing/${serviceType}/${ad.id}`);
  };

  const handleDeleteAd = (id: number) => {
    if (confirm('Are you sure you want to delete this ad?')) {
      setAds((prev) => prev.filter((ad) => ad.id !== id));
    }
  };

  const filtered = activeFilter === 'all' ? ads : ads.filter((a) => a.status === activeFilter);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Manage Ads</h1>
            <p className="text-muted-foreground mt-1">View and manage all your listings</p>
          </div>
          <Link 
            href="/profile/create-ad"
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl hover:bg-accent transition-colors"
          >
            <Plus className="h-4 w-4" />
            New Listing
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Listings', value: ads.length, icon: <TrendingUp className="h-5 w-5 text-primary" /> },
            { label: 'Active', value: ads.filter((a) => a.status === 'active').length, icon: <ToggleRight className="h-5 w-5 text-green-600" /> },
            { label: 'Total Views', value: ads.reduce((s, a) => s + a.views, 0).toLocaleString(), icon: <Eye className="h-5 w-5 text-blue-500" /> },
            { label: 'Bookings', value: ads.reduce((s, a) => s + a.bookings, 0), icon: <Star className="h-5 w-5 text-yellow-500" /> },
          ].map((stat) => (
            <div key={stat.label} className="bg-white border border-border rounded-2xl p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">{stat.label}</span>
                {stat.icon}
              </div>
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6">
          {['all', 'active', 'paused', 'draft'].map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-4 py-1.5 rounded-full text-sm capitalize transition-colors ${
                activeFilter === f ? 'bg-primary text-white' : 'bg-white border border-border hover:bg-muted'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Listings */}
        <div className="space-y-4">
          {filtered.map((ad) => (
            <div key={ad.id} className="bg-white border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
              <div className="flex gap-4 p-4">
                <img src={ad.image} alt={ad.title} className="w-24 h-20 object-cover rounded-xl flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-foreground">{ad.title}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">{ad.category}</span>
                        <StatusBadge status={ad.status} />
                        <span className="text-sm text-muted-foreground">{ad.price}</span>
                      </div>
                    </div>
                    <button className="p-1.5 hover:bg-muted rounded-lg transition-colors flex-shrink-0">
                      <MoreVertical className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </div>
                  <div className="flex items-center gap-5 mt-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Eye className="h-3.5 w-3.5" />
                      {ad.views.toLocaleString()} views
                    </span>
                    <span>{ad.bookings} bookings</span>
                    {ad.rating && (
                      <span className="flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                        {ad.rating}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap" 
                      style={{
                        backgroundColor: ad.paymentStatus === 'approved' ? '#d1fae5' : ad.paymentStatus === 'rejected' ? '#fee2e2' : '#fef3c7',
                        color: ad.paymentStatus === 'approved' ? '#065f46' : ad.paymentStatus === 'rejected' ? '#991b1b' : '#92400e'
                      }}
                    >
                      {ad.paymentStatus === 'approved' ? 'Approved' : ad.paymentStatus === 'rejected' ? 'Denied' : 'Pending'}
                    </div>
                    <button 
                      onClick={() => handleDeleteAd(ad.id)}
                      className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete listing"
                    >
                      <Trash2 className="h-4 w-4 text-red-400" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
}