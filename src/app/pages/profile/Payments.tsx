'use client'

import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../lib/apiClient';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  ArrowDownLeft, ArrowUpRight, Filter, Download, CheckCircle,
  Clock, XCircle, FileText, Loader2, AlertCircle, RefreshCw,
} from 'lucide-react';

type PaymentRow = {
  id: string;
  amount_lkr: number;
  payment_method: string | null;
  payment_ref: string | null;
  status: 'pending_verification' | 'pending' | 'completed' | 'failed';
  slip_url: string | null;
  created_at: string;
  listing_title: string | null;
  listing_category: string | null;
  package_name: string | null;
  duration_days: number | null;
};

const STATUS_META: Record<string, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  completed:            { label: 'Completed',           color: '#059669', bg: '#ecfdf5', icon: <CheckCircle className="h-3 w-3" /> },
  pending_verification: { label: 'Pending Verification', color: '#d97706', bg: '#fffbeb', icon: <Clock className="h-3 w-3" /> },
  pending:              { label: 'Pending',              color: '#d97706', bg: '#fffbeb', icon: <Clock className="h-3 w-3" /> },
  failed:               { label: 'Failed',               color: '#dc2626', bg: '#fef2f2', icon: <XCircle className="h-3 w-3" /> },
};

function StatusBadge({ status }: { status: string }) {
  const m = STATUS_META[status] ?? STATUS_META.pending;
  return (
    <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-semibold"
      style={{ color: m.color, background: m.bg }}>
      {m.icon} {m.label}
    </span>
  );
}

function getDescription(p: PaymentRow) {
  if (p.listing_title) return `Listing: ${p.listing_title}`;
  if (p.package_name)  return `Ad Package: ${p.package_name}${p.duration_days ? ` (${p.duration_days} days)` : ''}`;
  return 'Payment';
}

