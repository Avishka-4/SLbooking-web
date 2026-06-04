'use client'

import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState, useCallback } from 'react';
import { api } from '../../lib/apiClient';
import { Plus, Trash2, Eye, Star, TrendingUp, ToggleRight, Loader2, AlertCircle } from 'lucide-react';

interface Listing {
  id: string;
  category: string;
  title: string;
  district: string | null;
  price: number | string | null;
  price_unit: string | null;
  status: string;
  view_count: number;
  avg_rating: number | null;
  review_count: number;
  images: { url: string }[];
}

const CATEGORY_TYPE_MAP: Record<string, string> = {
  rental: 'rental',
  lifestyle: 'lifestyle',
  tutoring: 'tutoring',
  business: 'business',
  land: 'land',
  vehicle: 'vehicle',
};

const StatusBadge = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    active: 'bg-green-50 text-green-700',
    paused: 'bg-yellow-50 text-yellow-700',
    draft: 'bg-gray-100 text-gray-600',
    expired: 'bg-red-50 text-red-600',
  };
  return (
    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs capitalize ${styles[status] || styles.draft}`}>
      {status}
    </span>
  );
};

export default function ManageAds() {
  const { isLoggedIn, isReady, user } = useAuth();
  const router = useRouter();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (isReady && !isLoggedIn) router.push('/login');
  }, [isReady, isLoggedIn, router]);

  const loadListings = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.get<{ data: Listing[] }>(`/api/listings?user_id=${user.id}&status=all&limit=100`);
      setListings(res.data ?? []);
    } catch {
      setError('Failed to load your listings.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (isReady && isLoggedIn && user) loadListings();
  }, [isReady, isLoggedIn, user, loadListings]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this listing?')) return;
    setDeleting(id);
    try {
      await api.delete(`/api/listings/${id}`);
      setListings((prev) => prev.filter((l) => l.id !== id));
    } catch {
      alert('Failed to delete listing. Please try again.');
    } finally {
      setDeleting(null);
    }
  };

  const filtered = activeFilter === 'all' ? listings : listings.filter((l) => l.status === activeFilter);

  const formatPrice = (listing: Listing) => {
    if (!listing.price) return 'N/A';
    const amt = typeof listing.price === 'number' ? `Rs ${listing.price.toLocaleString()}` : listing.price;
    return listing.price_unit ? `${amt} / ${listing.price_unit}` : amt;
  };

  if (!isReady) return null;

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
            { label: 'Total Listings', value: listings.length, icon: <TrendingUp className="h-5 w-5 text-primary" /> },
            { label: 'Active', value: listings.filter((l) => l.status === 'active').length, icon: <ToggleRight className="h-5 w-5 text-green-600" /> },
            { label: 'Total Views', value: listings.reduce((s, l) => s + (l.view_count ?? 0), 0).toLocaleString(), icon: <Eye className="h-5 w-5 text-blue-500" /> },
            { label: 'Reviews', value: listings.reduce((s, l) => s + (l.review_count ?? 0), 0), icon: <Star className="h-5 w-5 text-yellow-500" /> },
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
        <div className="flex gap-2 mb-6 flex-wrap">
          {['all', 'active', 'paused', 'draft', 'expired'].map((f) => (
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
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : error ? (
          <div className="flex items-center gap-3 py-10 text-destructive">
            <AlertCircle className="h-5 w-5" />
            <span>{error}</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground mb-4">
              {activeFilter === 'all' ? "You haven't posted any listings yet." : `No ${activeFilter} listings.`}
            </p>
            <Link href="/profile/create-ad" className="px-5 py-2.5 bg-primary text-white rounded-xl hover:bg-accent transition-colors">
              Post Your First Listing
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((listing) => (
              <div key={listing.id} className="bg-white border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <div className="flex gap-4 p-4">
                  {listing.images?.[0]?.url ? (
                    <img src={listing.images[0].url} alt={listing.title} className="w-24 h-20 object-cover rounded-xl flex-shrink-0" />
                  ) : (
                    <div className="w-24 h-20 bg-muted rounded-xl flex-shrink-0 flex items-center justify-center text-muted-foreground text-xs">No image</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-foreground">{listing.title}</h3>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full capitalize">{listing.category}</span>
                          <StatusBadge status={listing.status} />
                          <span className="text-sm text-muted-foreground">{formatPrice(listing)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-5 mt-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <Eye className="h-3.5 w-3.5" />
                        {(listing.view_count ?? 0).toLocaleString()} views
                      </span>
                      <span>{listing.review_count} reviews</span>
                      {listing.avg_rating ? (
                        <span className="flex items-center gap-1">
                          <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                          {Number(listing.avg_rating).toFixed(1)}
                        </span>
                      ) : null}
                      {listing.district && <span>{listing.district}</span>}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <Link
                      href={`/edit-listing/${CATEGORY_TYPE_MAP[listing.category] ?? listing.category}/${listing.id}`}
                      className="px-3 py-1.5 text-sm border border-border rounded-lg hover:bg-muted transition-colors"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(listing.id)}
                      disabled={deleting === listing.id}
                      className="p-1.5 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                      title="Delete listing"
                    >
                      {deleting === listing.id ? <Loader2 className="h-4 w-4 animate-spin text-red-400" /> : <Trash2 className="h-4 w-4 text-red-400" />}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
