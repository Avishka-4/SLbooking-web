'use client'

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState, useRef, useCallback } from 'react';
import { GoogleMapsLinkField } from '../components/GoogleMapsLinkField';
import { GOOGLE_MAPS_LINK_ERROR, normalizeGoogleMapsUrl } from '../lib/googleMaps';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import {
  ArrowLeft, ArrowRight, Check, ImageIcon, MapPin, DollarSign,
  Loader2, X, Upload, CreditCard, ClipboardList, RotateCcw, Trash2,
  FileCheck, ZoomIn, Play, Save,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../lib/apiClient';
import { getListingMediaKind, isListingVideo, uploadListingMedia } from '../lib/listingMedia';

/* ─── Constants ──────────────────────────────────────────────────────────── */
const DISTRICTS = [
  'Colombo','Gampaha','Kalutara','Kandy','Matale','Nuwara Eliya',
  'Galle','Matara','Hambantota','Jaffna','Kilinochchi','Mannar',
  'Vavuniya','Mullaitivu','Batticaloa','Ampara','Trincomalee',
  'Kurunegala','Puttalam','Anuradhapura','Polonnaruwa','Badulla',
  'Moneragala','Ratnapura','Kegalle',
];

const STEPS = [
  { id: 1, label: 'Details',  icon: ClipboardList },
  { id: 2, label: 'Photos',   icon: ImageIcon },
  { id: 3, label: 'Submit',   icon: CreditCard },
];

const CAT_TITLE: Record<string, string> = {
  rental:    'Rental Property',
  lifestyle: 'Lifestyle Service',
  tutoring:  'Tutoring',
  business:  'Business',
  land:      'Land Property',
  vehicle:   'Vehicle',
};

/* ─── Step indicator ─────────────────────────────────────────────────────── */
function StepBar({ current }: { current: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0, marginBottom: 36 }}>
      {STEPS.map((s, idx) => {
        const done    = current > s.id;
        const active  = current === s.id;
        const Icon    = s.icon;
        return (
          <div key={s.id} style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <div style={{
                width: 44, height: 44, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: done ? '#10b981' : active ? 'linear-gradient(135deg,#10b981,#059669)' : '#f3f4f6',
                color: done || active ? '#fff' : '#9ca3af',
                boxShadow: active ? '0 4px 14px rgba(16,185,129,0.4)' : 'none',
                transition: 'all 0.3s',
                fontWeight: 700, fontSize: 16,
              }}>
                {done ? <Check style={{ width: 20, height: 20 }} /> : <Icon style={{ width: 20, height: 20 }} />}
              </div>
              <span style={{ fontSize: 12, fontWeight: active ? 700 : 500, color: active ? '#059669' : done ? '#374151' : '#9ca3af', whiteSpace: 'nowrap' }}>
                {s.label}
              </span>
            </div>
            {idx < STEPS.length - 1 && (
              <div style={{ width: 80, height: 2, background: current > s.id ? '#10b981' : '#e5e7eb', margin: '0 8px', marginBottom: 18, transition: 'background 0.3s', flexShrink: 0 }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ─── Main component ─────────────────────────────────────────────────────── */
export default function EditListing() {
  const params = useParams<{ type: string; id: string }>();
  const type   = typeof params.type === 'string' ? params.type : '';
  const id     = typeof params.id   === 'string' ? params.id   : '';
  const router = useRouter();

  const [step, setStep]           = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving]   = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [dragOver, setDragOver]   = useState(false);
  const [lightbox, setLightbox]   = useState<string | null>(null);
  const [originalStatus, setOriginalStatus] = useState<string>('active');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<any>({
    title: '', description: '', location: '', googleMapsUrl: '', district: '', price: '',
    bedrooms: '', bathrooms: '',
    subjects: '', gradeLevel: '',
    vehicleType: '', year: '', mileage: '',
    size: '', landType: '',
    serviceType: '',
    businessType: '', revenue: '',
    images: [] as string[],
  });

  /* ── Load listing ── */
  useEffect(() => {
    if (!id) { setIsLoading(false); return; }
    api.get<any>(`/api/listings/${id}`)
      .then(data => {
        const cat = data?.category_data ?? {};
        setOriginalStatus(data?.status ?? 'active');
        setForm({
          title:        data?.title ?? '',
          description:  data?.description ?? '',
          location:     data?.address ?? data?.district ?? '',
          googleMapsUrl: data?.google_maps_url ?? '',
          district:     data?.district ?? '',
          price:        data?.price ?? '',
          bedrooms:     cat.bedrooms ?? '',
          bathrooms:    cat.bathrooms ?? '',
          subjects:     cat.subject  ?? cat.subjects ?? '',
          gradeLevel:   cat.level    ?? cat.gradeLevel ?? '',
          vehicleType:  cat.vehicle_type ?? '',
          year:         cat.year ?? '',
          mileage:      cat.mileage_km ?? cat.mileage ?? '',
          size:         cat.area_perches ?? cat.size ?? '',
          landType:     cat.land_type ?? '',
          serviceType:  cat.service_type ?? '',
          businessType: cat.business_type ?? '',
          revenue:      cat.annual_revenue ?? cat.revenue ?? '',
          images:       [...(data?.images ?? []), ...(data?.videos ?? [])],
        });
      })
      .catch(() => {
        toast.error('Could not load listing — please try again.');
        router.back();
      })
      .finally(() => setIsLoading(false));
  }, [id, router]);

  const set = (field: string, value: any) => setForm((p: any) => ({ ...p, [field]: value }));
  const handle = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    set(e.target.name, e.target.value);

  /* ── Step 1 validation ── */
  const step1Valid = form.title.trim() && form.description.trim() && form.district && normalizeGoogleMapsUrl(form.googleMapsUrl);

  /* ── Image upload ── */
  const uploadImage = useCallback(async (file: File) => {
    const mediaKind = getListingMediaKind(file);
    const isVideo = mediaKind === 'video';
    if (!mediaKind) {
      toast.error('Only JPG, PNG, WebP, MP4, MOV and WebM files are allowed.'); return;
    }
    const maxBytes = isVideo ? 15 * 1024 * 1024 : 8 * 1024 * 1024;
    if (file.size > maxBytes) {
      toast.error(`${isVideo ? 'Video' : 'Image'} too large — max ${isVideo ? '15' : '8'} MB.`);
      return;
    }
    if (form.images.length >= 8) { toast.error('Maximum 8 media files allowed.'); return; }

    setUploadingImg(true);
    try {
      const [publicUrl] = await uploadListingMedia([file]);
      if (!publicUrl) throw new Error('Upload did not return a media URL.');
      setForm(previous => ({ ...previous, images: [...previous.images, publicUrl] }));
      toast.success(`${isVideo ? 'Video' : 'Image'} uploaded.`);
    } catch (err: any) {
      toast.error(err?.message ?? 'Media upload failed.');
    } finally {
      setUploadingImg(false);
    }
  }, [form.images]);

  const removeImage = (index: number) => {
    set('images', form.images.filter((_: string, mediaIndex: number) => mediaIndex !== index));
  };

  const handleFiles = useCallback((files: FileList | File[]) => {
    const slots = 8 - form.images.length;
    if (slots <= 0) { toast.error('Maximum 8 media files reached.'); return; }
    Array.from(files).slice(0, slots).forEach(f => uploadImage(f));
  }, [form.images.length, uploadImage]);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  /* ── Final submit ── */
  const handleSave = async (toPayment: boolean) => {
    if (!normalizeGoogleMapsUrl(form.googleMapsUrl)) { toast.error(GOOGLE_MAPS_LINK_ERROR); return; }
    if (!step1Valid) { toast.error('Please fill in all required details (Title, Description, District).'); return; }
    setIsSaving(true);
    try {
      const finalStatus = toPayment
        ? 'draft'
        : (originalStatus === 'active' || originalStatus === 'pending' || originalStatus === 'approved' ? originalStatus : 'draft');

      const patch: any = {
        title:       form.title.trim(),
        description: form.description.trim(),
        address:     form.location.trim(),
        google_maps_url: normalizeGoogleMapsUrl(form.googleMapsUrl),
        district:    form.district,
        price:       Number(String(form.price).replace(/,/g, '')) || undefined,
        images:      form.images,
        status:      finalStatus,
      };

      /* Category-specific fields */
      if (type === 'rental')    { patch.bedrooms = form.bedrooms; patch.bathrooms = form.bathrooms; }
      if (type === 'tutoring')  { patch.subject  = form.subjects; patch.level = form.gradeLevel; }
      if (type === 'vehicle')   { patch.vehicle_type = form.vehicleType; patch.year = form.year; patch.mileage_km = form.mileage; }
      if (type === 'land')      { patch.area_perches = form.size; patch.land_type = form.landType; }
      if (type === 'repair')    { patch.service_type = form.serviceType; }
      if (type === 'lifestyle') { patch.service_type = form.serviceType; }
      if (type === 'business')  { patch.business_type = form.businessType; patch.annual_revenue = form.revenue; }

      await api.patch(`/api/listings/${id}`, patch);
      toast.success('Listing saved successfully!');

      if (toPayment) {
        const hasCategoryPricing = ['rental', 'repair', 'lifestyle', 'business', 'land'].includes(type);
        sessionStorage.setItem('pricingPurpose', hasCategoryPricing ? 'listing' : 'sponsored_ad');
        if (hasCategoryPricing) sessionStorage.setItem('listingCategory', type);
        else sessionStorage.removeItem('listingCategory');
        sessionStorage.setItem('adType',       'image');
        sessionStorage.setItem('adFileType',   'image');
        sessionStorage.setItem('adName',       form.title.trim());
        sessionStorage.setItem('listing_id',   id);
        sessionStorage.removeItem('adId');
        sessionStorage.removeItem('adMediaUrl');
        sessionStorage.removeItem('adLink');
        router.push('/ad-pricing');
      } else {
        router.push('/profile/hosted-by-me');
      }
    } catch (err: any) {
      toast.error(err?.message ?? 'Failed to save listing. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  /* ── Loading state ── */
  if (isLoading) return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex items-center justify-center py-32 gap-3 text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
        Loading listing…
      </div>
      <Footer />
    </div>
  );

  /* ── Render ── */
  return (
    <>
      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 p-4" onClick={() => setLightbox(null)}>
          <button className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white" onClick={() => setLightbox(null)}>
            <X className="h-5 w-5" />
          </button>
          <img src={lightbox} alt="" className="max-w-[90vw] max-h-[90vh] object-contain rounded-xl shadow-2xl" onClick={e => e.stopPropagation()} />
        </div>
      )}

      <div className="min-h-screen bg-gray-50">
        <Header />

        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

          {/* Back button */}
          <button onClick={() => router.back()} className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-8 group text-sm">
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to listings
          </button>

          {/* Page title */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-1">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                <RotateCcw className="h-5 w-5 text-primary" />
              </div>
              <h1 className="text-2xl font-bold text-foreground">Resume Listing</h1>
            </div>
            <p className="text-sm text-muted-foreground ml-12">
              {CAT_TITLE[type] ?? 'Listing'} · <span className="font-mono text-xs opacity-60">{id}</span>
            </p>
          </div>

          {/* Step indicator */}
          <StepBar current={step} />

          {/* ══ STEP 1: Details ══════════════════════════════════════════════ */}
          {step === 1 && (
            <div className="bg-white rounded-2xl border border-border shadow-sm p-8 space-y-6">
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                <ClipboardList className="h-5 w-5 text-primary" /> Listing Details
              </h2>

              {/* Title */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Title <span className="text-red-500">*</span></label>
                <input name="title" value={form.title} onChange={handle} placeholder="e.g. Cozy Beach House in Unawatuna"
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all" required />
              </div>

              {/* Description */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-semibold text-foreground">
                    Description <span className="text-red-500">*</span>
                  </label>
                  <span className="text-xs text-muted-foreground">{form.description.length} characters</span>
                </div>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handle}
                  rows={6}
                  placeholder="Describe your listing in detail… (Line breaks and paragraphs will be preserved)"
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all resize-y min-h-[140px] leading-relaxed"
                  required
                />
                <p className="text-xs text-muted-foreground mt-1.5 flex items-center gap-1.5">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Line breaks, paragraphs, and list layouts will be displayed exactly as written.
                </p>
              </div>

              {/* Location + District */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2 flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-primary" /> Location
                  </label>
                  <input name="location" value={form.location} onChange={handle} placeholder="e.g. Galle Road, Colombo 3"
                    className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">District <span className="text-red-500">*</span></label>
                  <select name="district" value={form.district} onChange={handle}
                    className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 bg-white transition-all" required>
                    <option value="">Select district</option>
                    {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>

              <GoogleMapsLinkField value={form.googleMapsUrl} onChange={value => set('googleMapsUrl', value)} />

              {/* Price */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2 flex items-center gap-1.5">
                  <DollarSign className="h-3.5 w-3.5 text-primary" /> Price (Rs)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold text-sm">Rs</span>
                  <input name="price" value={form.price} onChange={handle} placeholder="15,000"
                    className="w-full pl-12 pr-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all" />
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">
                  {type === 'rental' && 'Per night'} {type === 'vehicle' && 'Per day'}
                  {type === 'tutoring' && 'Per month'} {type === 'repair' && 'Per job'} {type === 'lifestyle' && 'Per session'}
                  {(type === 'business' || type === 'land') && 'Total price'}
                </p>
              </div>

              {/* Category-specific fields */}
              {type === 'rental' && (
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">Bedrooms</label>
                    <input type="number" name="bedrooms" value={form.bedrooms} onChange={handle} placeholder="3"
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">Bathrooms</label>
                    <input type="number" name="bathrooms" value={form.bathrooms} onChange={handle} placeholder="2"
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all" />
                  </div>
                </div>
              )}

              {type === 'tutoring' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">Subjects</label>
                    <input name="subjects" value={form.subjects} onChange={handle} placeholder="e.g. Biology, Chemistry"
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">Grade Level</label>
                    <select name="gradeLevel" value={form.gradeLevel} onChange={handle}
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 bg-white transition-all">
                      <option value="">Select level</option>
                      <option value="ol">O/L</option>
                      <option value="al">A/L</option>
                      <option value="university">University</option>
                    </select>
                  </div>
                </div>
              )}

              {type === 'vehicle' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">Vehicle Type</label>
                    <select name="vehicleType" value={form.vehicleType} onChange={handle}
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 bg-white transition-all">
                      <option value="">Select type</option>
                      <option value="car">Car</option><option value="suv">SUV</option>
                      <option value="van">Van</option><option value="bike">Bike</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">Year</label>
                    <input type="number" name="year" value={form.year} onChange={handle} placeholder="2022"
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">Mileage (km)</label>
                    <input name="mileage" value={form.mileage} onChange={handle} placeholder="45,000"
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all" />
                  </div>
                </div>
              )}

              {type === 'land' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">Size (perches)</label>
                    <input name="size" value={form.size} onChange={handle} placeholder="15"
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">Land Type</label>
                    <select name="landType" value={form.landType} onChange={handle}
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 bg-white transition-all">
                      <option value="">Select type</option>
                      <option value="agricultural">Agricultural</option>
                      <option value="residential">Residential</option>
                      <option value="commercial">Commercial</option>
                    </select>
                  </div>
                </div>
              )}

              {(type === 'repair' || type === 'lifestyle') && (
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">
                    {type === 'repair' ? 'Type of Service' : 'Service Type'}
                  </label>
                  <input name="serviceType" value={form.serviceType} onChange={handle} placeholder={type === 'repair' ? 'e.g. Plumbing, Electrical, AC Repair' : 'e.g. Spa, Salon, Gym'}
                    className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all" />
                </div>
              )}

              {type === 'business' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">Business Type</label>
                    <input name="businessType" value={form.businessType} onChange={handle} placeholder="e.g. Restaurant, Retail"
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">Annual Revenue (Rs)</label>
                    <input name="revenue" value={form.revenue} onChange={handle} placeholder="e.g. 5,000,000"
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all" />
                  </div>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  disabled={!step1Valid || isSaving}
                  onClick={() => handleSave(false)}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-md hover:shadow-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Save Changes
                </button>

                <button
                  type="button"
                  disabled={!step1Valid}
                  onClick={() => setStep(2)}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3 bg-gradient-to-r from-primary to-accent text-white rounded-xl font-bold hover:shadow-lg hover:scale-105 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  Next: Media <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* ══ STEP 2: Photos ════════════════════════════════════════════════ */}
          {step === 2 && (
            <div className="bg-white rounded-2xl border border-border shadow-sm p-8 space-y-6">
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-primary" /> Photos &amp; Videos
                <span className="text-sm font-normal text-muted-foreground ml-1">({form.images.length}/8)</span>
              </h2>

              {/* Image grid */}
              {form.images.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {form.images.map((url: string, i: number) => (
                    <div key={`${url}-${i}`} className="relative group aspect-square rounded-xl overflow-hidden border border-border shadow-sm">
                      {isListingVideo(url) ? (
                        <video src={url} className="w-full h-full object-cover bg-black" controls />
                      ) : (
                        <img src={url} alt="" className="w-full h-full object-cover" />
                      )}
                      {/* Overlay controls */}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                        {!isListingVideo(url) && (
                          <button onClick={() => setLightbox(url)} className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center hover:bg-white shadow">
                            <ZoomIn className="h-4 w-4 text-gray-700" />
                          </button>
                        )}
                        <button onClick={() => removeImage(i)} className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center hover:bg-red-600 shadow">
                          <Trash2 className="h-4 w-4 text-white" />
                        </button>
                      </div>
                      {i === 0 && !isListingVideo(url) && (
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 py-1.5 text-white text-xs font-semibold text-center">
                          Cover photo
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Add more slot */}
                  {form.images.length < 8 && (
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingImg}
                      className="aspect-square rounded-xl border-2 border-dashed border-gray-200 hover:border-primary flex flex-col items-center justify-center gap-2 text-gray-400 hover:text-primary transition-all disabled:opacity-50"
                    >
                      {uploadingImg ? <Loader2 className="h-6 w-6 animate-spin" /> : <span className="text-2xl leading-none">+</span>}
                      <span className="text-xs">{uploadingImg ? 'Uploading…' : 'Add media'}</span>
                    </button>
                  )}
                </div>
              )}

              {/* Drop zone (shown when no images) */}
              {form.images.length === 0 && (
                <div
                  onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={onDrop}
                  onClick={() => !uploadingImg && fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${dragOver ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-primary/50 bg-gray-50'}`}
                >
                  {uploadingImg ? (
                    <Loader2 className="h-10 w-10 mx-auto mb-3 text-primary animate-spin" />
                  ) : (
                    <div className="w-16 h-16 bg-primary/10 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                      <Upload className="h-8 w-8 text-primary" />
                    </div>
                  )}
                  <p className="font-semibold text-gray-700 mb-1">
                    {uploadingImg ? 'Uploading media…' : dragOver ? 'Drop to upload' : 'Drag photos or videos here, or click to browse'}
                  </p>
                  <p className="text-sm text-gray-400">JPG, PNG, WebP (8 MB) · MP4, MOV, WebM (15 MB) · Up to 8 files</p>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm"
                multiple
                className="sr-only"
                onChange={e => { if (e.target.files) { handleFiles(e.target.files); e.target.value = ''; } }}
              />

              <p className="text-xs text-muted-foreground">
                ✦ The first photo will be your listing's cover image. Drag to reorder after uploading.
              </p>

              {/* Navigation */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-gray-100">
                <button type="button" onClick={() => setStep(1)}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 border-2 border-border rounded-xl font-semibold text-sm hover:bg-gray-50 transition-all">
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <button
                    type="button"
                    disabled={!step1Valid || isSaving}
                    onClick={() => handleSave(false)}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm shadow-md hover:shadow-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    Save Changes
                  </button>
                  <button type="button" onClick={() => setStep(3)}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-7 py-3 bg-gradient-to-r from-primary to-accent text-white rounded-xl font-bold hover:shadow-lg hover:scale-105 transition-all">
                    Next: Review <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ══ STEP 3: Submit ════════════════════════════════════════════════ */}
          {step === 3 && (
            <div className="space-y-6">

              {/* Summary card */}
              <div className="bg-white rounded-2xl border border-border shadow-sm p-8">
                <h2 className="text-lg font-bold text-foreground flex items-center gap-2 mb-6">
                  <FileCheck className="h-5 w-5 text-primary" /> Review & Submit
                </h2>

                <div className="space-y-4">
                  {/* Details summary */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    {[
                      { label: 'Title',    value: form.title },
                      { label: 'District', value: form.district },
                      { label: 'Location', value: form.location || '—' },
                      { label: 'Price',    value: form.price ? `Rs ${Number(String(form.price).replace(/,/g,'')).toLocaleString()}` : '—' },
                    ].map(({ label, value }) => (
                      <div key={label} className="p-3 bg-gray-50 rounded-xl">
                        <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
                        <p className="font-semibold text-foreground truncate">{value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Image thumbnails */}
                  {form.images.length > 0 && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-2">{form.images.length} photo{form.images.length !== 1 ? 's' : ''} attached</p>
                      <div className="flex gap-2 overflow-x-auto pb-1">
                        {form.images.slice(0, 6).map((url: string, i: number) => (
                          isListingVideo(url) ? (
                            <div key={i} className="h-16 w-16 rounded-lg flex-shrink-0 border border-border bg-black flex items-center justify-center">
                              <Play className="h-5 w-5 text-white" />
                            </div>
                          ) : (
                            <img key={i} src={url} alt="" className="h-16 w-16 object-cover rounded-lg flex-shrink-0 border border-border" />
                          )
                        ))}
                        {form.images.length > 6 && (
                          <div className="h-16 w-16 rounded-lg bg-gray-100 flex items-center justify-center text-sm text-muted-foreground flex-shrink-0 border border-border">
                            +{form.images.length - 6}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Action cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Save changes / draft */}
                <div className="bg-white rounded-2xl border-2 border-border p-6 flex flex-col gap-3">
                  <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
                    <ClipboardList className="h-5 w-5 text-gray-500" />
                  </div>
                  <div>
                    <p className="font-bold text-foreground mb-1">
                      {originalStatus === 'active' ? 'Save Changes' : 'Save as Draft'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {originalStatus === 'active'
                        ? 'Save your changes and keep your listing active on the site.'
                        : 'Save your changes without submitting for review. Listing stays as draft.'}
                    </p>
                  </div>
                  <button
                    onClick={() => handleSave(false)}
                    disabled={isSaving}
                    className="mt-auto flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all disabled:opacity-50"
                  >
                    {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    {originalStatus === 'active' ? 'Save Changes' : 'Save Draft'}
                  </button>
                </div>

                {/* Submit for review */}
                <div className="bg-white rounded-2xl border-2 border-primary/30 p-6 flex flex-col gap-3 relative overflow-hidden">
                  <div className="absolute top-0 right-0 bg-primary/10 text-primary text-xs font-bold px-3 py-1 rounded-bl-xl">
                    Recommended
                  </div>
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                    <CreditCard className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-bold text-foreground mb-1">Submit for Admin Review</p>
                    <p className="text-sm text-muted-foreground">Choose a listing duration, pay the category rate, and submit your receipt for review.</p>
                    <p className="text-xs text-primary font-semibold mt-1.5">The selected duration begins after approval.</p>
                  </div>
                  <button
                    onClick={() => handleSave(true)}
                    disabled={isSaving}
                    className="mt-auto flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary to-accent text-white rounded-xl text-sm font-bold hover:shadow-lg hover:scale-105 transition-all disabled:opacity-50 disabled:hover:scale-100"
                  >
                    {isSaving
                      ? <Loader2 className="h-4 w-4 animate-spin" />
                      : <CreditCard className="h-4 w-4" />}
                    Pay & Submit for Review
                  </button>
                </div>
              </div>

              {/* Back button */}
              <button type="button" onClick={() => setStep(2)}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                <ArrowLeft className="h-4 w-4" /> Back to Photos
              </button>
            </div>
          )}
        </div>

        <Footer />
      </div>
    </>
  );
}
