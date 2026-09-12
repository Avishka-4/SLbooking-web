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
import { Wrench, MapPin, DollarSign, ArrowLeft, Image, Loader2, Phone, Mail, Tag } from 'lucide-react';
import { toast } from 'sonner';

const DISTRICTS = [
  'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya',
  'Galle', 'Matara', 'Hambantota', 'Jaffna', 'Kilinochchi', 'Mannar',
  'Vavuniya', 'Mullaitivu', 'Batticaloa', 'Ampara', 'Trincomalee',
  'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla',
  'Monaragala', 'Ratnapura', 'Kegalle',
];

const SERVICE_TYPES = [
  { value: 'plumbing', label: 'Plumbing' },
  { value: 'electrical', label: 'Electrical' },
  { value: 'ac_repair', label: 'AC Repair' },
  { value: 'phone_electronics', label: 'Phone & Electronics' },
  { value: 'vehicle_repair', label: 'Vehicle Repair' },
  { value: 'furniture', label: 'Furniture Repair' },
  { value: 'welding', label: 'Welding & Fabrication' },
  { value: 'painting', label: 'Painting & Plastering' },
  { value: 'roofing', label: 'Roofing & Waterproofing' },
  { value: 'appliance', label: 'Appliance Repair' },
  { value: 'other', label: 'Other' },
];

const PRICE_UNITS = [
  'per job',
  'per hour',
  'starting from',
  'per visit',
  'per day',
  'negotiable',
];

export default function CreateRepair() {
  const { isLoggedIn, isReady } = useAuth();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    googleMapsUrl: '',
    tagline: '',
    serviceType: '',
    description: '',
    district: '',
    location: '',
    price: '',
    priceUnit: 'per job',
    contactPhone: '',
    contactEmail: '',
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
    if (!formData.serviceType) { toast.error('Please select a type of service'); return; }
    if (!formData.images.some(file => file.type.startsWith('image/'))) {
      toast.error('Please upload at least one image before proceeding to payment.');
      return;
    }
    setSubmitting(true);
    try {
      const imageUrls = formData.images.length ? await uploadListingMedia(formData.images) : [];
      const listing = await api.post<{ id: string }>('/api/listings', {
        google_maps_url: googleMapsUrl,
        category: 'repair',
        title: formData.title,
        tagline: formData.tagline,
        description: formData.description,
        price: formData.price ? parseFloat(formData.price) : null,
        price_unit: formData.priceUnit,
        district: formData.district,
        province: '',
        address: formData.location,
        service_type: formData.serviceType,
        contact_phone: formData.contactPhone,
        contact_email: formData.contactEmail,
        images: imageUrls,
      });
      sessionStorage.setItem('listing_id', listing.id);
      sessionStorage.removeItem('adId');
      sessionStorage.removeItem('adMediaUrl');
      sessionStorage.removeItem('adLink');
      sessionStorage.setItem('pricingPurpose', 'listing');
      sessionStorage.setItem('listingCategory', 'repair');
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
        {/* Back button */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-primary hover:text-accent transition-colors mb-6"
        >
          <ArrowLeft className="h-5 w-5" />
          Back
        </button>

        {/* Page Hero */}
        <div className="bg-gradient-to-r from-primary to-accent rounded-3xl p-8 mb-8 text-white">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
            <Wrench className="h-8 w-8" />
            Create Repair Service Listing
          </h1>
          <p className="text-white/90">List your repair or maintenance service across Sri Lanka</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-border p-8 space-y-8">

          {/* ── Section 1: Identity ── */}
          <div>
            <h3 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <Tag className="h-5 w-5 text-primary" />
              Service Identity
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Service Header / Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Professional AC Repair & Servicing"
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Tagline
                  <span className="ml-2 text-xs font-normal text-muted-foreground">A short catchy line to attract customers</span>
                </label>
                <input
                  type="text"
                  value={formData.tagline}
                  onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                  placeholder="e.g., Fast, certified & affordable — same day service"
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Type of Service *</label>
                <select
                  required
                  value={formData.serviceType}
                  onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })}
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                >
                  <option value="">Select service type</option>
                  {SERVICE_TYPES.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* ── Section 2: Description ── */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-foreground">Description</h3>
              <span className="text-xs text-muted-foreground">{formData.description.length} characters</span>
            </div>
            <textarea
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe your repair service — what you fix, your experience, certifications, turnaround time, warranty..."
              rows={6}
              className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary resize-y min-h-[140px] leading-relaxed"
            />
            <p className="text-xs text-muted-foreground mt-1.5 flex items-center gap-1.5">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Line breaks and paragraphs will be preserved on your listing.
            </p>
          </div>

          {/* ── Section 3: Location ── */}
          <div>
            <h3 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              Service Area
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
                <label className="block text-sm font-semibold text-foreground mb-2">Town / Area</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g., Colombo 6, Nugegoda"
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            <GoogleMapsLinkField value={formData.googleMapsUrl} onChange={googleMapsUrl => setFormData({ ...formData, googleMapsUrl })} />
          </div>

          {/* ── Section 4: Pricing ── */}
          <div>
            <h3 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              Pricing
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Price (LKR)</label>
                <input
                  type="number"
                  min="0"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="e.g., 3500"
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Price Unit</label>
                <select
                  value={formData.priceUnit}
                  onChange={(e) => setFormData({ ...formData, priceUnit: e.target.value })}
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                >
                  {PRICE_UNITS.map((u) => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* ── Section 5: Contact Information ── */}
          <div>
            <h3 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <Phone className="h-5 w-5 text-primary" />
              Contact Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Contact Phone *</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary pointer-events-none" />
                  <input
                    type="tel"
                    required
                    value={formData.contactPhone}
                    onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                    placeholder="+94 77 123 4567"
                    className="w-full pl-10 pr-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Contact Email
                  <span className="ml-2 text-xs font-normal text-muted-foreground">(optional)</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary pointer-events-none" />
                  <input
                    type="email"
                    value={formData.contactEmail}
                    onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ── Section 6: Photos & Videos ── */}
          <div>
            <h3 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <Image className="h-5 w-5 text-primary" />
              Photos &amp; Videos
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Upload photos of your work, tools, or workshop. At least one image is required.
            </p>
            <MediaUploader
              onMediaChange={(mediaFiles) => {
                const validFiles = mediaFiles.filter(f => f.isValid).map(f => f.file);
                setFormData({ ...formData, images: validFiles });
              }}
              maxImages={10}
              maxVideos={3}
            />
          </div>

          {/* Submit Buttons */}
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
