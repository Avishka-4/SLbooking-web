'use client'

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import {
  ArrowLeft, ArrowRight, Upload, X, CheckCircle2, AlertCircle,
  Loader2, ImageIcon, VideoIcon, Shield, Zap, Eye, Sparkles,
  ChevronRight, Play, RefreshCw, Link as LinkIcon,
} from 'lucide-react';
import { toast } from 'sonner';

/* ─── Types & helpers ─────────────────────────────────────────────────────── */
type MediaType = 'poster' | 'video' | null;
const isPosterMime = (m: string) => m.startsWith('image/');
const isVideoMime  = (m: string) => m.startsWith('video/');
function fmtBytes(b: number) {
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(0)} KB`;
  return `${(b / (1024 * 1024)).toFixed(1)} MB`;
}

/* ─── Dot grid SVG background ─────────────────────────────────────────────── */
const DOT_BG = `url("data:image/svg+xml,%3Csvg width='24' height='24' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='2' cy='2' r='1.5' fill='%2310b981' fill-opacity='0.18'/%3E%3C/svg%3E")`;

/* ─── Step pill indicator ─────────────────────────────────────────────────── */
function StepDots({ current }: { current: 1 | 2 }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center', marginBottom: 36 }}>
      {[1, 2].map((n, i) => {
        const done   = current > n;
        const active = current === n;
        return (
          <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <div style={{
                width: 42, height: 42, borderRadius: '50%',
                background: done ? '#10b981' : active ? 'linear-gradient(135deg,#10b981,#059669)' : '#f1f5f9',
                color: done || active ? '#fff' : '#94a3b8',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: 15,
                boxShadow: active ? '0 0 0 6px rgba(16,185,129,0.18), 0 4px 14px rgba(16,185,129,0.35)' : 'none',
                transition: 'all 0.3s',
              }}>
                {done ? <CheckCircle2 style={{ width: 20, height: 20 }} /> : n}
              </div>
              <span style={{ fontSize: 11, fontWeight: active ? 700 : 500, color: active ? '#059669' : done ? '#374151' : '#94a3b8', whiteSpace: 'nowrap' }}>
                {n === 1 ? 'Ad Details' : 'Upload Creative'}
              </span>
            </div>
            {i === 0 && (
              <div style={{ width: 60, height: 2, borderRadius: 2, marginBottom: 18, background: current > 1 ? 'linear-gradient(90deg,#10b981,#059669)' : '#e2e8f0', transition: 'background 0.4s' }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ─── Main component ──────────────────────────────────────────────────────── */
export default function CreateAd() {
  const router = useRouter();

  const [step, setStep]             = useState<1 | 2>(1);
  const [adName, setAdName]         = useState('');
  const [adDesc, setAdDesc]         = useState('');
  const [adLink, setAdLink]         = useState('');
  const [mediaType, setMediaType]   = useState<MediaType>('poster');
  const [mediaFile, setMediaFile]   = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState('');
  const [dragOver, setDragOver]     = useState(false);
  const [uploading, setUploading]   = useState(false);
  const [uploadPct, setUploadPct]   = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const blobRef      = useRef('');

  useEffect(() => () => { if (blobRef.current) URL.revokeObjectURL(blobRef.current); }, []);

  /* ── File acceptance ── */
  const acceptFile = useCallback((file: File) => {
    const mime = file.type.toLowerCase();
    if (mediaType === 'poster') {
      if (!isPosterMime(mime)) { toast.error('Please upload an image (JPG, PNG, or WebP).'); return; }
      if (file.size > 5 * 1024 * 1024) { toast.error('Image too large — max 5 MB.'); return; }
      const reader = new FileReader();
      reader.onloadend = () => { setMediaPreview(reader.result as string); setMediaFile(file); };
      reader.readAsDataURL(file);
    } else {
      if (!isVideoMime(mime) && mime !== '') { toast.error('Please upload a video (MP4, MOV, or AVI).'); return; }
      if (file.size > 50 * 1024 * 1024) { toast.error('Video too large — max 50 MB.'); return; }
      if (blobRef.current) URL.revokeObjectURL(blobRef.current);
      blobRef.current = URL.createObjectURL(file);
      setMediaPreview(blobRef.current);
      setMediaFile(file);
    }
  }, [mediaType]);

  const removeMedia = () => {
    if (blobRef.current) { URL.revokeObjectURL(blobRef.current); blobRef.current = ''; }
    setMediaFile(null); setMediaPreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleTypeSwitch = (t: MediaType) => {
    setMediaType(t);
    removeMedia();
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) acceptFile(f);
  };

  /* ── Upload & continue ── */
  const handleChoosePackage = async () => {
    if (!mediaFile) { toast.error('Please upload your ad creative first.'); return; }
    setUploading(true);
    setUploadPct(0);

    const ticker = setInterval(() => {
      setUploadPct(p => Math.min(p + Math.random() * 14 + 6, 85));
    }, 130);

    try {
      const fd = new FormData();
      fd.append('file', mediaFile);
      const res = await fetch('/api/upload/ad-media', { method: 'POST', body: fd, credentials: 'include' });
      clearInterval(ticker);

      if (res.status === 401) {
        toast.error('Session expired — please sign in again.');
        router.push('/login?next=/profile/create-ad');
        return;
      }

      let json: any = {};
      try { json = await res.json(); } catch { /* empty body */ }

      if (!res.ok) {
        const msg = json?.error?.message ?? `Upload failed (${res.status}) — please try again.`;
        toast.error(msg);
        return;
      }

      const url: string = json?.url ?? '';
      if (!url) { toast.error('Upload succeeded but no URL was returned. Please try again.'); return; }

      setUploadPct(100);

      // Create the sponsored_ad record now so payment receipt can be attached later
      let adId = '';
      try {
        const adRes = await fetch('/api/ads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            headline:        adName.trim(),
            description:     adDesc.trim() || undefined,
            image_url:       url,
            advertiser_name: adName.trim(),
            link:            adLink.trim() || undefined,
          }),
        });
        if (adRes.ok) {
          const adJson = await adRes.json() as { id?: string };
          adId = adJson.id ?? '';
        }
      } catch { /* non-fatal — slip won't auto-attach but ad still submits */ }

      /* Write BOTH keys so AdPricing picks it up regardless of which key it reads */
      const typeVal = mediaType === 'poster' ? 'image' : 'video';
      sessionStorage.setItem('pricingPurpose', 'sponsored_ad');
      sessionStorage.removeItem('listingCategory');
      sessionStorage.removeItem('listing_id');
      sessionStorage.removeItem('package_id');
      sessionStorage.setItem('adType',        typeVal);
      sessionStorage.setItem('adFileType',     typeVal);
      sessionStorage.setItem('adName',         adName.trim());
      sessionStorage.setItem('adDescription',  adDesc.trim());
      sessionStorage.setItem('adLink',         adLink.trim());
      sessionStorage.setItem('adMediaUrl',     url);
      if (adId) sessionStorage.setItem('adId', adId);

      await new Promise(r => setTimeout(r, 380));
      router.push('/ad-pricing');
    } catch (err: any) {
      clearInterval(ticker);
      toast.error(err?.message ?? 'Network error — check your connection and try again.');
    } finally {
      setUploading(false);
      setUploadPct(0);
    }
  };

  const isValidUrl = (url: string) => {
    try { new URL(url); return true; } catch { return false; }
  };
  const step1Valid = adName.trim().length > 0 && adDesc.trim().length > 0 && isValidUrl(adLink.trim());

  /* ══ Render ══════════════════════════════════════════════════════════════ */
  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <Header />

      {/* ── Hero banner ── */}
      <div style={{ background: 'linear-gradient(135deg, #0f172a 0%, #064e3b 50%, #0f172a 100%)', padding: '44px 24px 56px', position: 'relative', overflow: 'hidden' }}>
        {/* Animated glow orbs */}
        <div style={{ position: 'absolute', top: -60, left: '20%', width: 280, height: 280, background: 'radial-gradient(circle, rgba(16,185,129,0.22) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -80, right: '15%', width: 320, height: 320, background: 'radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />

        <div style={{ maxWidth: 720, margin: '0 auto', position: 'relative' }}>
          <button
            onClick={() => router.push('/profile/manage-ads')}
            style={{ display: 'flex', alignItems: 'center', gap: 7, color: 'rgba(255,255,255,0.6)', background: 'none', border: 'none', cursor: 'pointer', marginBottom: 24, fontSize: 14, transition: 'color 0.15s' }}
            onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.95)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.6)')}
          >
            <ArrowLeft style={{ width: 15, height: 15 }} /> Back to Manage Ads
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
            <div style={{ width: 46, height: 46, background: 'linear-gradient(135deg,#10b981,#059669)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 18px rgba(16,185,129,0.45)' }}>
              <Sparkles style={{ width: 22, height: 22, color: '#fff' }} />
            </div>
            <div>
              <p style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#34d399', margin: 0 }}>Ad Studio</p>
              <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 800, color: '#fff', margin: 0, lineHeight: 1.2 }}>Create New Ad</h1>
            </div>
          </div>
          <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 15, margin: 0 }}>
            Reach thousands of users across Sri Lanka with a targeted ad campaign.
          </p>
        </div>
      </div>

      {/* Main card */}
      <div style={{ maxWidth: 720, margin: '-28px auto 48px', padding: '0 24px' }}>
        <div style={{ background: '#fff', borderRadius: 24, boxShadow: '0 20px 60px rgba(0,0,0,0.1)', overflow: 'hidden', border: '1px solid #e2e8f0' }}>

          {/* Step indicator */}
          <div style={{ padding: '32px 40px 0' }}>
            <StepDots current={step} />
          </div>

          {/* ══ STEP 1: Ad Details ══════════════════════════════════════════ */}
          {step === 1 && (
            <div style={{ padding: '0 40px 40px' }}>
              <div style={{ marginBottom: 28 }}>
                <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: '0 0 6px' }}>Tell us about your ad</h2>
                <p style={{ fontSize: 14, color: '#64748b', margin: 0 }}>This is what users will see alongside your creative.</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28 }}>
                {/* Form column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {/* Ad name */}
                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 8 }}>
                      Ad Headline <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <input
                      value={adName}
                      onChange={e => setAdName(e.target.value)}
                      maxLength={60}
                      placeholder="e.g. Summer Sale — Up to 50% Off!"
                      style={{ width: '100%', padding: '12px 16px', border: '1.5px solid #e2e8f0', borderRadius: 12, fontSize: 15, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', transition: 'border-color 0.2s' }}
                      onFocus={e => (e.currentTarget.style.borderColor = '#10b981')}
                      onBlur={e => (e.currentTarget.style.borderColor = '#e2e8f0')}
                    />
                    <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 5, textAlign: 'right' }}>{adName.length}/60</p>
                  </div>

                  {/* Description */}
                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 8 }}>
                      Short Description <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <textarea
                      value={adDesc}
                      onChange={e => setAdDesc(e.target.value)}
                      maxLength={300}
                      rows={4}
                      placeholder="Describe your offer, target audience, or campaign goals…"
                      style={{ width: '100%', minHeight: 110, padding: '12px 16px', border: '1.5px solid #e2e8f0', borderRadius: 12, fontSize: 14, outline: 'none', fontFamily: 'inherit', resize: 'vertical', boxSizing: 'border-box', lineHeight: 1.6, transition: 'border-color 0.2s' }}
                      onFocus={e => (e.currentTarget.style.borderColor = '#10b981')}
                      onBlur={e => (e.currentTarget.style.borderColor = '#e2e8f0')}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 5 }}>
                      <p style={{ fontSize: 11, color: '#94a3b8', margin: 0 }}>Line breaks and paragraphs will be preserved</p>
                      <p style={{ fontSize: 11, color: '#94a3b8', margin: 0 }}>{adDesc.length}/300</p>
                    </div>
                  </div>

                  {/* Redirect URL */}
                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 8 }}>
                      Redirect URL <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <div style={{ position: 'relative' }}>
                      <LinkIcon style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', width: 15, height: 15, color: '#94a3b8', pointerEvents: 'none' }} />
                      <input
                        value={adLink}
                        onChange={e => setAdLink(e.target.value)}
                        type="url"
                        placeholder="https://yourwebsite.com/offer"
                        style={{ width: '100%', padding: '12px 16px 12px 36px', border: `1.5px solid ${adLink && !isValidUrl(adLink) ? '#ef4444' : '#e2e8f0'}`, borderRadius: 12, fontSize: 14, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', transition: 'border-color 0.2s' }}
                        onFocus={e => (e.currentTarget.style.borderColor = '#10b981')}
                        onBlur={e => (e.currentTarget.style.borderColor = adLink && !isValidUrl(adLink) ? '#ef4444' : '#e2e8f0')}
                      />
                    </div>
                    <p style={{ fontSize: 11, color: adLink && !isValidUrl(adLink) ? '#ef4444' : '#94a3b8', marginTop: 5 }}>
                      {adLink && !isValidUrl(adLink) ? 'Please enter a valid URL (include https://)' : 'Users will be taken to this URL when they click your ad'}
                    </p>
                  </div>
                </div>

                {/* Live preview column */}
                <div>
                  <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#94a3b8', marginBottom: 10 }}>Live Preview</p>
                  <div style={{ border: '1px solid #e2e8f0', borderRadius: 16, overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
                    {/* Mock browser bar */}
                    <div style={{ background: '#f8fafc', padding: '8px 14px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#fca5a5' }} />
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#fcd34d' }} />
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#6ee7b7' }} />
                      <div style={{ flex: 1, height: 14, background: '#e2e8f0', borderRadius: 6, marginLeft: 8 }} />
                    </div>
                    {/* Ad card mock */}
                    <div style={{ background: 'linear-gradient(135deg, #0f172a, #1e293b)', aspectRatio: '16/9', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px', textAlign: 'center', position: 'relative' }}>
                      <div style={{ position: 'absolute', top: 8, left: 8, background: 'rgba(16,185,129,0.9)', borderRadius: 6, padding: '2px 8px', fontSize: 10, color: '#fff', fontWeight: 700 }}>SPONSORED</div>
                      <div style={{ width: 40, height: 40, background: 'linear-gradient(135deg,#10b981,#059669)', borderRadius: 12, marginBottom: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Sparkles style={{ width: 20, height: 20, color: '#fff' }} />
                      </div>
                      <p style={{ color: '#fff', fontWeight: 800, fontSize: 14, margin: '0 0 6px', lineHeight: 1.3 }}>
                        {adName || 'Your headline here…'}
                      </p>
                      <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11, margin: 0, lineHeight: 1.5 }}>
                        {adDesc ? adDesc.slice(0, 60) + (adDesc.length > 60 ? '…' : '') : 'Description will appear here'}
                      </p>
                    </div>
                    <div style={{ padding: '10px 14px', background: '#fff', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 11, color: '#94a3b8' }}>slbooking.lk</span>
                      <span style={{ fontSize: 11, color: '#10b981', fontWeight: 600 }}>Learn More →</span>
                    </div>
                  </div>
                  <p style={{ fontSize: 11, color: '#94a3b8', textAlign: 'center', marginTop: 8 }}>Preview of how your ad appears to users</p>
                </div>
              </div>

              {/* Perks row */}
              <div style={{ display: 'flex', gap: 16, marginTop: 28, flexWrap: 'wrap' }}>
                {[
                  { icon: Eye,     label: 'High Visibility',  sub: 'Homepage placement' },
                  { icon: Zap,     label: 'Instant Setup',    sub: 'Go live in 48 hrs' },
                  { icon: Shield,  label: 'Admin Reviewed',   sub: 'Quality assured' },
                ].map(({ icon: Icon, label, sub }) => (
                  <div key={label} style={{ flex: '1 1 140px', display: 'flex', alignItems: 'center', gap: 10, background: '#f8fafc', borderRadius: 12, padding: '12px 14px', border: '1px solid #e2e8f0' }}>
                    <div style={{ width: 32, height: 32, background: '#ecfdf5', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Icon style={{ width: 15, height: 15, color: '#10b981' }} />
                    </div>
                    <div>
                      <p style={{ fontSize: 12, fontWeight: 700, color: '#0f172a', margin: 0 }}>{label}</p>
                      <p style={{ fontSize: 11, color: '#94a3b8', margin: 0 }}>{sub}</p>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setStep(2)}
                disabled={!step1Valid}
                style={{ width: '100%', marginTop: 28, padding: '14px', background: step1Valid ? 'linear-gradient(135deg,#10b981,#059669)' : '#e2e8f0', color: step1Valid ? '#fff' : '#94a3b8', borderRadius: 14, border: 'none', cursor: step1Valid ? 'pointer' : 'not-allowed', fontWeight: 700, fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, transition: 'all 0.2s', boxShadow: step1Valid ? '0 6px 20px rgba(16,185,129,0.35)' : 'none' }}
              >
                Continue to Upload Creative <ArrowRight style={{ width: 18, height: 18 }} />
              </button>
            </div>
          )}

          {/* ══ STEP 2: Upload Creative ════════════════════════════════════ */}
          {step === 2 && (
            <div style={{ padding: '0 40px 40px' }}>
              <div style={{ marginBottom: 24 }}>
                <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: '0 0 6px' }}>Upload Your Ad Creative</h2>
                <p style={{ fontSize: 14, color: '#64748b', margin: 0 }}>
                  Choose a high-quality image or video. Your creative will be reviewed before going live.
                </p>
              </div>

              {/* Type selector tabs */}
              <div style={{ display: 'flex', background: '#f1f5f9', borderRadius: 14, padding: 4, marginBottom: 24, gap: 0 }}>
                {([
                  { id: 'poster', label: 'Image Poster', icon: ImageIcon, badge: '' },
                  { id: 'video',  label: 'Video Ad',     icon: VideoIcon, badge: 'Premium' },
                ] as const).map(({ id, label, icon: Icon, badge }) => {
                  const active = mediaType === id;
                  return (
                    <button
                      key={id}
                      onClick={() => handleTypeSwitch(id)}
                      style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '11px 16px', borderRadius: 11, border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: 14, transition: 'all 0.2s', background: active ? '#fff' : 'transparent', color: active ? '#059669' : '#64748b', boxShadow: active ? '0 2px 10px rgba(0,0,0,0.1)' : 'none' }}
                    >
                      <Icon style={{ width: 16, height: 16 }} />
                      {label}
                      {badge && <span style={{ fontSize: 10, fontWeight: 700, background: active ? 'linear-gradient(135deg,#10b981,#059669)' : '#e2e8f0', color: active ? '#fff' : '#94a3b8', padding: '1px 7px', borderRadius: 10 }}>{badge}</span>}
                    </button>
                  );
                })}
              </div>

              {/* Upload zone */}
              {!mediaFile ? (
                <div
                  onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={onDrop}
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    border: `2px dashed ${dragOver ? '#10b981' : '#cbd5e1'}`,
                    borderRadius: 20,
                    padding: '52px 32px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    background: dragOver ? '#f0fdf4' : `${DOT_BG}, #fafbfc`,
                    backgroundSize: '24px 24px',
                    transition: 'all 0.2s',
                    position: 'relative',
                  }}
                >
                  {/* Upload icon */}
                  <div style={{ width: 68, height: 68, background: dragOver ? 'linear-gradient(135deg,#10b981,#059669)' : 'linear-gradient(135deg,#f0fdf4,#dcfce7)', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px', boxShadow: dragOver ? '0 6px 20px rgba(16,185,129,0.35)' : '0 2px 8px rgba(0,0,0,0.06)', transition: 'all 0.2s' }}>
                    {mediaType === 'video'
                      ? <Play style={{ width: 30, height: 30, color: dragOver ? '#fff' : '#10b981' }} />
                      : <Upload style={{ width: 30, height: 30, color: dragOver ? '#fff' : '#10b981' }} />}
                  </div>

                  <p style={{ fontWeight: 700, fontSize: 17, color: '#0f172a', marginBottom: 6 }}>
                    {dragOver ? 'Drop to upload' : `Drag & drop your ${mediaType === 'poster' ? 'image' : 'video'} here`}
                  </p>
                  <p style={{ fontSize: 14, color: '#64748b', marginBottom: 20 }}>or click anywhere to browse files</p>

                  {/* Spec badges */}
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 24, flexWrap: 'wrap' }}>
                    {mediaType === 'poster' ? (
                      <>
                        <div style={{ textAlign: 'center' }}>
                          <p style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', margin: '0 0 2px' }}>JPG · PNG · WEBP</p>
                          <p style={{ fontSize: 11, color: '#94a3b8', margin: 0 }}>Formats</p>
                        </div>
                        <div style={{ width: 1, background: '#e2e8f0', height: 32, alignSelf: 'center' }} />
                        <div style={{ textAlign: 'center' }}>
                          <p style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', margin: '0 0 2px' }}>Max 5 MB</p>
                          <p style={{ fontSize: 11, color: '#94a3b8', margin: 0 }}>File size</p>
                        </div>
                        <div style={{ width: 1, background: '#e2e8f0', height: 32, alignSelf: 'center' }} />
                        <div style={{ textAlign: 'center' }}>
                          <p style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', margin: '0 0 2px' }}>16 : 9</p>
                          <p style={{ fontSize: 11, color: '#94a3b8', margin: 0 }}>Aspect ratio</p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div style={{ textAlign: 'center' }}>
                          <p style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', margin: '0 0 2px' }}>MP4 · MOV · AVI</p>
                          <p style={{ fontSize: 11, color: '#94a3b8', margin: 0 }}>Formats</p>
                        </div>
                        <div style={{ width: 1, background: '#e2e8f0', height: 32, alignSelf: 'center' }} />
                        <div style={{ textAlign: 'center' }}>
                          <p style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', margin: '0 0 2px' }}>Max 50 MB</p>
                          <p style={{ fontSize: 11, color: '#94a3b8', margin: 0 }}>File size</p>
                        </div>
                        <div style={{ width: 1, background: '#e2e8f0', height: 32, alignSelf: 'center' }} />
                        <div style={{ textAlign: 'center' }}>
                          <p style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', margin: '0 0 2px' }}>≤ 30 sec</p>
                          <p style={{ fontSize: 11, color: '#94a3b8', margin: 0 }}>Duration</p>
                        </div>
                      </>
                    )}
                  </div>
                  {mediaType === 'poster' && <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 14 }}>Recommended: 1920 × 1080 px (16:9)</p>}
                </div>
              ) : (
                /* ── Media preview ── */
                <div style={{ position: 'relative', borderRadius: 20, overflow: 'hidden', border: '2px solid #10b981', boxShadow: '0 8px 32px rgba(16,185,129,0.2)' }}>
                  {mediaType === 'poster' ? (
                    <img src={mediaPreview} alt="Preview" style={{ width: '100%', maxHeight: 320, objectFit: 'cover', display: 'block' }} />
                  ) : (
                    <video src={mediaPreview} controls style={{ width: '100%', maxHeight: 320, objectFit: 'cover', background: '#000', display: 'block' }} />
                  )}
                  {/* Overlay strip */}
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'linear-gradient(0deg, rgba(0,0,0,0.8) 0%, transparent 100%)', padding: '20px 16px 14px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <CheckCircle2 style={{ width: 18, height: 18, color: '#34d399' }} />
                      <div>
                        <p style={{ color: '#fff', fontWeight: 600, fontSize: 13, margin: 0 }}>{mediaFile.name}</p>
                        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11, margin: 0 }}>{fmtBytes(mediaFile.size)}</p>
                      </div>
                    </div>
                    <button
                      onClick={removeMedia}
                      style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(239,68,68,0.85)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}
                    >
                      <X style={{ width: 16, height: 16, color: '#fff' }} />
                    </button>
                  </div>
                  {/* Change label button */}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    style={{ position: 'absolute', top: 12, right: 12, display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: 'rgba(255,255,255,0.9)', borderRadius: 20, border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600, color: '#374151', backdropFilter: 'blur(8px)' }}
                  >
                    <RefreshCw style={{ width: 13, height: 13 }} /> Change
                  </button>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept={mediaType === 'poster' ? 'image/*' : 'video/*'}
                onChange={e => { const f = e.target.files?.[0]; if (f) acceptFile(f); }}
                style={{ display: 'none' }}
              />

              {/* Admin review info box */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, background: 'linear-gradient(135deg,#f0fdf4,#ecfdf5)', border: '1px solid #a7f3d0', borderRadius: 14, padding: '14px 16px', marginTop: 20 }}>
                <Shield style={{ width: 18, height: 18, color: '#059669', flexShrink: 0, marginTop: 1 }} />
                <p style={{ fontSize: 13, color: '#065f46', margin: 0, lineHeight: 1.6 }}>
                  <strong>Admin review required.</strong> Your ad will be reviewed within 24–48 hours after payment. Your listing activates once approved.
                </p>
              </div>

              {/* Upload progress bar */}
              {uploading && (
                <div style={{ marginTop: 16, background: '#f1f5f9', borderRadius: 10, overflow: 'hidden', height: 8 }}>
                  <div style={{ height: '100%', background: 'linear-gradient(90deg,#10b981,#059669)', width: `${uploadPct}%`, borderRadius: 10, transition: 'width 0.15s' }} />
                </div>
              )}

              {/* Navigation */}
              <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
                <button
                  onClick={() => setStep(1)}
                  disabled={uploading}
                  style={{ padding: '13px 22px', borderRadius: 14, border: '1.5px solid #e2e8f0', background: '#fff', cursor: 'pointer', fontSize: 14, fontWeight: 600, color: '#374151', display: 'flex', alignItems: 'center', gap: 8, transition: 'background 0.15s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                  onMouseLeave={e => (e.currentTarget.style.background = '#fff')}
                >
                  <ArrowLeft style={{ width: 15, height: 15 }} /> Back
                </button>

                <button
                  onClick={handleChoosePackage}
                  disabled={!mediaFile || uploading}
                  style={{
                    flex: 1, padding: '13px', borderRadius: 14, border: 'none',
                    background: mediaFile && !uploading ? 'linear-gradient(135deg,#0f172a,#1e293b)' : '#e2e8f0',
                    color: mediaFile && !uploading ? '#fff' : '#94a3b8',
                    cursor: mediaFile && !uploading ? 'pointer' : 'not-allowed',
                    fontWeight: 700, fontSize: 15,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                    transition: 'all 0.2s',
                    boxShadow: mediaFile && !uploading ? '0 6px 20px rgba(15,23,42,0.3)' : 'none',
                  }}
                >
                  {uploading ? (
                    <><Loader2 style={{ width: 18, height: 18, animation: 'spin 0.8s linear infinite' }} /> Uploading… {uploadPct > 0 ? `${Math.round(uploadPct)}%` : ''}</>
                  ) : (
                    <>Choose Ad Package <ChevronRight style={{ width: 18, height: 18 }} /></>
                  )}
                </button>
              </div>

              {!mediaFile && (
                <p style={{ textAlign: 'center', fontSize: 12, color: '#94a3b8', marginTop: 10 }}>
                  Upload your {mediaType === 'poster' ? 'image poster' : 'video'} above to continue
                </p>
              )}
            </div>
          )}

        </div>
      </div>

      <Footer />
    </div>
  );
}
