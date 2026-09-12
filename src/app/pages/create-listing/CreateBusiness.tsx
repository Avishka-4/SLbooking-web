'use client'

import { GoogleMapsLinkField } from '../../components/GoogleMapsLinkField';
import { GOOGLE_MAPS_LINK_ERROR, normalizeGoogleMapsUrl } from '../../lib/googleMaps';
import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { MediaUploader } from '../../components/MediaUploader';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Briefcase, MapPin, DollarSign, ArrowLeft, Image, Loader2 } from 'lucide-react';
import { api } from '../../lib/apiClient';
import { uploadListingMedia } from '../../lib/listingMedia';
import { toast } from 'sonner';

const DISTRICTS = ['Colombo','Gampaha','Kalutara','Kandy','Matale','Nuwara Eliya','Galle','Matara','Hambantota','Jaffna','Kilinochchi','Mannar','Vavuniya','Mullaitivu','Batticaloa','Ampara','Trincomalee','Kurunegala','Puttalam','Anuradhapura','Polonnaruwa','Badulla','Monaragala','Ratnapura','Kegalle'];

export default function CreateBusiness() {
  const { isLoggedIn, isReady } = useAuth();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    googleMapsUrl: '',
    description: '',
    type: 'hotel',
    district: '',
    town: '',
    capacity: '',
    price: '',
    amenities: [] as string[],
    cuisine: '',
    images: [] as File[],
  });

  useEffect(() => {
    if (isReady && !isLoggedIn) router.push('/login');
  }, [isReady, isLoggedIn, router]);

  const AMENITIES = ['AC', 'Non-AC', 'Parking', 'Poolside', 'WiFi', 'Bar', 'Garden', 'Sea View'];

  const toggleAmenity = (a: string) => {
    setFormData(prev => ({ ...prev, amenities: prev.amenities.includes(a) ? prev.amenities.filter(x => x !== a) : [...prev.amenities, a] }));
  };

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
        category: 'business', title: formData.title, description: formData.description,
        price: formData.price ? parseFloat(formData.price) : null, price_unit: 'per event',
        district: formData.district, province: '', address: formData.town,
        business_type: formData.type, images: imageUrls,
      });
      sessionStorage.setItem('listing_id', listing.id);
      sessionStorage.removeItem('adId');
      sessionStorage.removeItem('adMediaUrl');
      sessionStorage.removeItem('adLink');
      sessionStorage.setItem('pricingPurpose', 'listing');
      sessionStorage.setItem('listingCategory', 'business');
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
        <button onClick={() => router.back()} className="flex items-center gap-2 text-primary hover:text-accent mb-6">
          <ArrowLeft className="h-5 w-5" /> Back
        </button>
        <div className="bg-gradient-to-r from-primary to-accent rounded-3xl p-8 mb-8 text-white">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
            <Briefcase className="h-8 w-8" /> Create Business Listing
          </h1>
          <p className="text-white/90">List your hotel, restaurant, or banquet hall</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-border p-8 space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Business Name *</label>
              <input type="text" required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Business Type *</label>
              <select required value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} className="w-full px-4 py-3 border border-border rounded-xl focus:ring-2 focus:ring-primary bg-white">
                <option value="hotel">Hotel</option>
                <option value="restaurant">Restaurant</option>
                <option value="banquet">Banquet Hall</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-2">District *</label>
                <select required value={formData.district} onChange={(e) => setFormData({ ...formData, district: e.target.value })} className="w-full px-4 py-3 border border-border rounded-xl bg-white">
                  <option value="">Select</option>
                  {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Town *</label>
                <input type="text" required value={formData.town} onChange={(e) => setFormData({ ...formData, town: e.target.value })} className="w-full px-4 py-3 border border-border rounded-xl" />
              </div>
            </div>
            <GoogleMapsLinkField value={formData.googleMapsUrl} onChange={googleMapsUrl => setFormData({ ...formData, googleMapsUrl })} />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Capacity *</label>
                <input type="number" required value={formData.capacity} onChange={(e) => setFormData({ ...formData, capacity: e.target.value })} className="w-full px-4 py-3 border border-border rounded-xl" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Price per Plate/Room *</label>
                <input type="number" required value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} className="w-full px-4 py-3 border border-border rounded-xl" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-3">Amenities</label>
              <div className="grid grid-cols-4 gap-2">
                {AMENITIES.map(a => (
                  <button key={a} type="button" onClick={() => toggleAmenity(a)} className={`px-3 py-2 rounded-lg text-sm ${formData.amenities.includes(a) ? 'bg-primary text-white' : 'bg-gray-100'}`}>{a}</button>
                ))}
              </div>
            </div>
            {formData.type === 'restaurant' && (
              <div>
                <label className="block text-sm font-semibold mb-2">Cuisine Type</label>
                <input type="text" value={formData.cuisine} onChange={(e) => setFormData({ ...formData, cuisine: e.target.value })} placeholder="e.g., Sri Lankan, Italian" className="w-full px-4 py-3 border border-border rounded-xl" />
              </div>
            )}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-semibold">Description *</label>
                <span className="text-xs text-muted-foreground">{formData.description.length} characters</span>
              </div>
              <textarea
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the business, assets included, revenue, staff, and reason for sale... (Line breaks will be preserved)"
                rows={6}
                className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary resize-y min-h-[140px] leading-relaxed"
              />
              <p className="text-xs text-muted-foreground mt-1.5 flex items-center gap-1.5">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Line breaks and paragraphs will be preserved on your listing.
              </p>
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
                maxVideos={3}
              />
            </div>
          </div>
          <div className="flex gap-4 pt-4">
            <button type="button" onClick={() => router.back()} className="flex-1 px-6 py-4 border-2 border-border rounded-xl font-semibold">Cancel</button>
            <button type="submit" className="flex-1 px-6 py-4 bg-primary text-white rounded-xl font-semibold shadow-lg">Create Listing</button>
          </div>
        </form>
      </div>
      <Footer />
    </div>
  );
}
