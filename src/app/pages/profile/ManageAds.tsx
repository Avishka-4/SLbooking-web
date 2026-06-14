'use client'

import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState, useCallback, useRef } from 'react';
import { api } from '../../lib/apiClient';
import {
  Plus, Loader2, AlertCircle, Clock, Flame, Zap,
  Megaphone, ExternalLink, CheckCircle, XCircle,
} from 'lucide-react';

/* ── Types ───────────────────────────────────────────────────────────────────── */

interface SponsoredAd {
  id: string;
  headline: string;
  description: string | null;
  image_url: string | null;
  cta_text: string | null;
  advertiser_name: string | null;
  category: string | null;
  link: string | null;
  status: 'pending' | 'active' | 'rejected';
  slip_url: string | null;
  payment_ref: string | null;
  amount_lkr: number | null;
  expires_at: string | null;
  created_at: string;
}

/* ── Expiry countdown ────────────────────────────────────────────────────────── */

function ExpiryCountdown({ expiresAt }: { expiresAt: string | null }) {
  const [remaining, setRemaining] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!expiresAt) return;
    const tick = () => setRemaining(Math.max(0, new Date(expiresAt).getTime() - Date.now()));
    tick();
    timerRef.current = setInterval(tick, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [expiresAt]);

  if (!expiresAt) return <span style={{ fontSize: 12, color: '#9ca3af' }}>—</span>;
  if (remaining === null) return null;

  const totalSec = Math.floor(remaining / 1000);
  const days    = Math.floor(totalSec / 86400);
  const hours   = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const expired = remaining === 0;
  const pad = (n: number) => String(n).padStart(2, '0');

  if (expired) {
    return (
      <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 10px', borderRadius: 20, background: '#f3f4f6', color: '#6b7280', border: '1px solid #e5e7eb' }}>
        Expired
      </span>
    );
  }

  const isUrgent  = days === 0;
  const isWarning = days <= 3 && !isUrgent;
  const color  = isUrgent ? '#dc2626' : isWarning ? '#d97706' : '#059669';
  const bg     = isUrgent ? '#fef2f2' : isWarning ? '#fffbeb' : '#ecfdf5';
  const border = isUrgent ? '#fecaca' : isWarning ? '#fde68a' : '#a7f3d0';

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 10px', borderRadius: 20, background: bg, border: `1px solid ${border}` }}>
      {isUrgent  && <Flame  style={{ width: 11, height: 11, color: '#dc2626' }} />}
      {isWarning && <Zap    style={{ width: 11, height: 11, color: '#d97706' }} />}
      {!isUrgent && !isWarning && <Clock style={{ width: 11, height: 11, color: '#059669' }} />}
      <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 12, color }}>
        {pad(days)}d {pad(hours)}h {pad(minutes)}m {pad(seconds)}s
      </span>
    </div>
  );
}

/* ── Status config ───────────────────────────────────────────────────────────── */

