'use client';

import { useEffect, useMemo, useState } from 'react';
import { ImagePlus, Loader2, Phone, X } from 'lucide-react';
import { api } from '@/app/lib/apiClient';
import { toast } from 'sonner';

type Category = 'rental' | 'lifestyle' | 'business' | 'land';

type Props = {
  open: boolean;
  onClose: () => void;
  onCreated: () => void | Promise<void>;
};

const DISTRICTS = [
  'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya',
  'Galle', 'Matara', 'Hambantota', 'Jaffna', 'Kilinochchi', 'Mannar',
  'Vavuniya', 'Mullaitivu', 'Batticaloa', 'Ampara', 'Trincomalee',
  'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla',
  'Monaragala', 'Ratnapura', 'Kegalle',
];

const CATEGORY_OPTIONS: Array<{ value: Category; label: string }> = [
  { value: 'rental', label: 'Rental' },
  { value: 'lifestyle', label: 'Lifestyle' },
  { value: 'business', label: 'Business' },
  { value: 'land', label: 'Land' },
];

const DURATION_OPTIONS: Record<Category, Array<{ days: number; label: string }>> = {
  rental: [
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
  category: 'rental' as Category,
  title: '', description: '', contactPhone: '', price: '', priceUnit: 'per night',
  district: '', province: '', address: '', durationDays: 30,
  propertyType: 'apartment', bedrooms: '1', bathrooms: '1', areaSqft: '', furnished: false, parking: false,
  serviceType: 'salon', availability: '',
  businessType: 'hotel', industry: '', employees: '', annualRevenue: '', establishedYear: '',
  landType: 'residential', areaPerches: '', roadAccess: false, deedType: '',
};

const inputClass = 'w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100';
const labelClass = 'mb-1.5 block text-xs font-bold uppercase tracking-wide text-gray-500';

const numberOrNull = (value: string) => value.trim() === '' ? null : Number(value);

export default function AdminCreateListingModal({ open, onClose, onCreated }: Props) {
  const [form, setForm] = useState(initialForm);
  const [images, setImages] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);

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

  if (!open) return null;

  const update = (values: Partial<typeof form>) => setForm(previous => ({ ...previous, ...values }));

  const changeCategory = (category: Category) => {
    const durationDays = DURATION_OPTIONS[category][0].days;
    const priceUnit = category === 'rental' ? 'per night'
      : category === 'lifestyle' ? 'per session'
      : category === 'business' ? 'per event'
      : 'total';
    update({ category, durationDays, priceUnit });
  };

  const uploadImages = async () => {
    const urls: string[] = [];
    for (const file of images) {
      const data = new FormData();
      data.append('file', file);

      const response = await fetch('/api/upload/listing-image', {
        method: 'POST',
        body: data,
        credentials: 'include',
      });
      const result = await response.json().catch(() => null) as {
        public_url?: string;
        error?: { message?: string };
      } | null;
      if (!response.ok || !result?.public_url) {
        throw new Error(result?.error?.message ?? `Could not upload ${file.name}`);
      }
      urls.push(result.public_url);
    }
    return urls;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.contactPhone.trim()) { toast.error('A customer phone number is required.'); return; }
    if (form.contactPhone.trim().length > 20) { toast.error('Phone number must be 20 characters or fewer.'); return; }
    if (!images.length) { toast.error('Please add at least one listing image.'); return; }

    setSubmitting(true);
    try {
      // Check the admin-specific database columns before uploading files so a
      // missing migration cannot leave orphaned images in storage.
      await api.get<{ ready: boolean }>('/api/admin/listings?check=create');
      const imageUrls = await uploadImages();
      await api.post('/api/admin/listings', {
        category: form.category,
        title: form.title.trim(),
        description: form.description.trim(),
        contact_phone: form.contactPhone.trim(),
        price: numberOrNull(form.price),
        price_unit: form.priceUnit.trim() || null,
        district: form.district,
        province: form.province.trim(),
        address: form.address.trim() || null,
        duration_days: form.durationDays,
        images: imageUrls,
        property_type: form.propertyType,
        bedrooms: numberOrNull(form.bedrooms),
        bathrooms: numberOrNull(form.bathrooms),
        area_sqft: numberOrNull(form.areaSqft),
        furnished: form.furnished,
        parking: form.parking,
        service_type: form.serviceType,
        availability: form.availability.trim() || null,
        business_type: form.businessType,
        industry: form.industry.trim() || null,
        employees: numberOrNull(form.employees),
        annual_revenue: numberOrNull(form.annualRevenue),
        established_year: numberOrNull(form.establishedYear),
        land_type: form.landType,
        area_perches: numberOrNull(form.areaPerches),
        road_access: form.roadAccess,
        deed_type: form.deedType.trim() || null,
      });
      toast.success('Listing created and approved. No payment was required.');
      setForm(initialForm);
      setImages([]);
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
            <p className="mt-1 text-sm text-emerald-50">For customers without an account — phone contact only, no email or payment.</p>
          </div>
          <button type="button" onClick={onClose} disabled={submitting} className="rounded-xl bg-white/15 p-2 hover:bg-white/25 disabled:opacity-50" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6">
          <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {CATEGORY_OPTIONS.map(option => (
              <button key={option.value} type="button" onClick={() => changeCategory(option.value)} className={`rounded-xl border px-3 py-3 text-sm font-bold transition ${form.category === option.value ? 'border-emerald-500 bg-emerald-500 text-white shadow-md' : 'border-gray-200 bg-white text-gray-600 hover:border-emerald-300'}`}>
                {option.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className={labelClass}>Listing title *</label>
              <input required value={form.title} onChange={event => update({ title: event.target.value })} className={inputClass} placeholder="Enter the public listing title" />
            </div>
            <div className="md:col-span-2">
              <label className={labelClass}>Description *</label>
              <textarea required rows={4} value={form.description} onChange={event => update({ description: event.target.value })} className={inputClass} placeholder="Describe the listing in full" />
            </div>

            <div>
              <label className={labelClass}>Customer phone number *</label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-4 w-4 text-emerald-500" />
                <input required type="tel" maxLength={20} value={form.contactPhone} onChange={event => update({ contactPhone: event.target.value })} className={`${inputClass} pl-9`} placeholder="+94 77 123 4567" />
              </div>
              <p className="mt-1 text-xs text-gray-400">No customer email or account is created.</p>
            </div>
            <div>
              <label className={labelClass}>District *</label>
              <select required value={form.district} onChange={event => update({ district: event.target.value })} className={inputClass}>
                <option value="">Select district</option>
                {DISTRICTS.map(district => <option key={district} value={district}>{district}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Town / address</label>
              <input value={form.address} onChange={event => update({ address: event.target.value })} className={inputClass} placeholder="Town or full address" />
            </div>
            <div>
              <label className={labelClass}>Province</label>
              <input value={form.province} onChange={event => update({ province: event.target.value })} className={inputClass} placeholder="Province (optional)" />
            </div>
            <div>
              <label className={labelClass}>Price (LKR)</label>
              <input type="number" min="0" step="0.01" value={form.price} onChange={event => update({ price: event.target.value })} className={inputClass} placeholder="0" />
            </div>
            <div>
              <label className={labelClass}>Price unit</label>
              <input value={form.priceUnit} onChange={event => update({ priceUnit: event.target.value })} className={inputClass} placeholder="per night / total" />
            </div>
            <div>
              <label className={labelClass}>Listing duration *</label>
              <select value={form.durationDays} onChange={event => update({ durationDays: Number(event.target.value) })} className={inputClass}>
                {durationOptions.map(option => <option key={option.days} value={option.days}>{option.label} ({option.days} days)</option>)}
              </select>
            </div>
            <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3">
              <p className="text-xs font-bold uppercase tracking-wide text-emerald-600">Approval and expiry</p>
              <p className="mt-1 text-sm font-semibold text-emerald-900">Approved immediately</p>
              <p className="text-xs text-emerald-700">Expires {expiresOn}</p>
            </div>

            {form.category === 'rental' && (
              <>
                <div><label className={labelClass}>Property type</label><select value={form.propertyType} onChange={event => update({ propertyType: event.target.value })} className={inputClass}><option value="apartment">Apartment</option><option value="house">House</option><option value="villa">Villa</option><option value="cottage">Cottage</option><option value="studio">Studio</option></select></div>
                <div><label className={labelClass}>Area (sq ft)</label><input type="number" min="0" value={form.areaSqft} onChange={event => update({ areaSqft: event.target.value })} className={inputClass} /></div>
                <div><label className={labelClass}>Bedrooms</label><input type="number" min="0" value={form.bedrooms} onChange={event => update({ bedrooms: event.target.value })} className={inputClass} /></div>
                <div><label className={labelClass}>Bathrooms</label><input type="number" min="0" value={form.bathrooms} onChange={event => update({ bathrooms: event.target.value })} className={inputClass} /></div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700"><input type="checkbox" checked={form.furnished} onChange={event => update({ furnished: event.target.checked })} /> Furnished</label>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700"><input type="checkbox" checked={form.parking} onChange={event => update({ parking: event.target.checked })} /> Parking available</label>
              </>
            )}

            {form.category === 'lifestyle' && (
              <>
                <div><label className={labelClass}>Service type</label><select value={form.serviceType} onChange={event => update({ serviceType: event.target.value })} className={inputClass}><option value="coats">Coat rentals</option><option value="sarees">Saree rentals</option><option value="wedding">Wedding dresses</option><option value="hair">Hair styling & salons</option><option value="massage">Massage centers</option><option value="spa">Spa & wellness</option></select></div>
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

            <div className="md:col-span-2">
              <label className={labelClass}>Listing images *</label>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-emerald-200 bg-emerald-50/50 px-5 py-7 text-sm font-bold text-emerald-700 transition hover:border-emerald-400 hover:bg-emerald-50">
                <ImagePlus className="h-5 w-5" /> Select photos (up to 10)
                <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={event => setImages(Array.from(event.target.files ?? []).slice(0, 10))} />
              </label>
              {images.length > 0 && <p className="mt-2 text-xs text-gray-500">{images.length} image{images.length !== 1 ? 's' : ''}: {images.map(file => file.name).join(', ')}</p>}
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
