'use client';

import { useEffect, useMemo, useState, useRef } from 'react';
import { Film, ImagePlus, Loader2, Phone, Search, UserCheck, X } from 'lucide-react';
import { GoogleMapsLinkField } from '../../components/GoogleMapsLinkField';
import { GOOGLE_MAPS_LINK_ERROR, normalizeGoogleMapsUrl } from '../../lib/googleMaps';
import { api } from '@/app/lib/apiClient';
import { uploadListingMedia } from '@/app/lib/listingMedia';
import { toast } from 'sonner';

type Category = 'repair' | 'lifestyle' | 'business' | 'land';

type Props = {
  open: boolean;
  onClose: () => void;
  onCreated: () => void | Promise<void>;
};

type UserResult = { id: string; name: string; email: string; role?: 'user' | 'admin'; avatar_url?: string | null };

const DISTRICTS = [
  'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya',
  'Galle', 'Matara', 'Hambantota', 'Jaffna', 'Kilinochchi', 'Mannar',
  'Vavuniya', 'Mullaitivu', 'Batticaloa', 'Ampara', 'Trincomalee',
  'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla',
  'Monaragala', 'Ratnapura', 'Kegalle',
];

const CATEGORY_OPTIONS: Array<{ value: Category; label: string }> = [
  { value: 'repair',    label: 'Repair' },
  { value: 'lifestyle', label: 'Lifestyle' },
  { value: 'business',  label: 'Business' },
  { value: 'land',      label: 'Land' },
];

const DURATION_OPTIONS: Record<Category, Array<{ days: number; label: string }>> = {
  repair: [
    { days: 30, label: '1 month' }, { days: 60, label: '2 months' },
    { days: 180, label: '6 months' }, { days: 365, label: '12 months' },
  ],
  lifestyle: [
    { days: 30, label: '1 month' }, { days: 60, label: '2 months' },
    { days: 180, label: '6 months' }, { days: 365, label: '12 months' },
  ],
  business: [{ days: 180, label: '6 months' }, { days: 365, label: '12 months' }],
  land: [
    { days: 30, label: '1 month' }, { days: 60, label: '2 months' },
    { days: 90, label: '3 months' }, { days: 180, label: '6 months' },
  ],
};

const initialForm = {
  category: 'repair' as Category,
  title: '', description: '', tagline: '', contactPhone: '', contactEmail: '', price: '', priceUnit: 'per job',
  district: '', province: '', address: '', googleMapsUrl: '', durationDays: 30,
  repairServiceType: 'plumbing',
  serviceType: 'salon', availability: '',
  businessType: 'hotel', industry: '', employees: '', annualRevenue: '', establishedYear: '',
  landType: 'residential', areaPerches: '', roadAccess: false, deedType: '',
  ownerUserId: '', ownerUserName: '',
};

const inputClass = 'w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100';
const labelClass = 'mb-1.5 block text-xs font-bold uppercase tracking-wide text-gray-500';
const numberOrNull = (value: string) => value.trim() === '' ? null : Number(value);