const AD_STATUS: Record<string, { label: string; color: string; bg: string; border: string }> = {
  pending:  { label: 'Pending Review', color: '#b45309', bg: '#fffbeb', border: '#fde68a' },
  active:   { label: 'Live',           color: '#059669', bg: '#ecfdf5', border: '#a7f3d0' },
  rejected: { label: 'Rejected',       color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
};

/* ═══════════════════════════════════════════════════════════════════════════════
   Page
═══════════════════════════════════════════════════════════════════════════════ */

export default function ManageAds() {
  const { isLoggedIn, isReady } = useAuth();
  const router = useRouter();

  const [ads, setAds]           = useState<SponsoredAd[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [filter, setFilter]     = useState<'all' | 'pending' | 'active' | 'rejected'>('all');

  useEffect(() => {
    if (isReady && !isLoggedIn) router.push('/login');
  }, [isReady, isLoggedIn, router]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get<{ data: SponsoredAd[] }>('/api/ads/mine');
      setAds(res.data ?? []);
    } catch {
      setError('Failed to load your sponsored ads.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isReady && isLoggedIn) void load();
  }, [isReady, isLoggedIn, load]);

  const visible = filter === 'all' ? ads : ads.filter(a => a.status === filter);

  if (!isReady) return null;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* ── Header ── */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', margin: 0 }}>My Sponsored Ads</h1>
            <p style={{ color: '#64748b', fontSize: 14, marginTop: 4 }}>Track and manage the ads you have submitted for review</p>
          </div>
          <Link
            href="/profile/create-ad"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '10px 20px', borderRadius: 12, fontSize: 13, fontWeight: 700, color: '#fff', background: 'linear-gradient(135deg,#10b981,#059669)', textDecoration: 'none', boxShadow: '0 4px 12px rgba(16,185,129,0.3)' }}
          >
            <Plus style={{ width: 15, height: 15 }} /> Submit New Ad
          </Link>
        </div>

        {/* ── Stats row ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 24 }}>
          {[
            { label: 'Total Submitted', value: ads.length,                                    color: '#374151' },
            { label: 'Pending Review',  value: ads.filter(a => a.status === 'pending').length, color: '#d97706' },
            { label: 'Currently Live',  value: ads.filter(a => a.status === 'active').length,  color: '#059669' },
          ].map(s => (
            <div key={s.label} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: '14px 18px', boxShadow: '0 1px 6px rgba(0,0,0,0.05)' }}>
              <p style={{ fontSize: 11, color: '#9ca3af', fontWeight: 700, margin: '0 0 4px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</p>
              <p style={{ fontSize: 28, fontWeight: 800, color: s.color, margin: 0 }}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* ── Filter tabs ── */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          {(['all', 'pending', 'active', 'rejected'] as const).map(f => {
            const count   = f === 'all' ? ads.length : ads.filter(a => a.status === f).length;
            const active  = filter === f;
            return (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  padding: '7px 16px', borderRadius: 20, fontSize: 12, fontWeight: active ? 700 : 500,
                  cursor: 'pointer', border: 'none',
                  background: active ? '#10b981' : '#f3f4f6',
                  color: active ? '#fff' : '#6b7280',
                  display: 'flex', alignItems: 'center', gap: 6,
                }}
              >
                {f === 'all' ? 'All' : AD_STATUS[f]?.label ?? f}
                <span style={{ fontSize: 10, fontWeight: 700, padding: '1px 7px', borderRadius: 20, background: active ? 'rgba(255,255,255,0.25)' : '#e5e7eb', color: active ? '#fff' : '#9ca3af' }}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* ── Content ── */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
            <Loader2 className="animate-spin" style={{ width: 28, height: 28, color: '#10b981' }} />
          </div>
        ) : error ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '40px 0', color: '#dc2626' }}>
            <AlertCircle style={{ width: 18, height: 18 }} />
            <span style={{ fontSize: 14 }}>{error}</span>
          </div>
        ) : ads.length === 0 ? (
          /* Empty state */
          <div style={{ textAlign: 'center', padding: '60px 20px', background: '#fff', borderRadius: 20, border: '1px solid #e5e7eb' }}>
            <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg,#ecfdf5,#d1fae5)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <Megaphone style={{ width: 32, height: 32, color: '#10b981' }} />
            </div>
            <p style={{ fontSize: 16, fontWeight: 700, color: '#111827', margin: '0 0 6px' }}>No sponsored ads yet</p>
            <p style={{ fontSize: 13, color: '#9ca3af', margin: '0 0 24px' }}>Submit a sponsored ad to promote your business across SLbooking</p>
            <Link
              href="/profile/create-ad"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 24px', borderRadius: 12, fontSize: 13, fontWeight: 700, color: '#fff', background: 'linear-gradient(135deg,#10b981,#059669)', textDecoration: 'none' }}
            >
              <Plus style={{ width: 15, height: 15 }} /> Submit Your First Ad
            </Link>
          </div>
        ) : visible.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#9ca3af', fontSize: 13 }}>
            No ads with this status
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {visible.map(ad => {
              const st         = AD_STATUS[ad.status] ?? AD_STATUS.pending;
              const isPending  = ad.status === 'pending';
              const isRejected = ad.status === 'rejected';
              const isActive   = ad.status === 'active';

              return (
                <div
                  key={ad.id}
                  style={{
                    background: '#fff',
                    borderRadius: 18,
                    border: isPending ? '1.5px solid #fde68a' : isRejected ? '1.5px solid #fecaca' : '1.5px solid #a7f3d0',
                    overflow: 'hidden',
                    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                  }}
                >
                  {/* Status bar */}
                  <div style={{ padding: '7px 18px', background: isPending ? '#fffbeb' : isRejected ? '#fef2f2' : '#ecfdf5', borderBottom: `1px solid ${st.border}`, display: 'flex', alignItems: 'center', gap: 8 }}>
                    {isPending  && <Clock      style={{ width: 13, height: 13, color: st.color }} />}
                    {isActive   && <CheckCircle style={{ width: 13, height: 13, color: st.color }} />}
                    {isRejected && <XCircle     style={{ width: 13, height: 13, color: st.color }} />}
                    <span style={{ fontSize: 11, fontWeight: 800, color: st.color, textTransform: 'uppercase', letterSpacing: '0.07em' }}>{st.label}</span>
                    <span style={{ fontSize: 11, color: st.color, opacity: 0.75 }}>
                      {isPending  ? '— Waiting for admin approval'    : ''}
                      {isActive   ? '— Your ad is live on SLbooking'  : ''}
                      {isRejected ? '— Contact support to resubmit'   : ''}
                    </span>
                  </div>

                  {/* Body */}
                  <div style={{ display: 'flex', gap: 16, padding: '16px 18px', alignItems: 'flex-start' }}>
                    {/* Thumbnail */}
                    {ad.image_url ? (
                      <img
                        src={ad.image_url}
                        alt={ad.headline}
                        style={{
                          width: 84, height: 72, borderRadius: 12, objectFit: 'cover',
                          flexShrink: 0, border: '1px solid #e5e7eb',
                          filter: isRejected ? 'grayscale(0.5)' : 'none',
                          opacity: isRejected ? 0.75 : 1,
                        }}
                      />
                    ) : (
                      <div style={{ width: 84, height: 72, borderRadius: 12, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: isPending ? 'linear-gradient(135deg,#fef3c7,#fde68a)' : isRejected ? 'linear-gradient(135deg,#fee2e2,#fecaca)' : 'linear-gradient(135deg,#ecfdf5,#d1fae5)' }}>
                        <Megaphone style={{ width: 26, height: 26, color: st.color }} />
                      </div>
                    )}

                    {/* Details */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      {/* Title + status badge */}
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10, marginBottom: 4 }}>
                        <h3 style={{ fontSize: 16, fontWeight: 700, color: isRejected ? '#7f1d1d' : '#111827', margin: 0, lineHeight: 1.3 }}>
                          {ad.headline}
                        </h3>
                        <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, color: st.color, background: st.bg, border: `1px solid ${st.border}`, flexShrink: 0, whiteSpace: 'nowrap' }}>
                          {st.label}
                        </span>
                      </div>

                      {ad.advertiser_name && (
                        <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 10px' }}>by {ad.advertiser_name}</p>
                      )}

                      {/* Chips row */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
                        {ad.category && (
                          <span style={{ fontSize: 11, padding: '2px 9px', borderRadius: 20, background: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0', fontWeight: 600 }}>
                            {ad.category}
                          </span>
                        )}
                        <span style={{ fontSize: 11, padding: '2px 9px', borderRadius: 20, background: '#f8fafc', color: '#64748b', border: '1px solid #e5e7eb' }}>
                          Submitted {new Date(ad.created_at).toLocaleDateString('en-US', { dateStyle: 'medium' })}
                        </span>
                        {ad.amount_lkr && (
                          <span style={{ fontSize: 11, padding: '2px 9px', borderRadius: 20, background: '#fffbeb', color: '#b45309', border: '1px solid #fde68a', fontWeight: 600 }}>
                            Rs {Number(ad.amount_lkr).toLocaleString()} paid
                          </span>
                        )}
                      </div>

                      {/* Expiry */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: ad.link ? 8 : 0, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 12, color: '#374151', fontWeight: 600 }}>Expires:</span>
                        {ad.expires_at ? (
                          <ExpiryCountdown expiresAt={ad.expires_at} />
                        ) : isPending ? (
                          <span style={{ fontSize: 12, color: '#9ca3af', fontStyle: 'italic' }}>Set after admin approval</span>
                        ) : isActive ? (
                          <span style={{ fontSize: 12, color: '#9ca3af', fontStyle: 'italic' }}>No expiry set</span>
                        ) : (
                          <span style={{ fontSize: 12, color: '#9ca3af' }}>—</span>
                        )}
                      </div>

                      {/* Destination link */}
                      {ad.link && (
                        <a
                          href={ad.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#3b82f6', textDecoration: 'none', fontWeight: 600 }}
                        >
                          <ExternalLink style={{ width: 11, height: 11 }} />
                          {ad.link.length > 55 ? ad.link.slice(0, 55) + '…' : ad.link}
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Alert strips */}
                  {isRejected && (
                    <div style={{ margin: '0 18px 16px', padding: '10px 14px', background: '#fef2f2', borderRadius: 10, border: '1px solid #fecaca', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <XCircle style={{ width: 14, height: 14, color: '#dc2626', flexShrink: 0 }} />
                      <p style={{ fontSize: 12, color: '#991b1b', margin: 0 }}>
                        Your ad was rejected. Please contact support or submit a new ad.
                      </p>
                    </div>
                  )}
                  {isPending && !ad.slip_url && (
                    <div style={{ margin: '0 18px 16px', padding: '10px 14px', background: '#fffbeb', borderRadius: 10, border: '1px solid #fde68a', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <AlertCircle style={{ width: 14, height: 14, color: '#d97706', flexShrink: 0 }} />
                      <p style={{ fontSize: 12, color: '#92400e', margin: 0 }}>
                        Payment receipt not attached — please complete your payment to proceed.
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

      </div>

      <Footer />
    </div>
  );
}
