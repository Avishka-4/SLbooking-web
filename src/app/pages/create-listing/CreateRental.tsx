'use client'

import { GoogleMapsLinkField } from '../../components/GoogleMapsLinkField';
import { GOOGLE_MAPS_LINK_ERROR, normalizeGoogleMapsUrl } from '../../lib/googleMaps';
import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { MediaUploader } from '../../components/MediaUploader';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../lib/apiClient';
import { uploadListingMedia } from '../../lib/listingMedia';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Home, MapPin, Users, Image, DollarSign, ArrowLeft, Loader2, Calendar, X, Plus } from 'lucide-react';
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

export default function CreateRental() {
  const { isLoggedIn, isReady } = useAuth();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [newBlockedFrom, setNewBlockedFrom] = useState('');
  const [newBlockedTo, setNewBlockedTo] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    googleMapsUrl: '',
    description: '',
    propertyType: 'apartment',
    location: '',
    district: '',
    price: '',
    bedrooms: 1,
    bathrooms: 1,
    maxGuests: 2,
    minNights: 1,
    amenities: [] as string[],
    images: [] as File[],
    blockedDates: [] as { from: string; to: string }[],
  });

  const addBlockedPeriod = () => {
    if (!newBlockedFrom || !newBlockedTo || newBlockedTo < newBlockedFrom) return;
    setFormData((prev) => ({
      ...prev,
      blockedDates: [...prev.blockedDates, { from: newBlockedFrom, to: newBlockedTo }],
    }));
    setNewBlockedFrom('');
    setNewBlockedTo('');
  };

  const removeBlockedPeriod = (idx: number) => {
    setFormData((prev) => ({
      ...prev,
      blockedDates: prev.blockedDates.filter((_, i) => i !== idx),
    }));
  };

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
    const googleMapsUrl = normalizeGoogleMapsUrl(formData.googleMapsUrl);
    if (!googleMapsUrl) { toast.error(GOOGLE_MAPS_LINK_ERROR); return; }
    if (!formData.district) { toast.error('Please select a district'); return; }
    if (!formData.images.some(file => file.type.startsWith('image/'))) { toast.error('Please upload at least one image before proceeding to payment.'); return; }
    setSubmitting(true);
    try {
      const imageUrls = formData.images.length ? await uploadListingMedia(formData.images) : [];
      const listing = await api.post<{ id: string }>('/api/listings', {
        google_maps_url: googleMapsUrl,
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
        max_guests: formData.maxGuests,
        min_nights: formData.minNights,
        blocked_dates: formData.blockedDates,
        images: imageUrls,
      });
      sessionStorage.setItem('listing_id', listing.id);
      sessionStorage.removeItem('adId');
      sessionStorage.removeItem('adMediaUrl');
      sessionStorage.removeItem('adLink');
      sessionStorage.setItem('pricingPurpose', 'listing');
      sessionStorage.setItem('listingCategory', 'rental');
      sessionStorage.setItem('adType', 'image');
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
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-semibold text-foreground">Description *</label>
                  <span className="text-xs text-muted-foreground">{formData.description.length} characters</span>
                </div>
                <textarea
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe your property in detail... (Line breaks, paragraphs, and amenities lists will be preserved)"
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
            <GoogleMapsLinkField value={formData.googleMapsUrl} onChange={googleMapsUrl => setFormData({ ...formData, googleMapsUrl })} />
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

            {/* Max Guests */}
            <div className="mt-4">
              <label className="block text-sm font-semibold text-foreground mb-2">Total Capacity (Max Guests) *</label>
              <p className="text-xs text-muted-foreground mb-3">Set the maximum number of guests your property can accommodate</p>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, maxGuests: Math.max(1, formData.maxGuests - 1) })}
                  className="w-11 h-11 rounded-xl border-2 border-border hover:border-primary hover:bg-primary hover:text-white transition-all font-bold text-xl flex items-center justify-center"
                >
                  −
                </button>
                <div className="text-center">
                  <span className="text-3xl font-bold text-foreground">{formData.maxGuests}</span>
                  <p className="text-xs text-muted-foreground mt-0.5">guests</p>
                </div>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, maxGuests: formData.maxGuests + 1 })}
                  className="w-11 h-11 rounded-xl border-2 border-border hover:border-primary hover:bg-primary hover:text-white transition-all font-bold text-xl flex items-center justify-center"
                >
                  +
                </button>
                <div className="ml-4 px-4 py-2 bg-primary/10 rounded-xl">
                  <p className="text-sm font-semibold text-primary">Fits up to {formData.maxGuests} people</p>
                </div>
              </div>
            </div>
          </div>

          {/* Availability */}
          <div>
            <h3 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Availability
            </h3>
            <div className="space-y-5">
              {/* Minimum nights */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Minimum Stay (nights)</label>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, minNights: Math.max(1, formData.minNights - 1) })}
                    className="w-10 h-10 rounded-xl border-2 border-border hover:border-primary hover:bg-primary hover:text-white transition-all font-bold text-lg flex items-center justify-center"
                  >
                    −
                  </button>
                  <span className="text-2xl font-bold w-10 text-center">{formData.minNights}</span>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, minNights: formData.minNights + 1 })}
                    className="w-10 h-10 rounded-xl border-2 border-border hover:border-primary hover:bg-primary hover:text-white transition-all font-bold text-lg flex items-center justify-center"
                  >
                    +
                  </button>
                  <span className="text-sm text-muted-foreground">night{formData.minNights !== 1 ? 's' : ''} minimum</span>
                </div>
              </div>

              {/* Blocked / Unavailable Dates */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1">Blocked / Unavailable Dates</label>
                <p className="text-xs text-muted-foreground mb-3">Mark date ranges when your property is NOT available for booking</p>

                {/* Existing blocked periods */}
                {formData.blockedDates.length > 0 && (
                  <div className="space-y-2 mb-4">
                    {formData.blockedDates.map((period, idx) => (
                      <div key={idx} className="flex items-center gap-3 p-3 bg-red-50 border border-red-200 rounded-xl">
                        <Calendar className="h-4 w-4 text-red-500 flex-shrink-0" />
                        <span className="text-sm font-medium text-red-700 flex-1">
                          {period.from} &rarr; {period.to}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeBlockedPeriod(idx)}
                          className="p-1 text-red-400 hover:text-red-700 transition-colors rounded-lg hover:bg-red-100"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add new blocked period */}
                <div className="p-4 border-2 border-dashed border-border rounded-xl">
                  <p className="text-sm font-semibold text-foreground mb-3">Add unavailable period</p>
                  <div className="flex flex-col sm:flex-row gap-3 items-end">
                    <div className="flex-1">
                      <label className="block text-xs text-muted-foreground mb-1.5">From date</label>
                      <input
                        type="date"
                        value={newBlockedFrom}
                        onChange={(e) => setNewBlockedFrom(e.target.value)}
                        className="w-full px-3 py-2.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                        style={{ colorScheme: 'light' }}
                      />
                    </div>
                    <div className="flex-1">
                      <label className="block text-xs text-muted-foreground mb-1.5">To date</label>
                      <input
                        type="date"
                        value={newBlockedTo}
                        min={newBlockedFrom}
                        onChange={(e) => setNewBlockedTo(e.target.value)}
                        className="w-full px-3 py-2.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                        style={{ colorScheme: 'light' }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={addBlockedPeriod}
                      disabled={!newBlockedFrom || !newBlockedTo || newBlockedTo < newBlockedFrom}
                      className="flex items-center gap-2 px-5 py-2.5 bg-red-500 text-white rounded-xl text-sm font-semibold hover:bg-red-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
                    >
                      <Plus className="h-4 w-4" />
                      Block Dates
                    </button>
                  </div>
                </div>

                {formData.blockedDates.length === 0 && (
                  <p className="text-xs text-muted-foreground mt-2 text-center">No blocked dates — your property is available all year</p>
                )}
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
