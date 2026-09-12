'use client'

import { GoogleMapsLinkField } from '../../components/GoogleMapsLinkField';
import { GOOGLE_MAPS_LINK_ERROR, normalizeGoogleMapsUrl } from '../../lib/googleMaps';
import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { MediaUploader } from '../../components/MediaUploader';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Car, MapPin, DollarSign, ArrowLeft, Image, Loader2 } from 'lucide-react';
import { api } from '../../lib/apiClient';
import { uploadListingMedia } from '../../lib/listingMedia';
import { toast } from 'sonner';

const DISTRICTS = ['Colombo','Gampaha','Kalutara','Kandy','Matale','Nuwara Eliya','Galle','Matara','Hambantota','Jaffna','Kilinochchi','Mannar','Vavuniya','Mullaitivu','Batticaloa','Ampara','Trincomalee','Kurunegala','Puttalam','Anuradhapura','Polonnaruwa','Badulla','Monaragala','Ratnapura','Kegalle'];

export default function CreateVehicle() {
  const { isLoggedIn, isReady } = useAuth();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    googleMapsUrl: '',
    description: '',
    type: 'car',
    district: '',
    location: '',
    price: '',
    year: '',
    transmission: 'automatic',
    fuelType: 'petrol',
    contactNumber: '',
    images: [] as File[],
  });

  useEffect(() => {
    if (isReady && !isLoggedIn) router.push('/login');
  }, [isReady, isLoggedIn, router]);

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
        category: 'vehicle', title: formData.title, description: formData.description,
        price: formData.price ? parseFloat(formData.price) : null, price_unit: 'per day',
        district: formData.district, province: '', address: formData.location,
        vehicle_type: formData.type, year: formData.year ? parseInt(formData.year) : null,
        transmission: formData.transmission, fuel_type: formData.fuelType, images: imageUrls,
      });
      sessionStorage.setItem('listing_id', listing.id);
      sessionStorage.removeItem('adId');
      sessionStorage.removeItem('adMediaUrl');
      sessionStorage.removeItem('adLink');
      sessionStorage.setItem('pricingPurpose', 'sponsored_ad');
      sessionStorage.removeItem('listingCategory');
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
            <Car className="h-8 w-8" /> Create Vehicle Listing
          </h1>
          <p className="text-white/90">List your vehicle for rent</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-border p-8 space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Vehicle Title *</label>
              <input type="text" required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="e.g., Luxury SUV 2024" className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Vehicle Type *</label>
              <div className="grid grid-cols-3 gap-3">
                {[{ id: 'car', label: '🚗 Car' }, { id: 'suv', label: '🚙 SUV' }, { id: 'motorbike', label: '🏍️ Motorbike' }].map(t => (
                  <button key={t.id} type="button" onClick={() => setFormData({ ...formData, type: t.id })} className={`px-4 py-3 rounded-xl font-semibold ${formData.type === t.id ? 'bg-primary text-white' : 'bg-gray-50'}`}>{t.label}</button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-2">District *</label>
                <select required value={formData.district} onChange={(e) => setFormData({ ...formData, district: e.target.value })} className="w-full px-4 py-3 border border-border rounded-xl bg-white">
                  <option value="">Select District</option>
                  {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Location *</label>
                <input type="text" required value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} placeholder="e.g., Colombo 7" className="w-full px-4 py-3 border border-border rounded-xl" />
              </div>
            </div>
            <GoogleMapsLinkField value={formData.googleMapsUrl} onChange={googleMapsUrl => setFormData({ ...formData, googleMapsUrl })} />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Rental Price per Day (LKR) *</label>
                <input type="number" required value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} placeholder="e.g., 18000" className="w-full px-4 py-3 border border-border rounded-xl" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Year</label>
                <input type="text" value={formData.year} onChange={(e) => setFormData({ ...formData, year: e.target.value })} placeholder="e.g., 2024" className="w-full px-4 py-3 border border-border rounded-xl" />
              </div>
            </div>
            {formData.type !== 'motorbike' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Transmission</label>
                  <select value={formData.transmission} onChange={(e) => setFormData({ ...formData, transmission: e.target.value })} className="w-full px-4 py-3 border border-border rounded-xl bg-white">
                    <option value="automatic">Automatic</option>
                    <option value="manual">Manual</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Fuel Type</label>
                  <select value={formData.fuelType} onChange={(e) => setFormData({ ...formData, fuelType: e.target.value })} className="w-full px-4 py-3 border border-border rounded-xl bg-white">
                    <option value="petrol">Petrol</option>
                    <option value="diesel">Diesel</option>
                    <option value="electric">Electric</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>
              </div>
            )}
            <div>
              <label className="block text-sm font-semibold mb-2">Contact Number *</label>
              <input type="tel" required value={formData.contactNumber} onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })} placeholder="+94 77 123 4567" className="w-full px-4 py-3 border border-border rounded-xl" />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-semibold mb-2">Description *</label>
                <span className="text-xs text-muted-foreground">{formData.description.length} characters</span>
              </div>
              <textarea
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the vehicle, condition, options, features, and terms... (Line breaks will be preserved)"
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
