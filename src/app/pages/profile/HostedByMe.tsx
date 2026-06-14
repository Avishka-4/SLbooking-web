'use client'

import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import { api } from '../../lib/apiClient';
import { toast } from 'sonner';
import {
  MapPin, Settings, GraduationCap, Briefcase, TreePine, Car,
  RotateCcw, Trash2, Clock, Eye, Plus, X, Home as HomeIcon, Loader2, Flame, Zap,
  Archive, RefreshCw
} from 'lucide-react';

interface HostedListing {
  id: string;
  type: string;
  title: string;
  image: string | null;
  location: string;
  price: string;
  rating: number;
  reviews: number;
  views: number;
  expiresAt: string | null;
  status: string;
}

// ── Real-time countdown component ─────────────────────────────────────────────
function ExpiryCountdown({ expiresAt }: { expiresAt: string | null }) {
  const [remaining, setRemaining] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!expiresAt) return;

    const tick = () => {
      const diff = new Date(expiresAt).getTime() - Date.now();
      setRemaining(Math.max(0, diff));
    };

    tick();
    timerRef.current = setInterval(tick, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [expiresAt]);

  if (!expiresAt) {
    return (
      <div className="flex items-center gap-1.5 text-muted-foreground text-sm">
        <Clock className="h-3.5 w-3.5" />
        <span className="font-medium">—</span>
      </div>
    );
  }

  if (remaining === null) return null;

  const totalSeconds = Math.floor(remaining / 1000);
  const days    = Math.floor(totalSeconds / 86400);
  const hours   = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const expired = remaining === 0;

  const isUrgent   = days === 0 && hours < 24;
  const isWarning  = days <= 3 && !isUrgent;
  const isSafe     = days > 3;

  const scheme = expired
    ? { bg: 'bg-gray-100', text: 'text-gray-500', border: 'border-gray-200', label: 'text-gray-400', dot: 'bg-gray-300' }
    : isUrgent
    ? { bg: 'bg-red-50',   text: 'text-red-600',   border: 'border-red-200',   label: 'text-red-400',   dot: 'bg-red-500' }
    : isWarning
    ? { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200', label: 'text-amber-400', dot: 'bg-amber-500' }
    : { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200', label: 'text-green-500', dot: 'bg-green-500' };

  if (expired) {
    return (
      <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl ${scheme.bg} ${scheme.border} border`}>
        <span className={`text-xs font-bold ${scheme.text} uppercase tracking-wide`}>Expired</span>
      </div>
    );
  }

  const pad = (n: number) => String(n).padStart(2, '0');

  const unitBox = (value: number, unit: string) => (
    <div className="flex flex-col items-center">
      <div className={`w-10 h-10 flex items-center justify-center rounded-xl ${scheme.bg} ${scheme.border} border font-mono font-black text-lg leading-none ${scheme.text} ${isUrgent ? 'animate-pulse' : ''}`}>
        {pad(value)}
      </div>
      <span className={`text-[9px] font-bold uppercase tracking-widest mt-1 ${scheme.label}`}>{unit}</span>
    </div>
  );

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1">
        {isUrgent   && <Flame className="h-3 w-3 text-red-500 animate-bounce" />}
        {isWarning  && <Zap className="h-3 w-3 text-amber-500" />}
        {isSafe     && <div className={`w-2 h-2 rounded-full ${scheme.dot}`} />}
        <span className={`text-[10px] font-bold uppercase tracking-widest ${scheme.text}`}>
          {isUrgent ? 'Expiring Soon!' : isWarning ? 'Expiring' : 'Active'}
        </span>
      </div>
      <div className="flex items-start gap-1.5">
        {unitBox(days, 'days')}
        <span className={`text-lg font-black ${scheme.text} mt-1.5 leading-none`}>:</span>
        {unitBox(hours, 'hrs')}
        <span className={`text-lg font-black ${scheme.text} mt-1.5 leading-none`}>:</span>
        {unitBox(minutes, 'min')}
        <span className={`text-lg font-black ${scheme.text} mt-1.5 leading-none`}>:</span>
        {unitBox(seconds, 'sec')}
      </div>
    </div>
  );
}

// Service type configuration
const serviceTypes = [
  { id: 'rental', label: 'Rentals', icon: <HomeIcon className="h-5 w-5" />, color: 'from-blue-500 to-blue-600', bgColor: 'bg-blue-50', textColor: 'text-blue-700' },
  { id: 'lifestyle', label: 'Lifestyle', icon: <Settings className="h-5 w-5" />, color: 'from-purple-500 to-purple-600', bgColor: 'bg-purple-50', textColor: 'text-purple-700' },
  { id: 'tutoring', label: 'Tutoring', icon: <GraduationCap className="h-5 w-5" />, color: 'from-green-500 to-green-600', bgColor: 'bg-green-50', textColor: 'text-green-700' },
  { id: 'business', label: 'Businesses', icon: <Briefcase className="h-5 w-5" />, color: 'from-orange-500 to-orange-600', bgColor: 'bg-orange-50', textColor: 'text-orange-700' },
  { id: 'land', label: 'Lands', icon: <TreePine className="h-5 w-5" />, color: 'from-teal-500 to-teal-600', bgColor: 'bg-teal-50', textColor: 'text-teal-700' },
  { id: 'vehicle', label: 'Vehicles', icon: <Car className="h-5 w-5" />, color: 'from-red-500 to-red-600', bgColor: 'bg-red-50', textColor: 'text-red-700' },
];

export default function HostedByMe() {
  const { isLoggedIn, isReady, user } = useAuth();
  const router = useRouter();
  const [filter, setFilter]         = useState('all');
  const [showAddPopup, setShowAddPopup] = useState(false);
  const [hostedListings, setHostedListings] = useState<HostedListing[]>([]);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isReady) return;
    if (!isLoggedIn) {
      router.push('/login');
      return;
    }
    if (!user) return;

    const load = async () => {
      try {
        const res = await api.get<{ data: Array<{
          id: string;
          category: string;
          title: string;
          district: string | null;
          address: string | null;
          price: number | string | null;
          price_unit: string | null;
          images: string[];
          avg_rating?: string | number | null;
          review_count?: string | number | null;
          view_count?: number | null;
          expires_at?: string | null;
          status: string;
        }> }>('/api/listings?status=all&user_id=' + user.id);

        const mapped = res.data.map((item) => {
          const priceLabel = item.price
            ? `Rs ${Number(item.price).toLocaleString()}${item.price_unit ? `/${item.price_unit}` : ''}`
            : 'Price on request';

          return {
            id: item.id,
            type: item.category,
            title: item.title,
            image: item.images?.[0] ?? null,
            location: item.address ?? item.district ?? '',
            price: priceLabel,
            rating: Number(item.avg_rating ?? 0),
            reviews: Number(item.review_count ?? 0),
            views: Number(item.view_count ?? 0),
            expiresAt: item.expires_at ?? null,
            status: item.status ?? 'active',
          } as HostedListing;
        });

        setHostedListings(mapped);
      } catch {
        setHostedListings([]);
      }
    };

    void load();
  }, [isLoggedIn, router, user]);

  const filteredListings = filter === 'all' ? hostedListings : hostedListings.filter((l) => l.type === filter);

  const getTypeConfig = (type: string) => {
    return serviceTypes.find((t) => t.id === type) || serviceTypes[0];
  };

  const handleAddService = (typeId: string) => {
    setShowAddPopup(false);
    // Navigate to create form based on type
    router.push(`/create-listing/${typeId}`);
  };

  const handleEditListing = (listing: any) => {
    // Navigate to edit page with listing data
    router.push(`/edit-listing/${listing.type}/${listing.id}`);
  };

  const handleDeleteListing = async (id: string) => {
    if (!confirm('Are you sure you want to delete this listing? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await api.delete(`/api/listings/${id}`);
      setHostedListings(prev => prev.filter(l => l.id !== id));
      toast.success('Listing deleted successfully.');
    } catch (err: any) {
      toast.error(err?.message ?? 'Failed to delete listing. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="relative mb-10 overflow-hidden rounded-3xl p-8" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%)' }}>
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="text-white">
              <h1 className="text-4xl font-bold mb-2">Hosted by Me</h1>
              <p className="text-white/90 text-lg">Manage all your properties and services</p>
            </div>
            <button
              onClick={() => setShowAddPopup(true)}
              className="flex items-center gap-2 px-6 py-3 bg-white text-primary rounded-xl hover:bg-gray-50 transition-all shadow-lg hover:shadow-xl hover:scale-105 font-bold"
            >
              <Plus className="h-5 w-5" />
              Add New Listing
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Listings', value: hostedListings.length, color: 'text-primary', icon: <HomeIcon className="h-5 w-5" /> },
            { label: 'Active', value: hostedListings.filter((l) => l.status === 'active').length, color: 'text-green-600', icon: <Eye className="h-5 w-5" /> },
            { label: 'Expiring Soon', value: hostedListings.filter((l) => { if (!l.expiresAt) return false; const diff = new Date(l.expiresAt).getTime() - Date.now(); return diff > 0 && diff <= 3 * 24 * 60 * 60 * 1000; }).length, color: 'text-orange-600', icon: <Clock className="h-5 w-5" /> },
            { label: 'Archived', value: hostedListings.filter((l) => l.status === 'expired' || (!l.expiresAt ? false : new Date(l.expiresAt).getTime() <= Date.now())).length, color: 'text-gray-500', icon: <Archive className="h-5 w-5" /> },
          ].map((stat) => (
            <div key={stat.label} className="bg-white border border-border rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">{stat.label}</span>
                <div className={`p-2 ${stat.color} bg-opacity-10 rounded-lg`}>
                  {stat.icon}
                </div>
              </div>
              <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-3 mb-8">
          <button
            onClick={() => setFilter('all')}
            className={`px-5 py-2.5 rounded-xl transition-all font-semibold text-sm ${
              filter === 'all' ? 'bg-primary text-white shadow-md' : 'bg-white text-foreground border border-border hover:border-primary'
            }`}
          >
            All ({hostedListings.length})
          </button>
          {serviceTypes.map((type) => {
            const count = hostedListings.filter((l) => l.type === type.id).length;
            return (
              <button
                key={type.id}
                onClick={() => setFilter(type.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl transition-all font-semibold text-sm ${
                  filter === type.id 
                    ? `bg-gradient-to-r ${type.color} text-white shadow-md` 
                    : 'bg-white text-foreground border border-border hover:border-primary'
                }`}
              >
                {type.icon}
                {type.label} ({count})
              </button>
            );
          })}
        </div>

        {/* Listings Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredListings.map((listing) => {
            const typeConfig = getTypeConfig(listing.type);
            const isArchived = listing.status === 'expired' ||
              (listing.expiresAt ? new Date(listing.expiresAt).getTime() <= Date.now() : false);
            const expiredOn = listing.expiresAt ? new Date(listing.expiresAt) : null;

            return (
              <div
                key={listing.id}
                className={`border rounded-2xl overflow-hidden shadow-sm transition-all group ${
                  isArchived
                    ? 'bg-gray-50 border-gray-200 opacity-90'
                    : 'bg-white border-border hover:shadow-xl'
                }`}
              >
                {/* Image */}
                <div className="relative">
                  {listing.image ? (
                    <img
                      src={listing.image}
                      alt={listing.title}
                      className={`w-full h-48 object-cover transition-transform duration-300 ${isArchived ? 'grayscale-[40%]' : 'group-hover:scale-105'}`}
                    />
                  ) : (
                    <div className="w-full h-48 bg-muted flex items-center justify-center text-muted-foreground text-sm">No image</div>
                  )}

                  {/* Category badge */}
                  <div className={`absolute top-3 left-3 px-3 py-1.5 ${isArchived ? 'bg-gray-100 text-gray-500' : typeConfig.bgColor + ' ' + typeConfig.textColor} rounded-lg text-xs font-bold flex items-center gap-1 shadow-md backdrop-blur-sm`}>
                    {typeConfig.icon}
                    {typeConfig.label}
                  </div>

                  {/* Archived ribbon */}
                  {isArchived ? (
                    <div className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 bg-gray-700/90 text-white rounded-lg text-xs font-bold shadow-md backdrop-blur-sm">
                      <Archive className="h-3 w-3" />
                      Archived
                    </div>
                  ) : listing.expiresAt && (() => {
                    const diff = new Date(listing.expiresAt!).getTime() - Date.now();
                    if (diff > 0 && diff <= 3 * 24 * 60 * 60 * 1000) return (
                      <div className="absolute top-3 right-3 px-3 py-1.5 bg-orange-500 text-white rounded-lg text-xs font-bold shadow-md animate-pulse">
                        <Clock className="h-3 w-3 inline mr-1" />
                        Expiring Soon
                      </div>
                    );
                    return null;
                  })()}

                  {/* Archived overlay banner */}
                  {isArchived && (
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-gray-900/80 to-transparent px-4 pt-6 pb-3">
                      <div className="flex items-center gap-2">
                        <Archive className="h-4 w-4 text-gray-300 flex-shrink-0" />
                        <p className="text-white text-xs font-medium leading-tight">
                          Archived due to expiry
                          {expiredOn ? ` on ${expiredOn.toLocaleDateString('en-LK', { day: 'numeric', month: 'short', year: 'numeric' })}` : ''}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-5">
                  <h3 className={`font-bold text-lg mb-2 line-clamp-1 ${isArchived ? 'text-gray-500' : 'text-foreground'}`}>{listing.title}</h3>
                  <p className="text-sm text-muted-foreground flex items-center gap-1 mb-3">
                    <MapPin className="h-3.5 w-3.5" />
                    {listing.location}
                  </p>

                  {/* Stats */}
                  <div className="flex items-center gap-4 mb-4 text-sm">
                    <span className="flex items-center gap-1">
                      <span className={isArchived ? 'text-gray-400' : 'text-yellow-500'}>★</span>
                      <span className={`font-semibold ${isArchived ? 'text-gray-400' : ''}`}>{listing.rating}</span>
                      <span className="text-muted-foreground">({listing.reviews})</span>
                    </span>
                    <span className="text-muted-foreground">•</span>
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <Eye className="h-3.5 w-3.5" />
                      {listing.views} views
                    </span>
                  </div>

                  <div className="mb-4 pb-4 border-b border-border space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Price</p>
                        <p className={`font-bold text-lg ${isArchived ? 'text-gray-400' : 'text-primary'}`}>{listing.price}</p>
                      </div>
                    </div>

                    {isArchived ? (
                      <div className="flex items-start gap-2.5 p-3 bg-amber-50 border border-amber-200 rounded-xl">
                        <Archive className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-bold text-amber-700 mb-0.5">Listing Archived</p>
                          <p className="text-xs text-amber-600 leading-snug">
                            This listing is no longer visible to the public. Renew it to make it active again.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1 font-medium">
                          <Clock className="h-3 w-3" />
                          Listing Expiry Countdown
                        </p>
                        <ExpiryCountdown expiresAt={listing.expiresAt} />
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    {isArchived ? (
                      <button
                        onClick={() => handleEditListing(listing)}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl hover:from-amber-600 hover:to-orange-600 transition-colors text-sm font-semibold shadow-sm"
                      >
                        <RefreshCw className="h-4 w-4" />
                        Renew Listing
                      </button>
                    ) : (
                      <button
                        onClick={() => handleEditListing(listing)}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-white rounded-xl hover:bg-accent transition-colors text-sm font-semibold"
                      >
                        <RotateCcw className="h-4 w-4" />
                        Resume
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteListing(listing.id)}
                      disabled={deletingId === listing.id}
                      className="px-4 py-2.5 border-2 border-red-200 text-red-600 rounded-xl hover:bg-red-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {deletingId === listing.id
                        ? <Loader2 className="h-4 w-4 animate-spin" />
                        : <Trash2 className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {filteredListings.length === 0 && (
            <div className="col-span-full text-center py-20 bg-white border border-border rounded-2xl">
              <HomeIcon className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground text-lg">No listings found</p>
              <p className="text-sm text-muted-foreground/60 mt-2">Try changing the filter or add a new listing</p>
            </div>
          )}
        </div>
      </div>

      {/* Add New Listing Popup */}
      {showAddPopup && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto animate-scale-in">
            {/* Header */}
            <div className="sticky top-0 bg-gradient-to-r from-primary to-accent p-6 rounded-t-3xl">
              <div className="flex items-center justify-between">
                <div className="text-white">
                  <h2 className="text-2xl font-bold mb-1">Add New Listing</h2>
                  <p className="text-white/90 text-sm">Choose a category to get started</p>
                </div>
                <button
                  onClick={() => setShowAddPopup(false)}
                  className="p-2 bg-white/20 hover:bg-white/30 rounded-xl transition-colors"
                >
                  <X className="h-6 w-6 text-white" />
                </button>
              </div>
            </div>

            {/* Service Type Grid */}
            <div className="p-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {serviceTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => handleAddService(type.id)}
                  className="group relative overflow-hidden rounded-2xl p-6 text-left transition-all hover:scale-105 hover:shadow-xl border-2 border-border hover:border-transparent"
                  style={{ background: 'linear-gradient(135deg, #ffffff 0%, #f9fafb 100%)' }}
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${type.color} opacity-0 group-hover:opacity-10 transition-opacity`} />
                  <div className="relative">
                    <div className={`w-14 h-14 bg-gradient-to-br ${type.color} rounded-2xl flex items-center justify-center mb-4 text-white shadow-lg group-hover:scale-110 transition-transform`}>
                      {type.icon}
                    </div>
                    <h3 className="font-bold text-foreground text-lg mb-1">{type.label}</h3>
                    <p className="text-sm text-muted-foreground">
                      {type.id === 'rental' && 'Holiday stays & properties'}
                      {type.id === 'lifestyle' && 'Spas, salons & services'}
                      {type.id === 'tutoring' && 'O/L, A/L & language classes'}
                      {type.id === 'business' && 'Restaurants, cafes & stores'}
                      {type.id === 'land' && 'Real estate & properties'}
                      {type.id === 'vehicle' && 'Cars, SUVs & bikes'}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}