export default function AdminCreateListingModal({ open, onClose, onCreated }: Props) {
  const [form, setForm]           = useState(initialForm);
  const [images, setImages]       = useState<File[]>([]);
  const [videos, setVideos]       = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // Owner transfer search
  const [ownerSearch, setOwnerSearch]       = useState('');
  const [ownerResults, setOwnerResults]     = useState<UserResult[]>([]);
  const [ownerSearching, setOwnerSearching] = useState(false);
  const ownerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const durationOptions = useMemo(() => DURATION_OPTIONS[form.category], [form.category]);
  const expiresOn = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() + form.durationDays);
    return date.toLocaleString('en-LK', { dateStyle: 'medium', timeStyle: 'short' });
  }, [form.durationDays]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [open, onClose, submitting]);

  useEffect(() => () => {
    if (ownerTimer.current) clearTimeout(ownerTimer.current);
  }, []);

  if (!open) return null;

  const update = (values: Partial<typeof form>) => setForm(previous => ({ ...previous, ...values }));

  const changeCategory = (category: Category) => {
    const durationDays = DURATION_OPTIONS[category][0].days;
    const priceUnit = category === 'repair'    ? 'per job'
      : category === 'lifestyle' ? 'per session'
      : category === 'business'  ? 'per event'
      : 'total';
    update({ category, durationDays, priceUnit });
  };

  // ── Owner search ──
  const handleOwnerSearch = (q: string) => {
    setOwnerSearch(q);
    if (ownerTimer.current) clearTimeout(ownerTimer.current);
    if (q.trim().length < 2) { setOwnerResults([]); return; }
    ownerTimer.current = setTimeout(async () => {
      setOwnerSearching(true);
      try {
        const res = await api.get<{ data: UserResult[] }>(`/api/admin/users?q=${encodeURIComponent(q.trim())}&limit=6`);
        setOwnerResults((res.data ?? []).filter(user => user.role !== 'admin'));
      } catch { setOwnerResults([]); }
      finally { setOwnerSearching(false); }
    }, 300);
  };

  const selectOwner = (u: UserResult) => {
    update({ ownerUserId: u.id, ownerUserName: u.name });
    setOwnerSearch('');
    setOwnerResults([]);
  };

  const clearOwner = () => update({ ownerUserId: '', ownerUserName: '' });

  // ── Upload all media ──
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const googleMapsUrl = normalizeGoogleMapsUrl(form.googleMapsUrl);
    if (!googleMapsUrl) { toast.error(GOOGLE_MAPS_LINK_ERROR); return; }
    if (!form.contactPhone.trim()) { toast.error('A customer phone number is required.'); return; }
    if (form.contactPhone.trim().length > 20) { toast.error('Phone number must be 20 characters or fewer.'); return; }
    if (!images.length && !videos.length) { toast.error('Please add at least one image or video.'); return; }

    setSubmitting(true);
    try {
      await api.get<{ ready: boolean }>('/api/admin/listings?check=create');
      // All listing media shares listing_images. The helper orders photos
      // before videos so cards retain an image thumbnail when one is present.
      const mediaUrls = await uploadListingMedia([...images, ...videos]);

      await api.post('/api/admin/listings', {
        category: form.category,
        title: form.title.trim(),
        description: form.description.trim(),
        tagline: form.tagline.trim() || null,
        contact_phone: form.contactPhone.trim(),
        contact_email: form.contactEmail.trim() || null,
        price: numberOrNull(form.price),
        price_unit: form.priceUnit.trim() || null,
        district: form.district,
        province: form.province.trim(),
        address: form.address.trim() || null,
        google_maps_url: googleMapsUrl,
        duration_days: form.durationDays,
        images: mediaUrls,
        // Owner transfer (optional)
        user_id: form.ownerUserId || null,
        // Repair-specific
        repair_service_type: form.category === 'repair' ? form.repairServiceType : null,
        // Lifestyle-specific
        service_type: form.category === 'lifestyle' ? form.serviceType : null,
        availability: form.availability.trim() || null,
        // Business-specific
        business_type: form.businessType,
        industry: form.industry.trim() || null,
        employees: numberOrNull(form.employees),
        annual_revenue: numberOrNull(form.annualRevenue),
        established_year: numberOrNull(form.establishedYear),
        // Land-specific
        land_type: form.landType,
        area_perches: numberOrNull(form.areaPerches),
        road_access: form.roadAccess,
        deed_type: form.deedType.trim() || null,
      });

      const ownerMsg = form.ownerUserName ? ` Listing transferred to ${form.ownerUserName}'s account.` : '';
      toast.success(`Listing created and approved. No payment was required.${ownerMsg}`);
      setForm(initialForm);
      setImages([]);
      setVideos([]);
      setOwnerSearch('');
      setOwnerResults([]);
      await onCreated();
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to create listing.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[180] flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-sm" onMouseDown={event => { if (event.target === event.currentTarget && !submitting) onClose(); }}>
      <div className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-start justify-between bg-gradient-to-r from-emerald-600 to-emerald-500 px-6 py-5 text-white">
          <div>
            <h2 className="text-xl font-extrabold">Create and approve a listing</h2>
            <p className="mt-1 text-sm text-emerald-50">Approved immediately · can be assigned to a registered user</p>
          </div>
          <button type="button" onClick={onClose} disabled={submitting} className="rounded-xl bg-white/15 p-2 hover:bg-white/25 disabled:opacity-50" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6">
          {/* Category tabs */}
          <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {CATEGORY_OPTIONS.map(option => (
              <button key={option.value} type="button" onClick={() => changeCategory(option.value)} className={`rounded-xl border px-3 py-3 text-sm font-bold transition ${form.category === option.value ? 'border-emerald-500 bg-emerald-500 text-white shadow-md' : 'border-gray-200 bg-white text-gray-600 hover:border-emerald-300'}`}>
                {option.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Title */}
            <div className="md:col-span-2">
              <label className={labelClass}>Listing title *</label>
              <input required value={form.title} onChange={event => update({ title: event.target.value })} className={inputClass} placeholder="Enter the public listing title" />
            </div>
            {/* Description */}
            <div className="md:col-span-2">
              <div className="flex items-center justify-between mb-2">
                <label className={labelClass}>Description *</label>
                <span className="text-xs text-muted-foreground">{form.description.length} characters</span>
              </div>
              <textarea
                required
                rows={5}
                value={form.description}
                onChange={event => update({ description: event.target.value })}
                className={`${inputClass} resize-y min-h-[120px] leading-relaxed`}
                placeholder="Describe the listing in full (Line breaks and paragraphs will be preserved)"
              />
              <p className="text-xs text-muted-foreground mt-1.5 flex items-center gap-1.5">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Line breaks and paragraphs will be preserved on the public listing.
              </p>
            </div>

            {/* Phone */}
            <div>
              <label className={labelClass}>Customer phone number *</label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-4 w-4 text-emerald-500" />
                <input required type="tel" maxLength={20} value={form.contactPhone} onChange={event => update({ contactPhone: event.target.value })} className={`${inputClass} pl-9`} placeholder="+94 77 123 4567" />
              </div>
              <p className="mt-1 text-xs text-gray-400">No customer email or account is created.</p>
            </div>

            {/* District */}
            <div>
              <label className={labelClass}>District *</label>
              <select required value={form.district} onChange={event => update({ district: event.target.value })} className={inputClass}>
                <option value="">Select district</option>
                {DISTRICTS.map(district => <option key={district} value={district}>{district}</option>)}
              </select>
            </div>

            {/* Address */}
            <div>
              <label className={labelClass}>Town / address</label>
              <input value={form.address} onChange={event => update({ address: event.target.value })} className={inputClass} placeholder="Town or full address" />
            </div>

            <GoogleMapsLinkField value={form.googleMapsUrl} onChange={googleMapsUrl => update({ googleMapsUrl })} />

            {/* Province */}
            <div>
              <label className={labelClass}>Province</label>
              <input value={form.province} onChange={event => update({ province: event.target.value })} className={inputClass} placeholder="Province (optional)" />
            </div>

            {/* Price */}
            <div>
              <label className={labelClass}>Price (LKR)</label>
              <input type="number" min="0" step="0.01" value={form.price} onChange={event => update({ price: event.target.value })} className={inputClass} placeholder="0" />
            </div>

            {/* Price unit */}
            <div>
              <label className={labelClass}>Price unit</label>
              <input value={form.priceUnit} onChange={event => update({ priceUnit: event.target.value })} className={inputClass} placeholder="per night / total" />
            </div>

            {/* Duration */}
            <div>
              <label className={labelClass}>Listing duration *</label>
              <select value={form.durationDays} onChange={event => update({ durationDays: Number(event.target.value) })} className={inputClass}>
                {durationOptions.map(option => <option key={option.days} value={option.days}>{option.label} ({option.days} days)</option>)}
              </select>
            </div>

            {/* Expiry info */}
            <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3">
              <p className="text-xs font-bold uppercase tracking-wide text-emerald-600">Approval and expiry</p>
              <p className="mt-1 text-sm font-semibold text-emerald-900">Approved immediately</p>
              <p className="text-xs text-emerald-700">Expires {expiresOn}</p>
            </div>

            {/* ── Category-specific fields ── */}
            {form.category === 'repair' && (
              <>
                <div><label className={labelClass}>Type of service</label><select value={form.repairServiceType} onChange={event => update({ repairServiceType: event.target.value })} className={inputClass}><option value="plumbing">Plumbing</option><option value="electrical">Electrical</option><option value="ac_repair">AC Repair</option><option value="phone_electronics">Phone &amp; Electronics</option><option value="vehicle_repair">Vehicle Repair</option><option value="furniture">Furniture Repair</option><option value="welding">Welding &amp; Fabrication</option><option value="painting">Painting &amp; Plastering</option><option value="roofing">Roofing &amp; Waterproofing</option><option value="appliance">Appliance Repair</option><option value="other">Other</option></select></div>
                <div><label className={labelClass}>Tagline</label><input value={form.tagline} onChange={event => update({ tagline: event.target.value })} className={inputClass} placeholder="e.g., Fast, certified &amp; same-day service" /></div>
                <div><label className={labelClass}>Contact email</label><input type="email" value={form.contactEmail} onChange={event => update({ contactEmail: event.target.value })} className={inputClass} placeholder="repair@example.com" /></div>
              </>
            )}

            {form.category === 'lifestyle' && (
              <>
                <div><label className={labelClass}>Service type</label><select value={form.serviceType} onChange={event => update({ serviceType: event.target.value })} className={inputClass}><option value="coats">Coat rentals</option><option value="sarees">Saree rentals</option><option value="wedding">Wedding dresses</option><option value="hair">Hair styling &amp; salons</option><option value="massage">Massage centers</option><option value="spa">Spa &amp; wellness</option></select></div>
                <div><label className={labelClass}>Availability</label><input value={form.availability} onChange={event => update({ availability: event.target.value })} className={inputClass} placeholder="e.g. Mon–Sat, 9am–6pm" /></div>
              </>
            )}

            {form.category === 'business' && (
              <>
                <div><label className={labelClass}>Business type</label><select value={form.businessType} onChange={event => update({ businessType: event.target.value })} className={inputClass}><option value="hotel">Hotel</option><option value="restaurant">Restaurant</option><option value="banquet">Banquet hall</option><option value="other">Other</option></select></div>
                <div><label className={labelClass}>Industry</label><input value={form.industry} onChange={event => update({ industry: event.target.value })} className={inputClass} /></div>
                <div><label className={labelClass}>Employees</label><input type="number" min="0" value={form.employees} onChange={event => update({ employees: event.target.value })} className={inputClass} /></div>
                <div><label className={labelClass}>Established year</label><input type="number" min="1800" max="2100" value={form.establishedYear} onChange={event => update({ establishedYear: event.target.value })} className={inputClass} /></div>
                <div><label className={labelClass}>Annual revenue (LKR)</label><input type="number" min="0" value={form.annualRevenue} onChange={event => update({ annualRevenue: event.target.value })} className={inputClass} /></div>
              </>
            )}

            {form.category === 'land' && (
              <>
                <div><label className={labelClass}>Land type</label><select value={form.landType} onChange={event => update({ landType: event.target.value })} className={inputClass}><option value="residential">Residential</option><option value="commercial">Commercial</option><option value="agricultural">Agricultural</option><option value="other">Other</option></select></div>
                <div><label className={labelClass}>Area (perches)</label><input type="number" min="0" step="0.01" value={form.areaPerches} onChange={event => update({ areaPerches: event.target.value })} className={inputClass} /></div>
                <div><label className={labelClass}>Deed type</label><input value={form.deedType} onChange={event => update({ deedType: event.target.value })} className={inputClass} placeholder="Clear deed / permit" /></div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700"><input type="checkbox" checked={form.roadAccess} onChange={event => update({ roadAccess: event.target.checked })} /> Road access available</label>
              </>
            )}

            {/* ── Transfer Ownership ── */}
            <div className="md:col-span-2">
              <label className={labelClass}>Transfer to user account <span className="normal-case font-normal text-gray-400">(optional — will appear in their &ldquo;Hosted by Me&rdquo;)</span></label>
              {form.ownerUserId ? (
                <div className="flex items-center gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2.5">
                  <UserCheck className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                  <span className="text-sm font-semibold text-emerald-800 flex-1">{form.ownerUserName}</span>
                  <button type="button" onClick={clearOwner} className="text-xs text-gray-400 hover:text-red-500 transition-colors">Remove</button>
                </div>
              ) : (
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400 pointer-events-none" />
                  <input
                    type="text"
                    value={ownerSearch}
                    onChange={e => handleOwnerSearch(e.target.value)}
                    className={`${inputClass} pl-9`}
                    placeholder="Search by name or email…"
                  />
                  {ownerSearching && <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin text-gray-400" />}
                  {ownerResults.length > 0 && (
                    <div className="absolute top-full left-0 right-0 z-20 mt-1 rounded-xl border border-gray-200 bg-white shadow-xl overflow-hidden">
                      {ownerResults.map(u => (
                        <button key={u.id} type="button" onClick={() => selectOwner(u)}
                          className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-emerald-50 transition-colors border-b border-gray-50 last:border-0">
                          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-xs font-bold flex-shrink-0">
                            {u.name[0]?.toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate">{u.name}</p>
                            <p className="text-xs text-gray-400 truncate">{u.email}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* ── Media Upload ── */}
            <div className="md:col-span-2 space-y-3">
              <label className={labelClass}>Photos &amp; Videos <span className="normal-case font-normal text-gray-400">(at least one required)</span></label>

              {/* Images */}
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-emerald-200 bg-emerald-50/50 px-5 py-5 text-sm font-bold text-emerald-700 transition hover:border-emerald-400 hover:bg-emerald-50">
                <ImagePlus className="h-5 w-5" /> Select photos (up to 10)
                <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden"
                  onChange={event => setImages(Array.from(event.target.files ?? []).slice(0, 10))} />
              </label>
              {images.length > 0 && (
                <p className="text-xs text-gray-500">{images.length} image{images.length !== 1 ? 's' : ''}: {images.map(f => f.name).join(', ')}</p>
              )}

              {/* Videos */}
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/50 px-5 py-5 text-sm font-bold text-blue-700 transition hover:border-blue-400 hover:bg-blue-50">
                <Film className="h-5 w-5" /> Select videos — MP4 / MOV / WebM (up to 3, max 15 MB each)
                <input type="file" accept="video/mp4,video/quicktime,video/webm" multiple className="hidden"
                  onChange={event => setVideos(Array.from(event.target.files ?? []).slice(0, 3))} />
              </label>
              {videos.length > 0 && (
                <p className="text-xs text-gray-500">{videos.length} video{videos.length !== 1 ? 's' : ''}: {videos.map(f => f.name).join(', ')}</p>
              )}
            </div>
          </div>

          <div className="mt-7 flex justify-end gap-3 border-t border-gray-100 pt-5">
            <button type="button" onClick={onClose} disabled={submitting} className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={submitting} className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-200 hover:from-emerald-700 hover:to-emerald-600 disabled:cursor-not-allowed disabled:opacity-60">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? 'Creating…' : 'Create & approve listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
