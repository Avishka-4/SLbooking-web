'use client'

import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { MediaUploader } from '../../components/MediaUploader';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../lib/apiClient';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Home, MapPin, Users, Image, DollarSign, ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const DISTRICTS = [
  'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya',
  'Galle', 'Matara', 'Hambantota', 'Jaffna', 'Kilinochchi', 'Mannar',
  'Vavuniya', 'Mullaitivu', 'Batticaloa', 'Ampara', 'Trincomalee',
  'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla',
  'Monaragala', 'Ratnapura', 'Kegalle',
];

const AMENITIES = [
  'WiFi', 'AC', 'Kitchen', 'Parking', 'Pool', 'TV', 'Washing Machine',
  'Hot Water', 'Balcony', 'Garden', 'Security', 'Elevator',
];

async function uploadFiles(files: File[]): Promise<string[]> {
  const urls: string[] = [];
  for (const file of files) {
    const { uploadUrl, publicUrl } = await api.post<{ uploadUrl: string; publicUrl: string }>(
      '/api/upload/presign',
      { filename: file.name, contentType: file.type, context: 'listing' },
    );
    await fetch(uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });
    urls.push(publicUrl);
  }
  return urls;
}

export default function CreateRental() {
  const { isLoggedIn, isReady } = useAuth();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    propertyType: 'apartment',
    location: '',
    district: '',
    price: '',
    bedrooms: 1,
    bathrooms: 1,
    amenities: [] as string[],
    images: [] as File[],
  });

  useEffect(() => {
    if (isReady && !isLoggedIn) router.push('/login');
  }, [isReady, isLoggedIn, router]);

  const toggleAmenity = (amenity: string) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.district) { toast.error('Please select a district'); return; }
    if (!formData.images.length) { toast.error('Please upload at least one image before proceeding to payment.'); return; }
    setSubmitting(true);
    try {
      const imageUrls = formData.images.length ? await uploadFiles(formData.images) : [];
      const listing = await api.post<{ id: string }>('/api/listings', {
        category: 'rental',
        title: formData.title,
        description: formData.description,
        price: formData.price ? parseFloat(formData.price) : null,
        price_unit: 'per night',
        district: formData.district,
        province: '',
        address: formData.location,
        property_type: formData.propertyType,
        bedrooms: formData.bedrooms,
        bathrooms: formData.bathrooms,
        images: imageUrls,
      });
      sessionStorage.setItem('listing_id', listing.id);
      sessionStorage.setItem('adFileType', 'image');
      toast.success('Listing created! Proceed to choose your ad package.');
      router.push('/ad-pricing');
    } catch {
      toast.error('Failed to create listing. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-primary hover:text-accent transition-colors mb-6"
        >
          <ArrowLeft className="h-5 w-5" />
          Back
        </button>

        <div className="bg-gradient-to-r from-primary to-accent rounded-3xl p-8 mb-8 text-white">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
            <Home className="h-8 w-8" />
            Create Rental Listing
          </h1>
          <p className="text-white/90">List your property for short-term rentals</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-border p-8 space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-xl font-bold text-foreground mb-4">Basic Information</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Property Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Modern 2BR Apartment in Colombo"
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Property Type *</label>
                <select
                  required
                  value={formData.propertyType}
                  onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                >
                  <option value="apartment">Apartment</option>
                  <option value="house">House</option>
                  <option value="villa">Villa</option>
                  <option value="cottage">Cottage</option>
                  <option value="studio">Studio</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Description *</label>
                <textarea
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe your property..."
                  rows={5}
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                />
              </div>
            </div>
          </div>

          {/* Location */}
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
                  {DISTRICTS.map((d: string) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Location/Town *</label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g., Colombo 3, Mount Lavinia"
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          {/* Property Details */}
          <div>
            <h3 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Property Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Bedrooms *</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.bedrooms}
                  onChange={(e) => setFormData({ ...formData, bedrooms: parseInt(e.target.value) })}
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Bathrooms *</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.bathrooms}
                  onChange={(e) => setFormData({ ...formData, bathrooms: parseInt(e.target.value) })}
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div>
            <h3 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              Pricing
            </h3>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Price per Night (LKR) *</label>
              <input
                type="number"
                required
                min="0"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="e.g., 15000"
                className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          {/* Amenities */}
          <div>
            <h3 className="text-xl font-bold text-foreground mb-4">Amenities</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {AMENITIES.map((amenity: string) => (
                <button
                  key={amenity}
                  type="button"
                  onClick={() => toggleAmenity(amenity)}
                  className={`px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    formData.amenities.includes(amenity)
                      ? 'bg-primary text-white shadow-md'
                      : 'bg-gray-50 text-foreground hover:bg-primary/10 border border-gray-200'
                  }`}
                >
                  {amenity}
                </button>
              ))}
            </div>
          </div>

          {/* Images & Videos */}
          <div>
            <h3 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <Image className="h-5 w-5 text-primary" />
              Photos & Videos
            </h3>
            <MediaUploader
              onMediaChange={(mediaFiles) => {
                // Extract only valid files
                const validFiles = mediaFiles.filter(f => f.isValid).map(f => f.file);
                setFormData({ ...formData, images: validFiles });
              }}
              maxImages={10}
              maxVideos={3}
            />
          </div>

          {/* Submit Button */}
          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={() => router.back()}
              disabled={submitting}
              className="flex-1 px-6 py-4 border-2 border-border rounded-xl font-semibold hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 px-6 py-4 bg-primary text-white rounded-xl font-semibold hover:bg-accent transition-colors shadow-lg disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? 'Creating…' : 'Create Listing'}
            </button>
          </div>
        </form>
      </div>

      <Footer />
    </div>
  );
}