function downloadReceipt(p: PaymentRow) {
  const statusMeta   = STATUS_META[p.status] ?? STATUS_META.pending;
  const isSuccess    = p.status === 'completed';
  const isPending    = p.status === 'pending' || p.status === 'pending_verification';
  const isFailed     = p.status === 'failed';
  const description  = getDescription(p);
  const dateStr      = new Date(p.created_at).toLocaleDateString('en-LK', { year: 'numeric', month: 'long', day: 'numeric' });
  const timeStr      = new Date(p.created_at).toLocaleTimeString('en-LK', { hour: '2-digit', minute: '2-digit' });
  const ref          = p.payment_ref ?? p.id.slice(0, 12).toUpperCase();

  /* ── Status-specific design tokens ── */
  const theme = isSuccess
    ? { primary: '#059669', light: '#ecfdf5', border: '#a7f3d0', stamp: '#10b981', stampText: 'PAYMENT CONFIRMED', stampBg: 'rgba(16,185,129,0.08)', watermark: '✓' }
    : isPending
    ? { primary: '#d97706', light: '#fffbeb', border: '#fde68a', stamp: '#f59e0b', stampText: 'AWAITING VERIFICATION', stampBg: 'rgba(245,158,11,0.08)', watermark: '⏳' }
    : { primary: '#dc2626', light: '#fef2f2', border: '#fecaca', stamp: '#ef4444', stampText: 'PAYMENT REJECTED', stampBg: 'rgba(239,68,68,0.08)', watermark: '✕' };

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<title>Receipt ${ref} — SLbooking</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family:'Inter',Arial,sans-serif; background:#f8fafc; display:flex; justify-content:center; align-items:flex-start; min-height:100vh; padding:32px 16px; }
  .card { background:#fff; border-radius:24px; width:560px; box-shadow:0 20px 60px rgba(0,0,0,0.12); overflow:hidden; position:relative; }
  .header { background:linear-gradient(135deg,${theme.primary},${theme.primary}cc); padding:32px 36px 28px; text-align:center; position:relative; }
  .header-logo { color:#fff; font-size:28px; font-weight:800; letter-spacing:-0.5px; margin-bottom:4px; }
  .header-sub { color:rgba(255,255,255,0.75); font-size:13px; font-weight:500; }
  .watermark { position:absolute; right:24px; top:50%; transform:translateY(-50%); font-size:80px; opacity:0.18; color:#fff; line-height:1; }
  .stamp-bar { background:${theme.stampBg}; border-top:2px dashed ${theme.stamp}; border-bottom:2px dashed ${theme.stamp}; padding:10px 36px; text-align:center; }
  .stamp-text { color:${theme.stamp}; font-size:13px; font-weight:800; letter-spacing:0.12em; text-transform:uppercase; }
  .body { padding:32px 36px; }
  .ref-row { display:flex; justify-content:space-between; align-items:center; margin-bottom:24px; padding-bottom:20px; border-bottom:1px solid #f1f5f9; }
  .ref-label { font-size:11px; color:#94a3b8; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:4px; }
  .ref-value { font-size:14px; font-weight:700; color:#0f172a; font-family:monospace; }
  .row { display:flex; justify-content:space-between; align-items:center; padding:12px 0; border-bottom:1px solid #f8fafc; }
  .row:last-of-type { border-bottom:none; }
  .row-label { font-size:13px; color:#64748b; font-weight:500; }
  .row-value { font-size:13px; color:#0f172a; font-weight:600; text-align:right; max-width:280px; }
  .amount-box { margin:20px 0; background:${theme.light}; border:2px solid ${theme.border}; border-radius:16px; padding:20px 24px; display:flex; justify-content:space-between; align-items:center; }
  .amount-label { font-size:13px; color:${theme.primary}; font-weight:600; }
  .amount-value { font-size:32px; font-weight:800; color:${theme.primary}; }
  .status-pill { display:inline-flex; align-items:center; gap:6px; padding:6px 14px; background:${theme.light}; border:1.5px solid ${theme.border}; border-radius:20px; }
  .status-dot { width:8px; height:8px; background:${theme.stamp}; border-radius:50%; }
  .status-text { font-size:12px; font-weight:700; color:${theme.primary}; text-transform:uppercase; letter-spacing:0.05em; }
  .footer { padding:20px 36px 24px; text-align:center; border-top:1px solid #f1f5f9; }
  .footer-text { font-size:11px; color:#94a3b8; line-height:1.7; }
  .footer-brand { font-weight:700; color:#0f172a; font-size:12px; margin-bottom:4px; }
  .corner-badge { position:absolute; top:0; left:0; width:0; height:0; border-style:solid; border-width:56px 56px 0 0; border-color:rgba(255,255,255,0.15) transparent transparent transparent; }
  @media print { body { background:#fff; padding:0; } .card { box-shadow:none; width:100%; } }
</style>
</head>
<body>
<div class="card">
  <div class="corner-badge"></div>
  <div class="header">
    <div class="watermark">${theme.watermark}</div>
    <div class="header-logo">SLbooking</div>
    <div class="header-sub">Official Payment Receipt</div>
  </div>
  <div class="stamp-bar"><span class="stamp-text">${theme.stampText}</span></div>
  <div class="body">
    <div class="ref-row">
      <div><div class="ref-label">Transaction Reference</div><div class="ref-value">${ref}</div></div>
      <div class="status-pill"><div class="status-dot"></div><span class="status-text">${statusMeta.label}</span></div>
    </div>
    <div class="amount-box">
      <span class="amount-label">Amount Paid</span>
      <span class="amount-value">Rs ${Number(p.amount_lkr).toLocaleString()}</span>
    </div>
    <div class="row"><span class="row-label">Description</span><span class="row-value">${description}</span></div>
    <div class="row"><span class="row-label">Payment Method</span><span class="row-value">${p.payment_method ? p.payment_method.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase()) : 'Bank Transfer'}</span></div>
    <div class="row"><span class="row-label">Date</span><span class="row-value">${dateStr}</span></div>
    <div class="row"><span class="row-label">Time</span><span class="row-value">${timeStr}</span></div>
    ${p.listing_category ? `<div class="row"><span class="row-label">Category</span><span class="row-value">${p.listing_category.charAt(0).toUpperCase()+p.listing_category.slice(1)}</span></div>` : ''}
    ${isPending ? `<div style="margin-top:16px;padding:12px 14px;background:#fffbeb;border:1px solid #fde68a;border-radius:10px;font-size:12px;color:#92400e;">
      <strong>Note:</strong> This receipt is pending admin verification. Payment will be confirmed within 48 hours.
    </div>` : ''}
    ${isFailed ? `<div style="margin-top:16px;padding:12px 14px;background:#fef2f2;border:1px solid #fecaca;border-radius:10px;font-size:12px;color:#991b1b;">
      <strong>Note:</strong> This payment was not verified. Please contact support for assistance.
    </div>` : ''}
  </div>
  <div class="footer">
    <div class="footer-brand">SLbooking (Pvt) Ltd</div>
    <div class="footer-text">
      This is an official receipt generated by SLbooking.<br/>
      For support: slbooking.lk@gmail.com · +94 74 233 0023<br/>
      Generated: ${new Date().toLocaleString('en-LK')}
    </div>
  </div>
</div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html' });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement('a'), { href: url, download: `SLbooking-Receipt-${ref}.html` });
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function Payments() {
  const { isLoggedIn, isReady } = useAuth();
  const router = useRouter();
  const [payments, setPayments]   = useState<PaymentRow[]>([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState<string | null>(null);
  const [filter, setFilter]       = useState('all');

  useEffect(() => {
    if (isReady && !isLoggedIn) router.push('/login');
  }, [isReady, isLoggedIn, router]);

  const loadPayments = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<{ data: PaymentRow[] }>('/api/payments');
      setPayments(res.data ?? []);
    } catch {
      setError('Failed to load transactions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (isLoggedIn) void loadPayments(); }, [isLoggedIn]);

  const filtered = filter === 'all'
    ? payments
    : payments.filter(p => {
        if (filter === 'pending') return p.status === 'pending' || p.status === 'pending_verification';
        return p.status === filter;
      });

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header banner */}
        <div className="relative mb-10 overflow-hidden rounded-3xl p-8"
          style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%)' }}>
          <div className="absolute inset-0 opacity-10"
            style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="text-white">
              <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
                <FileText className="h-10 w-10" />
                Transaction History
              </h1>
              <p className="text-white/90 text-lg">View and download all your payment receipts</p>
            </div>
            <button
              onClick={loadPayments}
              className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-xl transition-all text-sm font-semibold"
            >
              <RefreshCw className="h-4 w-4" /> Refresh
            </button>
          </div>
        </div>

        <div className="bg-white border border-border rounded-3xl shadow-xl overflow-hidden">
          {/* Toolbar */}
          <div className="px-8 py-6 border-b border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-foreground">All Transactions</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {loading ? 'Loading…' : `${filtered.length} transaction${filtered.length !== 1 ? 's' : ''} found`}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Filter className="h-5 w-5 text-muted-foreground" />
              <select
                value={filter}
                onChange={e => setFilter(e.target.value)}
                className="text-sm border-2 border-border rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-white font-medium transition-all"
              >
                <option value="all">All Transactions</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending / Awaiting</option>
                <option value="failed">Failed</option>
              </select>
            </div>
          </div>

          {/* Body */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <Loader2 className="h-10 w-10 text-primary animate-spin" />
              <p className="text-muted-foreground">Loading your transactions…</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <AlertCircle className="h-12 w-12 text-red-400" />
              <p className="text-red-600 font-semibold">{error}</p>
              <button onClick={loadPayments} className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-semibold">
                Try Again
              </button>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filtered.map((p, idx) => {
                const description = getDescription(p);
                const isDebit     = true;
                return (
                  <div
                    key={p.id}
                    className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-6 hover:bg-gradient-to-r hover:from-primary/5 hover:to-transparent transition-all group"
                    style={{ animationDelay: `${idx * 40}ms` }}
                  >
                    {/* Icon */}
                    <div className={`p-3.5 rounded-2xl flex-shrink-0 shadow-sm group-hover:scale-110 transition-transform ${
                      p.status === 'completed'
                        ? 'bg-gradient-to-br from-green-50 to-green-100'
                        : p.status === 'failed'
                        ? 'bg-gradient-to-br from-red-50 to-red-100'
                        : 'bg-gradient-to-br from-amber-50 to-amber-100'
                    }`}>
                      {p.status === 'completed'
                        ? <ArrowDownLeft className="h-5 w-5 text-green-600" />
                        : p.status === 'failed'
                        ? <ArrowUpRight className="h-5 w-5 text-red-500" />
                        : <Clock className="h-5 w-5 text-amber-500" />
                      }
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-foreground text-base mb-1 truncate">{description}</p>
                      <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                        <span className="font-mono text-xs">{p.payment_ref ?? p.id.slice(0, 12).toUpperCase()}</span>
                        <span>•</span>
                        <span>{new Date(p.created_at).toLocaleDateString('en-LK', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        {p.payment_method && (
                          <>
                            <span>•</span>
                            <span className="capitalize">{p.payment_method.replace(/_/g, ' ')}</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Amount + status + action */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 w-full sm:w-auto">
                      <div className="text-left sm:text-right">
                        <p className={`text-2xl font-bold mb-1 ${
                          p.status === 'completed' ? 'text-green-600' : p.status === 'failed' ? 'text-red-500' : 'text-amber-600'
                        }`}>
                          Rs {Number(p.amount_lkr).toLocaleString()}
                        </p>
                        <StatusBadge status={p.status} />
                      </div>

                      <button
                        onClick={() => downloadReceipt(p)}
                        className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary to-accent text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200 text-sm font-semibold whitespace-nowrap"
                      >
                        <Download className="h-4 w-4" />
                        Receipt
                      </button>
                    </div>
                  </div>
                );
              })}

              {!loading && filtered.length === 0 && (
                <div className="text-center py-20">
                  <FileText className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
                  <p className="text-muted-foreground text-lg">No transactions found</p>
                  <p className="text-sm text-muted-foreground/60 mt-2">
                    {filter === 'all' ? 'Your payment history will appear here.' : 'Try changing the filter.'}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
