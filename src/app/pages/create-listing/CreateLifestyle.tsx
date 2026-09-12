'use client'

import { GoogleMapsLinkField } from '../../components/GoogleMapsLinkField';
import { GOOGLE_MAPS_LINK_ERROR, normalizeGoogleMapsUrl } from '../../lib/googleMaps';
import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { MediaUploader } from '../../components/MediaUploader';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Scissors, MapPin, DollarSign, Image, ArrowLeft, Clock, Loader2 } from 'lucide-react';
import { api } from '../../lib/apiClient';
import { uploadListingMedia } from '../../lib/listingMedia';
import { toast } from 'sonner';

const DISTRICTS = ['Colombo','Gampaha','Kalutara','Kandy','Matale','Nuwara Eliya','Galle','Matara','Hambantota','Jaffna','Kilinochchi','Mannar','Vavuniya','Mullaitivu','Batticaloa','Ampara','Trincomalee','Kurunegala','Puttalam','Anuradhapura','Polonnaruwa','Badulla','Monaragala','Ratnapura','Kegalle'];

export default function CreateLifestyle() {
  const { isLoggedIn, isReady } = useAuth();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    googleMapsUrl: '',
    description: '',
    category: 'coats',
    location: '',
    district: '',
    price: '',
    duration: '',
    contactNumber: '',
    socialMedia: '',
    images: [] as File[],
  });

  useEffect(() => {
    if (isReady && !isLoggedIn) router.push('/login');
  }, [isReady, isLoggedIn, router]);

  const categories = [
    { id: 'coats', label: 'Coat Rentals' },
    { id: 'sarees', label: 'Saree Rentals' },
    { id: 'wedding', label: 'Wedding Dresses' },
    { id: 'hair', label: 'Hair Styling & Salons' },
    { id: 'massage', label: 'Massage Centers' },
    { id: 'spa', label: 'Spas & Wellness' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const googleMapsUrl = normalizeGoogleMapsUrl(formData.googleMapsUrl);
    if (!googleMapsUrl) { toast.error(GOOGLE_MAPS_LINK_ERROR); return; }
    if (!formData.district) { toast.error('Please select a district'); return; }
    if (!formData.images.some(file => file.type.startsWith('image/'))) { toast.error('Please upload at least one image before proceeding to payment.'); return; }
    setSubmitting(true);
    try {
      const imageUrls = formData.images.length ? await uploadListingMedia(formData.images) : [];
      const listing = await api.post<{ id: string }>('/api/listings', {
        google_maps_url: googleMapsUrl,
        category: 'lifestyle', title: formData.title, description: formData.description,
        price: formData.price ? parseFloat(formData.price) : null, price_unit: 'per session',
        district: formData.district, province: '', address: formData.location,
        service_type: formData.category, images: imageUrls,
      });
      sessionStorage.setItem('listing_id', listing.id);
      sessionStorage.removeItem('adId');
      sessionStorage.removeItem('adMediaUrl');
      sessionStorage.removeItem('adLink');
      sessionStorage.setItem('pricingPurpose', 'listing');
      sessionStorage.setItem('listingCategory', 'lifestyle');
      sessionStorage.setItem('adType', 'image');
      sessionStorage.setItem('adFileType', 'image');
      toast.success('Listing created! Proceed to choose your ad package.');
      router.push('/ad-pricing');
    } catch { toast.error('Failed to create listing. Please try again.'); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-primary hover:text-accent transition-colors mb-6"
        >
          <ArrowLeft className="h-5 w-5" />
          Back
        </button>

        <div className="bg-gradient-to-r from-primary to-accent rounded-3xl p-8 mb-8 text-white">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
            <Scissors className="h-8 w-8" />
            Create Lifestyle Service
          </h1>
          <p className="text-white/90">List your lifestyle, beauty, or wellness service</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-border p-8 space-y-6">
          <div>
            <h3 className="text-xl font-bold text-foreground mb-4">Basic Information</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Service Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Premium Hair Salon"
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Service Category *</label>
                <select
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-semibold text-foreground">Description *</label>
                  <span className="text-xs text-muted-foreground">{formData.description.length} characters</span>
                </div>
                <textarea
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe your service in detail... (Line breaks, paragraphs, and specialty lists will be preserved)"
                  rows={6}
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary resize-y min-h-[140px] leading-relaxed"
                />
                <p className="text-xs text-muted-foreground mt-1.5 flex items-center gap-1.5">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Line breaks and paragraphs will be preserved on your listing.
                </p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              Location
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">District *</label>
                <select
                  required
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                >
                  <option value="">Select District</option>
                  {DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Location *</label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g., Colombo 7"
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            <GoogleMapsLinkField value={formData.googleMapsUrl} onChange={googleMapsUrl => setFormData({ ...formData, googleMapsUrl })} />
          </div>

          <div>
            <h3 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              Pricing & Duration
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Price (LKR) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="e.g., 3500"
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Duration</label>
                <input
                  type="text"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  placeholder="e.g., 2 hours, 1 day"
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-bold text-foreground mb-4">Contact Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Contact Number *</label>
                <input
                  type="tel"
                  required
                  value={formData.contactNumber}
                  onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                  placeholder="+94 77 123 4567"
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Social Media</label>
                <input
                  type="text"
                  value={formData.socialMedia}
                  onChange={(e) => setFormData({ ...formData, socialMedia: e.target.value })}
                  placeholder="Instagram/Facebook handle"
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <Image className="h-5 w-5 text-primary" />
              Photos & Videos
            </h3>
            <MediaUploader
              onMediaChange={(mediaFiles) => {
                const validFiles = mediaFiles.filter(f => f.isValid).map(f => f.file);
                setFormData({ ...formData, images: validFiles });
              }}
              maxImages={10}
              maxVideos={2}
            />
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="flex-1 px-6 py-4 border-2 border-border rounded-xl font-semibold hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-4 bg-primary text-white rounded-xl font-semibold hover:bg-accent transition-colors shadow-lg"
            >
              Create Listing
            </button>
          </div>
        </form>
      </div>

      <Footer />
    </div>
  );
}
