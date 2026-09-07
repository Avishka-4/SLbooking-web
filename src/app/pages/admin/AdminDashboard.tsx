'use client'

import React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState, useRef, useEffect, useCallback, useMemo, type ReactNode } from 'react';
import {
  Activity,
  ArrowLeft,
  Bell,
  Briefcase,
  Calendar,
  Car,
  CheckCircle,
  ChevronRight,
  Clock,
  CreditCard,
  DollarSign,
  ExternalLink,
  Eye,
  FileText,
  Film,
  GraduationCap,
  Home,
  ImagePlus,
  LayoutDashboard,
  ListChecks,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Megaphone,
  MessageSquare,
  MoreVertical,
  Phone,
  Search,
  Send,
  Shield,
  Star,
  Plus,
  Trash2,
  User,
  Users,
  Wrench,
  X,
  XCircle,
  ZoomIn,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAdmin } from '@/app/contexts/AdminContext';
import { api } from '@/app/lib/apiClient';
import { isListingVideo } from '@/app/lib/listingMedia';
import { toast } from 'sonner';
import logoImage from '@/imports/Green_and_White_Circle_Modern_Organic_Shop_Logo_(1).svg';
import AdminCreateListingModal from './AdminCreateListingModal';
import UsersSection from './UsersSection';

const CATEGORY_COLORS: Record<string, string> = {
  rental: '#34d399',
  rentals: '#34d399',
  vehicle: '#10b981',
  vehicles: '#10b981',
  tutoring: '#6ee7b7',
  lifestyle: '#a7f3d0',
  business: '#059669',
  land: '#22c55e',
  lands: '#22c55e',
  repair: '#f59e0b',
  other: '#9ca3af',
};

type TrafficPoint = { month: string; visits: number; bookings: number };
type RevenuePoint = { month: string; revenue: number };
type CategoryPoint = { name: string; value: number; color: string };
type ActivityItem = { id: string; message: string; time: string; icon: ReactNode; color: string };
type ConversationMessage = { id: number; from: 'user' | 'admin'; text: string; time: string };
type Conversation = {
  id: number;
  user: string;
  email: string;
  avatar: string;
  status: 'open' | 'pending' | 'resolved' | 'closed';
  lastMessage: string;
  time: string;
  unread: number;
  messages: ConversationMessage[];
};
function StatCard({
  icon, label, value, sub, gradient, loading = false,
}: {
  icon: ReactNode; label: string; value: string; sub?: string;
  gradient: string; loading?: boolean;
}) {
  return (
    <div style={{ background: gradient, borderRadius: 20, padding: '22px 24px', position: 'relative', overflow: 'hidden', boxShadow: '0 8px 28px rgba(0,0,0,0.12)', minHeight: 130 }}>
      {/* Decorative orbs */}
      <div style={{ position: 'absolute', top: -24, right: -24, width: 88, height: 88, background: 'rgba(255,255,255,0.12)', borderRadius: '50%', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: -16, right: 20, width: 56, height: 56, background: 'rgba(255,255,255,0.07)', borderRadius: '50%', pointerEvents: 'none' }} />

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{ width: 42, height: 42, borderRadius: 14, background: 'rgba(255,255,255,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
          {icon}
        </div>
        {sub && (
          <span style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.85)', background: 'rgba(255,255,255,0.18)', padding: '3px 10px', borderRadius: 20, letterSpacing: '0.03em' }}>
            {sub}
          </span>
        )}
      </div>

      {loading ? (
        <div style={{ height: 32, width: 80, background: 'rgba(255,255,255,0.2)', borderRadius: 8, marginBottom: 6, animation: 'pulse 1.5s ease-in-out infinite' }} />
      ) : (
        <p style={{ fontSize: 30, fontWeight: 800, color: '#fff', margin: '0 0 4px', letterSpacing: '-0.02em', lineHeight: 1.1 }}>{value}</p>
      )}
      <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)', margin: 0, fontWeight: 500 }}>{label}</p>
    </div>
  );
}

function OverviewSection({
  stats, statsLoading, trafficData, revenueData, categoryData, recentActivity,
}: {
  stats: { total_users: number; total_listings: number; active_listings: number; total_revenue_lkr: number; pending_payments: number } | null;
  statsLoading: boolean;
  trafficData: TrafficPoint[];
  revenueData: RevenuePoint[];
  categoryData: CategoryPoint[];
  recentActivity: ActivityItem[];
}) {
  const now = new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' });

  const fmtRevenue = (n: number) =>
    n >= 1_000_000 ? `Rs ${(n / 1_000_000).toFixed(1)}M` :
    n >= 1_000     ? `Rs ${(n / 1_000).toFixed(0)}K` :
    `Rs ${n.toLocaleString()}`;

  /* ── Chart empty state ── */
  const noTraffic = trafficData.every(d => d.visits === 0 && d.bookings === 0);
  const noRevenue = revenueData.length === 0 || revenueData.every(d => d.revenue === 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 style={{ fontWeight: 800, fontSize: '1.6rem', color: '#0f172a', margin: 0 }}>Platform Overview</h2>
          <p style={{ color: '#64748b', fontSize: 14, marginTop: 4 }}>Live analytics from your Supabase database</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', border: '1px solid #d1fae5', borderRadius: 12, padding: '8px 14px', fontSize: 13, color: '#374151' }}>
          <Calendar className="h-4 w-4 text-emerald-500" />
          <span style={{ fontWeight: 600 }}>{now}</span>
        </div>
      </div>

      {/* ── Primary KPI strip ─────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
        <StatCard
          icon={<Users className="h-5 w-5" />}
          label="Total Users"
          value={stats ? stats.total_users.toLocaleString() : '0'}
          sub="registered"
          gradient="linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)"
          loading={statsLoading}
        />
        <StatCard
          icon={<ListChecks className="h-5 w-5" />}
          label="Active Listings"
          value={stats ? stats.active_listings.toLocaleString() : '0'}
          sub="live now"
          gradient="linear-gradient(135deg, #059669 0%, #10b981 100%)"
          loading={statsLoading}
        />
        <StatCard
          icon={<CheckCircle className="h-5 w-5" />}
          label="Total Listings"
          value={stats ? stats.total_listings.toLocaleString() : '0'}
          sub="all time"
          gradient="linear-gradient(135deg, #0891b2 0%, #06b6d4 100%)"
          loading={statsLoading}
        />
        <StatCard
          icon={<DollarSign className="h-5 w-5" />}
          label="Total Revenue"
          value={stats ? fmtRevenue(stats.total_revenue_lkr) : 'Rs 0'}
          sub="completed"
          gradient="linear-gradient(135deg, #047857 0%, #065f46 100%)"
          loading={statsLoading}
        />
        <StatCard
          icon={<Clock className="h-5 w-5" />}
          label="Pending Payments"
          value={stats ? String(stats.pending_payments) : '0'}
          sub={stats?.pending_payments ? 'needs review' : 'all clear'}
          gradient={stats?.pending_payments ? 'linear-gradient(135deg, #b45309 0%, #d97706 100%)' : 'linear-gradient(135deg, #6b7280 0%, #9ca3af 100%)'}
          loading={statsLoading}
        />
      </div>

      {/* ── Charts row ────────────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

        {/* Traffic & Listings chart */}
        <div style={{ background: '#fff', borderRadius: 24, padding: '24px 24px 16px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
            <div>
              <p style={{ fontWeight: 700, fontSize: 15, color: '#0f172a', margin: 0 }}>Traffic & Listings</p>
              <p style={{ fontSize: 12, color: '#94a3b8', margin: '3px 0 0' }}>New registrations · last 6 months</p>
            </div>
            <div style={{ display: 'flex', gap: 14, fontSize: 11 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#64748b' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />Visits
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#64748b' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#6366f1', display: 'inline-block' }} />Listings
              </span>
            </div>
          </div>

          {noTraffic ? (
            <div style={{ height: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', gap: 8 }}>
              <Activity style={{ width: 32, height: 32, opacity: 0.3 }} />
              <p style={{ fontSize: 13, margin: 0 }}>No activity in the last 6 months yet</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={trafficData} margin={{ top: 8, right: 4, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="gVisit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#10b981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gBook" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12, boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}
                  cursor={{ stroke: '#10b981', strokeWidth: 1, strokeDasharray: '4 4' }}
                />
                <Area type="monotone" dataKey="visits"   stroke="#10b981" strokeWidth={2.5} fill="url(#gVisit)"  name="Visits" dot={{ r: 3, fill: '#10b981' }} activeDot={{ r: 5 }} />
                <Area type="monotone" dataKey="bookings" stroke="#6366f1" strokeWidth={2.5} fill="url(#gBook)"   name="Listings" dot={{ r: 3, fill: '#6366f1' }} activeDot={{ r: 5 }} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Revenue chart */}
        <div style={{ background: '#fff', borderRadius: 24, padding: '24px 24px 16px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }}>
          <div style={{ marginBottom: 4 }}>
            <p style={{ fontWeight: 700, fontSize: 15, color: '#0f172a', margin: 0 }}>Monthly Revenue</p>
            <p style={{ fontSize: 12, color: '#94a3b8', margin: '3px 0 0' }}>Completed payments (Rs) — from Supabase</p>
          </div>

          {noRevenue ? (
            <div style={{ height: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', gap: 8 }}>
              <DollarSign style={{ width: 32, height: 32, opacity: 0.3 }} />
              <p style={{ fontSize: 13, margin: 0 }}>No completed payments recorded yet</p>
              <p style={{ fontSize: 11, margin: 0, color: '#cbd5e1' }}>Revenue appears once payments are marked completed</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={revenueData} barSize={28} margin={{ top: 8, right: 4, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
                  formatter={(v: number) => [`Rs ${v.toLocaleString()}`, 'Revenue']}
                  cursor={{ fill: '#f0fdf4' }}
                />
                <Bar dataKey="revenue" radius={[8, 8, 0, 0]}>
                  {revenueData.map((_, i) => (
                    <Cell key={`rev-${i}`} fill={i === revenueData.length - 1 ? '#10b981' : '#bbf7d0'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* ── Category + Activity row ───────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 20 }}>

        {/* Category donut */}
        <div style={{ background: '#fff', borderRadius: 24, padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }}>
          <p style={{ fontWeight: 700, fontSize: 15, color: '#0f172a', margin: '0 0 4px' }}>Listings by Category</p>
          <p style={{ fontSize: 12, color: '#94a3b8', margin: '0 0 16px' }}>Category distribution</p>

          {categoryData.length === 0 ? (
            <div style={{ height: 160, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', gap: 8 }}>
              <ListChecks style={{ width: 28, height: 28, opacity: 0.3 }} />
              <p style={{ fontSize: 13, margin: 0 }}>No listings yet</p>
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie data={categoryData} cx="50%" cy="50%" innerRadius={40} outerRadius={68} dataKey="value" paddingAngle={3} strokeWidth={0}>
                    {categoryData.map((_, i) => <Cell key={`cat-${i}`} fill={categoryData[i].color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                {categoryData.map(cat => (
                  <div key={cat.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 10, height: 10, borderRadius: 3, background: cat.color, flexShrink: 0 }} />
                      <span style={{ fontSize: 12, color: '#475569' }}>{cat.name}</span>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>{cat.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Recent activity */}
        <div style={{ background: '#fff', borderRadius: 24, padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <p style={{ fontWeight: 700, fontSize: 15, color: '#0f172a', margin: '0 0 4px' }}>Recent Activity</p>
          <p style={{ fontSize: 12, color: '#94a3b8', margin: '0 0 16px' }}>Latest users and listings from Supabase</p>

          {recentActivity.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px 0', color: '#94a3b8', gap: 8 }}>
              <Activity style={{ width: 28, height: 28, opacity: 0.3 }} />
              <p style={{ fontSize: 13, margin: 0 }}>No recent activity yet</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, maxHeight: 320, overflowY: 'auto' }}>
              {recentActivity.map((item) => (
                <div
                  key={item.id}
                  style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 14, transition: 'background 0.15s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  <div style={{ width: 36, height: 36, borderRadius: 12, background: `${item.color}20`, color: item.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {item.icon}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 13, color: '#1e293b', margin: 0, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.message}</p>
                  </div>
                  <span style={{ fontSize: 11, color: '#94a3b8', whiteSpace: 'nowrap', flexShrink: 0 }}>{item.time}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ContactSection({ autoSearch, onAutoSearchDone }: { autoSearch?: string; onAutoSearchDone?: () => void }) {
  const { admin } = useAdmin();

  /* ── Types (identical to Messages.tsx) ── */
  type ConvRow = {
    id: string; listing_id: string | null; listing_title: string | null;
    listing_category: string | null; other_user_id: string;
    other_user_name: string; other_user_avatar: string | null;
    last_message: string | null; unread_count: number; last_message_at: string | null;
  };
  type MsgRow = {
    id: string; conversation_id: string; sender_id: string; body: string;
    attachment_url: string | null; read_at: string | null; created_at: string;
    sender_name?: string | null; sender_avatar?: string | null;
  };
  type UserResult = { id: string; name: string; email?: string; avatar_url: string | null };

  /* ── State ── */
  const [conversations, setConversations]     = useState<ConvRow[]>([]);
  const [selectedConvId, setSelectedConvId]   = useState<string | null>(null);
  const [messages, setMessages]               = useState<MsgRow[]>([]);
  const [newMessage, setNewMessage]           = useState('');
  const [showMobileList, setShowMobileList]   = useState(true);
  const [loadingConvs, setLoadingConvs]       = useState(true);
  const [loadingMsgs, setLoadingMsgs]         = useState(false);
  const [sending, setSending]                 = useState(false);
  const [uploading, setUploading]             = useState(false);
  const [searchQ, setSearchQ]                 = useState('');
  const [peopleResults, setPeopleResults]     = useState<UserResult[]>([]);
  const [peopleLoading, setPeopleLoading]     = useState(false);
  const [startingWith, setStartingWith]       = useState<string | null>(null);
  const [lightbox, setLightbox]               = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollRef        = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastAtRef      = useRef<string | null>(null);
  const searchTimer    = useRef<ReturnType<typeof setTimeout> | null>(null);
  const textareaRef    = useRef<HTMLTextAreaElement>(null);

  /* ── Avatar (identical to Messages.tsx) ── */
  const AV_COLORS = ['#4f46e5','#7c3aed','#db2777','#0891b2','#059669','#d97706'];
  function Avatar({ name, url, px, index = 0 }: { name: string; url?: string | null; px: number; index?: number }) {
    const st: React.CSSProperties = { width: px, height: px, borderRadius: '50%', flexShrink: 0 };
    if (url) return <img src={url} alt={name} style={{ ...st, objectFit: 'cover' }} />;
    return (
      <div style={{ ...st, background: AV_COLORS[index % AV_COLORS.length], display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: Math.round(px * 0.36) }}>
        {name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()}
      </div>
    );
  }

  /* ── Time helpers (identical to Messages.tsx) ── */
  function listTime(iso: string | null | undefined) {
    if (!iso) return '';
    const d = new Date(iso), diff = Date.now() - d.getTime();
    if (diff < 86_400_000) return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    if (diff < 172_800_000) return 'Yesterday';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
  function msgTime(iso: string | null | undefined) {
    if (!iso) return '';
    const d = new Date(iso);
    const time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    if (d.toDateString() === new Date().toDateString()) return `Today ${time}`;
    if (d.toDateString() === new Date(Date.now() - 86_400_000).toDateString()) return `Yesterday ${time}`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' · ' + time;
  }
  function dateLabel(iso: string) {
    return new Date(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  }

  /* ── Data fetching (same logic as Messages.tsx) ── */
  const loadConversations = useCallback(async () => {
    try {
      const res = await api.get<{ data: ConvRow[] }>('/api/conversations');
      setConversations(res.data);
    } catch {/* silent */} finally { setLoadingConvs(false); }
  }, []);

  const stopPolling = useCallback(() => {
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
  }, []);

  const openConversation = useCallback(async (convId: string) => {
    stopPolling(); setLoadingMsgs(true); setMessages([]); lastAtRef.current = null;
    try {
      const res = await api.get<{ data: MsgRow[] }>(`/api/conversations/${convId}/messages`);
      setMessages(res.data);
      if (res.data.length) lastAtRef.current = res.data[res.data.length - 1].created_at;
    } catch {/* silent */} finally { setLoadingMsgs(false); }

    pollRef.current = setInterval(async () => {
      try {
        const since = lastAtRef.current;
        const url = since
          ? `/api/conversations/${convId}/messages?since=${encodeURIComponent(since)}`
          : `/api/conversations/${convId}/messages`;
        const res = await api.get<{ data: MsgRow[] }>(url);
        if (res.data.length) {
          setMessages(prev => {
            const ids = new Set(prev.map(m => m.id));
            const fresh = res.data.filter(m => !ids.has(m.id));
            if (!fresh.length) return prev;
            lastAtRef.current = fresh[fresh.length - 1].created_at;
            setConversations(pc => pc.map(c => c.id === convId
              ? { ...c, last_message: fresh[fresh.length - 1].body, last_message_at: fresh[fresh.length - 1].created_at }
              : c,
            ));
            return [...prev, ...fresh];
          });
        }
      } catch {/* retry */}
    }, 4000);
  }, [stopPolling]);

  useEffect(() => () => stopPolling(), [stopPolling]);
  useEffect(() => { loadConversations(); }, [loadConversations]);
  useEffect(() => {
    if (selectedConvId) {
      openConversation(selectedConvId);
      setConversations(prev => prev.map(c => c.id === selectedConvId ? { ...c, unread_count: 0 } : c));
    }
  }, [selectedConvId, openConversation]);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  /* ── Search — uses admin user endpoint ── */
  const handleSearch = (q: string) => {
    setSearchQ(q);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    if (q.trim().length < 2) { setPeopleResults([]); return; }
    searchTimer.current = setTimeout(async () => {
      setPeopleLoading(true);
      try {
        const res = await api.get<{ data: UserResult[] }>(
          `/api/admin/users?q=${encodeURIComponent(q.trim())}&limit=8`,
        );
        const existing = new Set(conversations.map(c => c.other_user_id));
        setPeopleResults((res.data ?? []).filter(u => !existing.has(u.id) && u.id !== admin?.id));
      } catch { setPeopleResults([]); } finally { setPeopleLoading(false); }
    }, 300);
  };

  useEffect(() => {
    if (autoSearch) {
      handleSearch(autoSearch);
      onAutoSearchDone?.();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoSearch]);

  const filteredConvs = searchQ.trim().length > 0
    ? conversations.filter(c =>
        c.other_user_name.toLowerCase().includes(searchQ.toLowerCase()) ||
        c.listing_title?.toLowerCase().includes(searchQ.toLowerCase()),
      )
    : conversations;
  const isSearching = searchQ.trim().length >= 2;

  const startChatWith = async (u: UserResult) => {
    setStartingWith(u.id);
    try {
      const conv = await api.post<{ id: string }>('/api/conversations', { other_user_id: u.id });
      await loadConversations();
      setSelectedConvId(conv.id); setShowMobileList(false); setSearchQ(''); setPeopleResults([]);
    } catch {/* silent */} finally { setStartingWith(null); }
  };

  /* ── Send text ── */
  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConvId || sending || !admin) return;
    const body = newMessage.trim();
    setNewMessage('');
    if (textareaRef.current) textareaRef.current.style.height = '24px';
    setSending(true);
    try {
      const msg = await api.post<MsgRow>(`/api/conversations/${selectedConvId}/messages`, { body });
      lastAtRef.current = msg.created_at;
      setMessages(prev => [...prev, msg]);
      setConversations(prev => prev.map(c => c.id === selectedConvId
        ? { ...c, last_message: body, last_message_at: msg.created_at } : c,
      ));
    } catch { setNewMessage(body); } finally { setSending(false); }
  };

  /* ── Image upload (identical to Messages.tsx) ── */
  const handleImageSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedConvId) return;
    e.target.value = '';
    if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
      toast.error('Only JPG and PNG images are allowed.'); return;
    }
    if (file.size > 10 * 1024 * 1024) { toast.error('Image too large — max 10 MB.'); return; }
    setUploading(true);
    try {
      const fd = new FormData(); fd.append('file', file);
      const res = await fetch('/api/upload/message', { method: 'POST', body: fd, credentials: 'include' });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((json as any)?.error?.message ?? `Upload failed (${res.status})`);
      const { public_url } = json as { public_url: string };
      const msg = await api.post<MsgRow>(`/api/conversations/${selectedConvId}/messages`, { body: '', attachment_url: public_url });
      lastAtRef.current = msg.created_at;
      setMessages(prev => [...prev, msg]);
      setConversations(prev => prev.map(c => c.id === selectedConvId
        ? { ...c, last_message: '📷 Image', last_message_at: msg.created_at } : c,
      ));
    } catch (err: any) {
      toast.error(err?.message ?? 'Image upload failed.');
    } finally { setUploading(false); }
  }, [selectedConvId]);

  const activeConv = conversations.find(c => c.id === selectedConvId);

  /* ── Render ── */
  return (
    <>
      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 p-4"
          onClick={() => setLightbox(null)}
        >
          <button
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white"
            onClick={() => setLightbox(null)}
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightbox} alt=""
            className="max-w-[90vw] max-h-[90vh] object-contain rounded-xl shadow-2xl"
            onClick={e => e.stopPropagation()}
          />
          <a
            href={lightbox} target="_blank" rel="noopener noreferrer"
            className="absolute bottom-6 px-4 py-2 bg-white/20 hover:bg-white/30 text-white text-sm rounded-full"
            onClick={e => e.stopPropagation()}
          >
            Open full size ↗
          </a>
        </div>
      )}

      {/* ── Messaging shell — identical layout to Messages.tsx ── */}
      <div
        className="flex w-full rounded-2xl overflow-hidden shadow-xl border border-gray-200 bg-white"
        style={{ height: 'calc(100vh - 196px)' }}
      >
        {/* ══ LEFT PANEL ══ */}
        <div
          className={selectedConvId && !showMobileList ? 'hidden md:flex' : 'flex'}
          style={{ width: 300, minWidth: 300, flexShrink: 0, flexDirection: 'column', borderRight: '1px solid #e5e7eb', background: '#ffffff' }}
        >
          {/* Header */}
          <div style={{ padding: '18px 16px 12px', borderBottom: '1px solid #f0f0f0' }}>
            <p style={{ fontWeight: 700, fontSize: 16, color: '#111827', marginBottom: 12 }}>Messages</p>
            <div style={{ position: 'relative' }}>
              <Search style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 15, height: 15, color: '#9ca3af' }} />
              <input
                type="text"
                placeholder="Search or find by name…"
                value={searchQ}
                onChange={e => handleSearch(e.target.value)}
                style={{ width: '100%', paddingLeft: 32, paddingRight: searchQ ? 32 : 12, paddingTop: 9, paddingBottom: 9, background: '#f3f4f6', border: 'none', borderRadius: 10, fontSize: 13, color: '#111827', outline: 'none', boxSizing: 'border-box' }}
              />
              {peopleLoading && (
                <Loader2 style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', width: 14, height: 14, color: '#9ca3af', animation: 'spin 1s linear infinite' }} />
              )}
              {searchQ && !peopleLoading && (
                <button
                  onClick={() => { setSearchQ(''); setPeopleResults([]); }}
                  style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', display: 'flex' }}
                >
                  <X style={{ width: 14, height: 14 }} />
                </button>
              )}
            </div>
          </div>

          {/* Conversation list */}
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {loadingConvs ? (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', paddingTop: 60 }}>
                <Loader2 className="animate-spin" style={{ width: 24, height: 24, color: '#9ca3af' }} />
              </div>
            ) : (
              <>
                {isSearching && filteredConvs.length > 0 && (
                  <p style={{ padding: '12px 16px 4px', fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9ca3af' }}>Conversations</p>
                )}

                {filteredConvs.map((conv, i) => {
                  const active = selectedConvId === conv.id;
                  return (
                    <button
                      key={conv.id}
                      onClick={() => { setSelectedConvId(conv.id); setShowMobileList(false); }}
                      style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', textAlign: 'left', cursor: 'pointer', border: 'none', borderLeft: active ? '3px solid #10b981' : '3px solid transparent', background: active ? '#f0fdf4' : 'transparent', transition: 'background 0.15s', borderBottom: '1px solid #f9fafb' }}
                      onMouseEnter={e => { if (!active) (e.currentTarget as HTMLButtonElement).style.background = '#f9fafb'; }}
                      onMouseLeave={e => { if (!active) (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
                    >
                      <Avatar name={conv.other_user_name} url={conv.other_user_avatar} px={42} index={i} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                          <span style={{ fontWeight: 600, fontSize: 14, color: '#111827', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 140 }}>{conv.other_user_name || 'Unknown'}</span>
                          <span style={{ fontSize: 11, color: '#9ca3af', flexShrink: 0 }}>{listTime(conv.last_message_at)}</span>
                        </div>
                        <p style={{ fontSize: 12, color: conv.unread_count > 0 ? '#111827' : '#6b7280', fontWeight: conv.unread_count > 0 ? 600 : 400, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 2 }}>
                          {conv.last_message ?? 'No messages yet'}
                        </p>
                      </div>
                      {conv.unread_count > 0 && (
                        <span style={{ width: 20, height: 20, background: '#10b981', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 10, fontWeight: 700, flexShrink: 0 }}>
                          {conv.unread_count}
                        </span>
                      )}
                    </button>
                  );
                })}

                {/* New people from search */}
                {isSearching && peopleResults.length > 0 && (
                  <>
                    <p style={{ padding: '14px 16px 4px', fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9ca3af' }}>Start a chat</p>
                    {peopleResults.map((u, i) => (
                      <button
                        key={u.id}
                        onClick={() => startChatWith(u)}
                        disabled={startingWith === u.id}
                        style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', textAlign: 'left', cursor: 'pointer', border: 'none', borderLeft: '3px solid transparent', background: 'transparent', borderBottom: '1px solid #f9fafb' }}
                        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = '#f0fdf4'; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
                      >
                        <Avatar name={u.name} url={u.avatar_url} px={42} index={filteredConvs.length + i} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontWeight: 600, fontSize: 14, color: '#111827', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.name}</p>
                          {u.email && <p style={{ fontSize: 12, color: '#6b7280', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.email}</p>}
                        </div>
                        <span style={{ fontSize: 12, color: '#10b981', fontWeight: 600, flexShrink: 0 }}>
                          {startingWith === u.id
                            ? <Loader2 className="animate-spin" style={{ width: 14, height: 14 }} />
                            : 'Message →'}
                        </span>
                      </button>
                    ))}
                  </>
                )}

                {filteredConvs.length === 0 && (!isSearching || peopleResults.length === 0) && (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 24px', textAlign: 'center' }}>
                    <MessageSquare style={{ width: 36, height: 36, color: '#d1d5db', marginBottom: 12 }} />
                    <p style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 4 }}>
                      {isSearching ? `No results for "${searchQ}"` : 'No conversations yet'}
                    </p>
                    <p style={{ fontSize: 12, color: '#9ca3af' }}>
                      {isSearching ? 'Try a different name.' : 'Search a user above to start chatting.'}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* ══ RIGHT PANEL ══ */}
        {activeConv ? (
          <div
            className={showMobileList ? 'hidden md:flex' : 'flex'}
            style={{ flex: 1, minWidth: 0, flexDirection: 'column', background: '#f9fafb' }}
          >
            {/* Chat header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 20px', background: '#ffffff', borderBottom: '1px solid #e5e7eb', flexShrink: 0 }}>
              <button onClick={() => setShowMobileList(true)} className="md:hidden" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
                <ArrowLeft style={{ width: 20, height: 20, color: '#374151' }} />
              </button>
              <Avatar name={activeConv.other_user_name} url={activeConv.other_user_avatar} px={38} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontWeight: 700, fontSize: 15, color: '#111827' }}>{activeConv.other_user_name}</p>
                {activeConv.listing_title && (
                  <p style={{ fontSize: 11, color: '#6b7280' }}>Re: {activeConv.listing_title}</p>
                )}
              </div>
              <button style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, borderRadius: 8 }}>
                <MoreVertical style={{ width: 18, height: 18, color: '#9ca3af' }} />
              </button>
            </div>

            {/* Messages scroll area */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px 20px 8px' }}>
              {loadingMsgs ? (
                <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 60 }}>
                  <Loader2 className="animate-spin" style={{ width: 28, height: 28, color: '#9ca3af' }} />
                </div>
              ) : messages.length === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 12 }}>
                  <Avatar name={activeConv.other_user_name} url={activeConv.other_user_avatar} px={64} />
                  <p style={{ fontWeight: 700, fontSize: 16, color: '#111827' }}>{activeConv.other_user_name}</p>
                  <p style={{ fontSize: 13, color: '#6b7280' }}>Send a message to start chatting!</p>
                </div>
              ) : (
                (() => {
                  const groups: { label: string; msgs: MsgRow[] }[] = [];
                  for (const m of messages) {
                    const lbl = dateLabel(m.created_at);
                    if (!groups.length || groups[groups.length - 1].label !== lbl) groups.push({ label: lbl, msgs: [] });
                    groups[groups.length - 1].msgs.push(m);
                  }
                  return groups.map(({ label, msgs: gMsgs }) => (
                    <div key={label}>
                      {/* Date divider */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0 12px' }}>
                        <div style={{ flex: 1, height: 1, background: '#e5e7eb' }} />
                        <span style={{ fontSize: 11, color: '#9ca3af', fontWeight: 500, whiteSpace: 'nowrap' }}>{label}</span>
                        <div style={{ flex: 1, height: 1, background: '#e5e7eb' }} />
                      </div>

                      {gMsgs.map((msg, idx) => {
                        const isMe  = msg.sender_id === admin?.id;
                        const isImg = !!msg.attachment_url;
                        const nextSame = idx < gMsgs.length - 1 && gMsgs[idx + 1].sender_id === msg.sender_id;
                        const showTime = isImg || !nextSame;

                        return (
                          <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start', marginBottom: showTime ? 6 : 2 }}>
                            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, flexDirection: isMe ? 'row-reverse' : 'row' }}>
                              {!isMe && (
                                <div style={{ width: 28, flexShrink: 0 }}>
                                  {!nextSame && <Avatar name={activeConv.other_user_name} url={activeConv.other_user_avatar} px={28} />}
                                </div>
                              )}
                              {isImg ? (
                                <div
                                  onClick={() => setLightbox(msg.attachment_url!)}
                                  style={{ position: 'relative', cursor: 'zoom-in', borderRadius: 16, overflow: 'hidden', maxWidth: 260, boxShadow: '0 2px 8px rgba(0,0,0,0.12)' }}
                                >
                                  <img src={msg.attachment_url!} alt="" style={{ display: 'block', maxWidth: 260, maxHeight: 220, objectFit: 'cover' }} />
                                  <div
                                    style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s' }}
                                    onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background = 'rgba(0,0,0,0.2)'; }}
                                    onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = 'rgba(0,0,0,0)'; }}
                                  >
                                    <ZoomIn style={{ width: 22, height: 22, color: '#fff', opacity: 0, transition: 'opacity 0.2s' }}
                                      ref={el => { if (el) el.style.opacity = '0'; }}
                                    />
                                  </div>
                                </div>
                              ) : (
                                <div style={{
                                  padding: '10px 14px',
                                  borderRadius: isMe ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                                  background: isMe ? '#10b981' : '#ffffff',
                                  color: isMe ? '#ffffff' : '#111827',
                                  fontSize: 14, lineHeight: 1.5,
                                  boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                                  maxWidth: 340, wordBreak: 'break-word',
                                  border: isMe ? 'none' : '1px solid #e5e7eb',
                                }}>
                                  {msg.body}
                                </div>
                              )}
                            </div>
                            {showTime && (
                              <p style={{ fontSize: 10, color: '#9ca3af', marginTop: 3, paddingLeft: isMe ? 0 : 36, textAlign: isMe ? 'right' : 'left' }}>
                                {msgTime(msg.created_at)}
                                {isMe && msg.read_at && <span style={{ marginLeft: 4, color: '#10b981' }}>· Seen</span>}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ));
                })()
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input bar */}
            <div style={{ background: '#ffffff', borderTop: '1px solid #e5e7eb', padding: '12px 16px', flexShrink: 0 }}>
              <input
                id="admin-chat-img"
                type="file"
                accept="image/jpeg,image/jpg,image/png"
                className="sr-only"
                onChange={handleImageSelect}
                disabled={uploading}
              />
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, background: '#f3f4f6', borderRadius: 24, padding: '8px 8px 8px 14px' }}>
                <label
                  htmlFor="admin-chat-img"
                  title="Send image (JPG or PNG, max 10 MB)"
                  style={{ cursor: uploading ? 'not-allowed' : 'pointer', flexShrink: 0, display: 'flex', alignItems: 'center', marginBottom: 2, opacity: uploading ? 0.4 : 1, pointerEvents: uploading ? 'none' : 'auto' }}
                >
                  {uploading
                    ? <Loader2 className="animate-spin" style={{ width: 20, height: 20, color: '#9ca3af' }} />
                    : <ImagePlus style={{ width: 20, height: 20, color: '#6b7280' }} />}
                </label>
                <textarea
                  ref={textareaRef}
                  placeholder="Type a message…"
                  value={newMessage}
                  rows={1}
                  onChange={e => {
                    setNewMessage(e.target.value);
                    e.target.style.height = 'auto';
                    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
                  }}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void sendMessage(); } }}
                  style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', fontSize: 14, color: '#111827', resize: 'none', lineHeight: 1.5, minHeight: 24, maxHeight: 120, fontFamily: 'inherit' }}
                />
                <button
                  onClick={() => void sendMessage()}
                  disabled={!newMessage.trim() || sending}
                  style={{ flexShrink: 0, width: 36, height: 36, borderRadius: '50%', background: newMessage.trim() && !sending ? '#10b981' : '#d1d5db', border: 'none', cursor: newMessage.trim() && !sending ? 'pointer' : 'default', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s' }}
                >
                  {sending
                    ? <Loader2 className="animate-spin" style={{ width: 16, height: 16, color: '#fff' }} />
                    : <Send style={{ width: 16, height: 16, color: '#fff' }} />}
                </button>
              </div>
              <p style={{ fontSize: 10, color: '#d1d5db', textAlign: 'center', marginTop: 6 }}>
                Enter to send · Shift+Enter for new line · JPG / PNG only
              </p>
            </div>
          </div>
        ) : (
          <div
            className={`${showMobileList ? 'hidden md:flex' : 'flex'} flex-col items-center justify-center`}
            style={{ flex: 1, background: '#f9fafb' }}
          >
            <MessageSquare style={{ width: 48, height: 48, color: '#d1d5db', marginBottom: 16 }} />
            <p style={{ fontWeight: 600, fontSize: 16, color: '#374151', marginBottom: 6 }}>Your Messages</p>
            <p style={{ fontSize: 13, color: '#9ca3af', textAlign: 'center', maxWidth: 260 }}>
              Select a conversation or search for a user above to start chatting.
            </p>
          </div>
        )}
      </div>
    </>
  );
}


function MonitoringSection() {
  type ActivityItem = {
    id: string;
    type: 'payment' | 'listing' | 'signup';
    user_name: string;
    user_email: string;
    user_avatar: string | null;
    description: string;
    created_at: string;
    payment_id?: string;
    payment_amount?: number;
    payment_status?: string;
    payment_ref?: string;
    slip_url?: string;
    listing_category?: string | null;
  };

  const [activities, setActivities]         = useState<ActivityItem[]>([]);
  const [loading, setLoading]               = useState(true);
  const [selectedItem, setSelectedItem]     = useState<ActivityItem | null>(null);
  const [actionLoading, setActionLoading]   = useState(false);
  const [filter, setFilter]                 = useState<'all' | 'payment' | 'listing' | 'signup'>('all');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const AV_COLORS = ['#4f46e5','#7c3aed','#0891b2','#059669','#d97706','#db2777'];
  function AvatarSmall({ name, url, idx }: { name: string; url: string | null; idx: number }) {
    const sz = 38;
    const st: React.CSSProperties = { width: sz, height: sz, borderRadius: '50%', flexShrink: 0 };
    if (url) return <img src={url} alt={name} style={{ ...st, objectFit: 'cover' }} />;
    return (
      <div style={{ ...st, background: AV_COLORS[idx % AV_COLORS.length], display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 14 }}>
        {name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()}
      </div>
    );
  }

  const load = async () => {
    try {
      const res = await api.get<{ data: ActivityItem[] }>('/api/admin/activity?limit=60');
      const items = res.data ?? [];
      setActivities(items);
      if (!selectedItem && items.length) setSelectedItem(items[0]);
    } catch { /* silent */ } finally { setLoading(false); }
  };

  useEffect(() => {
    void load();
    intervalRef.current = setInterval(() => void load(), 30_000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePaymentAction = async (action: 'verify' | 'reject') => {
    if (!selectedItem?.payment_id || actionLoading) return;
    if (action === 'reject') {
      const reason = prompt('Reason for rejection (optional):');
      if (reason === null) return;
    }
    setActionLoading(true);
    try {
      await api.patch('/api/admin/payments', { id: selectedItem.payment_id, action });
      await load();
      toast.success(action === 'verify' ? 'Payment approved!' : 'Payment rejected.');
    } catch {
      toast.error('Action failed. Please try again.');
    } finally { setActionLoading(false); }
  };

  const statusColors: Record<string, { color: string; bg: string; label: string }> = {
    pending_verification: { color: '#d97706', bg: '#fffbeb', label: 'Pending' },
    pending:              { color: '#d97706', bg: '#fffbeb', label: 'Pending' },
    completed:            { color: '#059669', bg: '#ecfdf5', label: 'Approved' },
    failed:               { color: '#dc2626', bg: '#fef2f2', label: 'Rejected' },
  };

  const typeIcon = (type: string, category?: string | null) => {
    if (type === 'payment') return <CreditCard style={{ width: 16, height: 16 }} />;
    if (type === 'signup')  return <Users style={{ width: 16, height: 16 }} />;
    if (category === 'rental')   return <Home style={{ width: 16, height: 16 }} />;
    if (category === 'vehicle')  return <Car style={{ width: 16, height: 16 }} />;
    if (category === 'tutoring') return <GraduationCap style={{ width: 16, height: 16 }} />;
    if (category === 'land')     return <MapPin style={{ width: 16, height: 16 }} />;
    return <Megaphone style={{ width: 16, height: 16 }} />;
  };

  const typeColor = (type: string) =>
    type === 'payment' ? '#d97706' : type === 'signup' ? '#6366f1' : '#059669';

  const typeLabel = (type: string) =>
    type === 'payment' ? 'Payment' : type === 'signup' ? 'New User' : 'New Listing';

  function relTime(iso: string) {
    const diff = Date.now() - new Date(iso).getTime();
    if (diff < 60_000)       return 'just now';
    if (diff < 3_600_000)    return `${Math.floor(diff / 60_000)}m ago`;
    if (diff < 86_400_000)   return `${Math.floor(diff / 3_600_000)}h ago`;
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  const filtered = filter === 'all' ? activities : activities.filter(a => a.type === filter);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-gray-900" style={{ fontWeight: 700, fontSize: '1.5rem' }}>Live Monitoring</h2>
          <p className="text-gray-500 text-sm mt-1">Real-time feed of all user activity — auto-refreshes every 30 seconds</p>
        </div>
        <button
          onClick={() => { setLoading(true); void load(); }}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl text-sm font-semibold transition-colors border border-emerald-200"
        >
          <Loader2 style={{ width: 14, height: 14, animation: loading ? 'spin 1s linear infinite' : 'none' }} />
          Refresh
        </button>
      </div>

      {/* Filter pills */}
      <div className="flex gap-2 flex-wrap">
        {(['all', 'payment', 'listing', 'signup'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className="px-4 py-1.5 rounded-full text-xs font-semibold transition-all border"
            style={{
              background: filter === f ? '#10b981' : '#fff',
              color:      filter === f ? '#fff' : '#6b7280',
              borderColor: filter === f ? '#10b981' : '#e5e7eb',
            }}
          >
            {f === 'all' ? 'All Activity' : f === 'payment' ? 'Payments' : f === 'listing' ? 'Listings' : 'Signups'}
          </button>
        ))}
        <span className="ml-auto text-xs text-gray-400 self-center">{filtered.length} events</span>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 bg-white rounded-3xl border border-emerald-100">
          <Loader2 className="animate-spin h-8 w-8 text-emerald-400" />
        </div>
      ) : (
        <div className="flex gap-5" style={{ height: 'calc(100vh - 300px)', minHeight: 520 }}>

          {/* ── LEFT: Activity Feed ── */}
          <div className="w-80 flex-shrink-0 flex flex-col bg-white rounded-3xl shadow-sm border border-emerald-100 overflow-hidden">
            <div className="p-4 border-b border-emerald-50 flex-shrink-0">
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide">Activity Feed</p>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-3 py-12">
                  <Activity style={{ width: 32, height: 32, opacity: 0.3 }} />
                  <p className="text-sm">No activity yet</p>
                </div>
              ) : filtered.map((item, idx) => {
                const sc = item.payment_status ? statusColors[item.payment_status] : null;
                const isSelected = selectedItem?.id === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setSelectedItem(item)}
                    className="w-full flex items-start gap-3 p-4 text-left transition-all"
                    style={{
                      background: isSelected ? '#f0fdf4' : 'transparent',
                      borderLeft: isSelected ? '3px solid #10b981' : '3px solid transparent',
                    }}
                    onMouseEnter={e => { if (!isSelected) (e.currentTarget as HTMLButtonElement).style.background = '#f9fafb'; }}
                    onMouseLeave={e => { if (!isSelected) (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
                  >
                    <AvatarSmall name={item.user_name} url={item.user_avatar} idx={idx} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <span className="text-xs font-semibold truncate" style={{ color: typeColor(item.type) }}>
                          {typeIcon(item.type, item.listing_category)}
                        </span>
                        <span className="text-xs text-gray-400 flex-shrink-0">{relTime(item.created_at)}</span>
                      </div>
                      <p className="text-sm font-semibold text-gray-900 truncate">{item.user_name}</p>
                      <p className="text-xs text-gray-500 truncate mt-0.5">{item.description}</p>
                      {sc && (
                        <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full font-semibold"
                          style={{ color: sc.color, background: sc.bg }}>
                          {sc.label}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── RIGHT: Detail Panel ── */}
          <div className="flex-1 flex flex-col bg-white rounded-3xl shadow-sm border border-emerald-100 overflow-hidden">
            {selectedItem ? (
              <>
                {/* Header */}
                <div className="p-5 border-b border-emerald-50 flex-shrink-0">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm flex-shrink-0"
                      style={{ fontWeight: 700, background: `linear-gradient(135deg, ${typeColor(selectedItem.type)}, ${typeColor(selectedItem.type)}cc)` }}>
                      {selectedItem.user_name[0]?.toUpperCase() ?? 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900">{selectedItem.user_name}</p>
                      {selectedItem.user_email && <p className="text-xs text-gray-400">{selectedItem.user_email}</p>}
                    </div>
                    <span className="text-xs px-3 py-1 rounded-full font-semibold"
                      style={{ background: '#f0fdf4', color: '#059669', border: '1px solid #a7f3d0' }}>
                      {typeLabel(selectedItem.type)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 font-medium">{selectedItem.description}</p>
                  <p className="text-xs text-gray-400 mt-1">{new Date(selectedItem.created_at).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}</p>

                  {/* Payment info grid */}
                  {selectedItem.type === 'payment' && (
                    <div className="grid grid-cols-2 gap-3 mt-4">
                      <div className="bg-gray-50 rounded-xl p-3">
                        <p className="text-xs text-gray-400 mb-1">Amount</p>
                        <p className="font-semibold text-gray-900">Rs {Number(selectedItem.payment_amount ?? 0).toLocaleString()}</p>
                      </div>
                      <div className="bg-gray-50 rounded-xl p-3">
                        <p className="text-xs text-gray-400 mb-1">Reference</p>
                        <p className="font-semibold text-gray-900 truncate text-sm font-mono">{selectedItem.payment_ref ?? '—'}</p>
                      </div>
                      {selectedItem.payment_status && (() => {
                        const sc = statusColors[selectedItem.payment_status] ?? { color: '#6b7280', bg: '#f3f4f6', label: selectedItem.payment_status };
                        return (
                          <div className="col-span-2 flex items-center gap-2">
                            <span className="text-xs font-semibold text-gray-500">Status:</span>
                            <span className="text-xs px-2.5 py-1 rounded-full font-semibold" style={{ color: sc.color, background: sc.bg }}>{sc.label}</span>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>

                {/* Receipt image (for payments) */}
                <div className="flex-1 overflow-y-auto p-5">
                  {selectedItem.type === 'payment' && (
                    selectedItem.slip_url ? (
                      <div>
                        <p className="text-xs text-gray-400 mb-3 font-semibold uppercase tracking-wide">Payment Receipt / Slip</p>
                        <div className="rounded-2xl overflow-hidden border-2 border-emerald-200 shadow-lg">
                          <img src={selectedItem.slip_url} alt="Payment receipt" className="w-full h-auto" />
                        </div>
                        <a
                          href={selectedItem.slip_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 flex items-center justify-center gap-2 py-2 px-4 bg-emerald-50 text-emerald-700 rounded-xl text-sm font-semibold hover:bg-emerald-100 transition-colors border border-emerald-200"
                        >
                          <Eye style={{ width: 14, height: 14 }} /> Open Full Size
                        </a>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-40 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                        <FileText style={{ width: 28, height: 28, color: '#d1d5db', marginBottom: 8 }} />
                        <p className="text-sm text-gray-400">No receipt uploaded</p>
                      </div>
                    )
                  )}

                  {selectedItem.type === 'listing' && (
                    <div className="flex flex-col items-center justify-center h-40 gap-3">
                      <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)' }}>
                        {typeIcon(selectedItem.type, selectedItem.listing_category)}
                      </div>
                      <p className="text-sm text-gray-500">New listing submitted by {selectedItem.user_name}</p>
                      {selectedItem.listing_category && (
                        <span className="text-xs px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full font-semibold capitalize">{selectedItem.listing_category}</span>
                      )}
                    </div>
                  )}

                  {selectedItem.type === 'signup' && (
                    <div className="flex flex-col items-center justify-center h-40 gap-3">
                      <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #ede9fe, #ddd6fe)' }}>
                        <Users style={{ width: 28, height: 28, color: '#7c3aed' }} />
                      </div>
                      <p className="text-sm text-gray-500">New user registered</p>
                      <p className="font-semibold text-gray-800">{selectedItem.user_name}</p>
                    </div>
                  )}
                </div>

                {/* Action buttons for pending payments */}
                {selectedItem.type === 'payment' &&
                  (selectedItem.payment_status === 'pending_verification' || selectedItem.payment_status === 'pending') && (
                  <div className="p-4 border-t border-emerald-50 flex-shrink-0">
                    <p className="text-xs text-gray-400 mb-3 font-semibold uppercase tracking-wide">Verify This Payment</p>
                    <div className="flex gap-3">
                      <button
                        onClick={() => void handlePaymentAction('verify')}
                        disabled={actionLoading}
                        className="flex-1 py-3 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                        style={{ background: 'linear-gradient(135deg, #10b981, #059669)', boxShadow: '0 4px 12px rgba(16,185,129,0.3)' }}
                      >
                        <CheckCircle style={{ width: 16, height: 16 }} />
                        {actionLoading ? 'Processing…' : 'Approve Payment'}
                      </button>
                      <button
                        onClick={() => void handlePaymentAction('reject')}
                        disabled={actionLoading}
                        className="flex-1 py-3 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-2 transition-all hover:bg-red-600 disabled:opacity-50"
                        style={{ background: '#ef4444' }}
                      >
                        <XCircle style={{ width: 16, height: 16 }} />
                        Reject
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full gap-4 text-gray-400">
                <Activity style={{ width: 48, height: 48, opacity: 0.2 }} />
                <p className="text-sm font-medium">Select an activity to view details</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function CatIcon({ cat, cls }: { cat: string; cls?: string }) {
  const map: Record<string, React.ComponentType<{ className?: string }>> = {
    rental: Home, vehicle: Car, tutoring: GraduationCap,
    repair: Wrench, lifestyle: Star, business: Briefcase, land: MapPin,
  };
  const Icon = map[cat] ?? Home;
  return <Icon className={cls} />;
}

function ListingsSection({ onContactUser }: { onContactUser?: (name: string, email: string) => void }) {
  type ListingRow = {
    id: string; user_id: string | null; category: string; title: string; description: string | null;
    price: number | null; price_unit: string | null; district: string; province: string;
    address: string | null; status: string; is_featured: boolean; expires_at: string | null;
    view_count: number; created_at: string; updated_at: string;
    host_name: string | null; host_email: string | null; host_avatar: string | null;
    host_phone: string | null; images: string[]; avg_rating: number; review_count: number;
    created_by_admin: boolean; contact_phone: string | null;
    category_data: Record<string, unknown> | null;
  };
  type PaymentRow = {
    id: string; listing_id: string | null; amount_lkr: number; payment_method: string | null;
    payment_ref: string | null; status: string; slip_url: string | null; created_at: string;
    user_name: string; user_email: string; package_name: string | null;
    duration_days: number | null; is_featured: boolean | null;
  };
  type DisplayStatus = 'pending' | 'success' | 'failure' | 'active' | 'draft' | 'suspended' | 'expired';
  type CombinedRow = ListingRow & { payment: PaymentRow | null; displayStatus: DisplayStatus };
  type OwnerResult = { id: string; name: string; email: string; role?: 'user' | 'admin'; avatar_url?: string | null };

  const CATEGORIES = ['all', 'rental', 'repair', 'lifestyle', 'business', 'land'] as const;
  type CategoryFilter = typeof CATEGORIES[number];
  const STATUSES = ['all', 'pending', 'success', 'failure', 'active', 'draft', 'suspended', 'expired'] as const;
  type StatusFilter = typeof STATUSES[number];

  const SS: Record<string, { label: string; color: string; bg: string; border: string }> = {
    pending:   { label: 'Pending',   color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
    success:   { label: 'Verified',  color: '#059669', bg: '#ecfdf5', border: '#a7f3d0' },
    failure:   { label: 'Failure',   color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
    active:    { label: 'Active',    color: '#059669', bg: '#ecfdf5', border: '#a7f3d0' },
    draft:     { label: 'Draft',     color: '#6b7280', bg: '#f3f4f6', border: '#e5e7eb' },
    suspended: { label: 'Suspended', color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
    expired:   { label: 'Expired',   color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
  };

  const [listings, setListings]           = useState<ListingRow[]>([]);
  const [payments, setPayments]           = useState<PaymentRow[]>([]);
  const [category, setCategory]           = useState<CategoryFilter>('all');
  const [statusFilter, setStatusFilter]   = useState<StatusFilter>('all');
  const [search, setSearch]               = useState('');
  const [loading, setLoading]             = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [lightbox, setLightbox]           = useState<string | null>(null);
  const [selectedRow, setSelectedRow]     = useState<CombinedRow | null>(null);
  const [imgIndex, setImgIndex]           = useState(0);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [ownerSearch, setOwnerSearch]     = useState('');
  const [ownerResults, setOwnerResults]   = useState<OwnerResult[]>([]);
  const [ownerSearching, setOwnerSearching] = useState(false);
  const [ownerSearchRan, setOwnerSearchRan] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const loadAllListings = async () => {
        const first = await api.get<{ data: ListingRow[]; meta: { pages: number } }>('/api/admin/listings?limit=100&page=1');
        const remaining = first.meta?.pages > 1
          ? await Promise.all(Array.from({ length: first.meta.pages - 1 }, (_, index) =>
              api.get<{ data: ListingRow[] }>(`/api/admin/listings?limit=100&page=${index + 2}`),
            ))
          : [];
        return [...(first.data ?? []), ...remaining.flatMap(result => result.data ?? [])];
      };
      const loadAllPayments = async () => {
        const first = await api.get<{ data: PaymentRow[]; total: number; limit: number }>('/api/admin/payments?status=all&limit=50&page=1');
        const pages = Math.ceil((first.total ?? 0) / Math.max(1, first.limit ?? 50));
        const remaining = pages > 1
          ? await Promise.all(Array.from({ length: pages - 1 }, (_, index) =>
              api.get<{ data: PaymentRow[] }>(`/api/admin/payments?status=all&limit=50&page=${index + 2}`),
            ))
          : [];
        return [...(first.data ?? []), ...remaining.flatMap(result => result.data ?? [])];
      };
      const [allListings, allPayments] = await Promise.all([loadAllListings(), loadAllPayments()]);
      setListings(allListings);
      setPayments(allPayments);
    } catch (e) { console.error('[ListingsSection] load failed:', e); toast.error('Failed to load listings.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const payMap = useMemo(() => {
    const m = new Map<string, PaymentRow>();
    const sorted = [...payments].sort((a, b) => a.created_at.localeCompare(b.created_at));
    for (const p of sorted) { if (p.listing_id) m.set(p.listing_id, p); }
    return m;
  }, [payments]);

  const pendingCount = useMemo(
    () => [...payMap.values()].filter(p => p.status === 'pending_verification').length,
    [payMap],
  );

  const combined = useMemo<CombinedRow[]>(() => listings.map(l => {
    const pmt = payMap.get(l.id) ?? null;
    let displayStatus: DisplayStatus;
    // Listing-level states always win — payment status must not override a suspension or expiry
    if (l.status === 'suspended' || l.status === 'expired') {
      displayStatus = l.status as DisplayStatus;
    } else if (pmt?.status === 'pending_verification') {
      displayStatus = 'pending';
    } else if (pmt?.status === 'completed') {
      displayStatus = 'success';
    } else if (pmt?.status === 'failed') {
      displayStatus = 'failure';
    } else {
      displayStatus = l.status as DisplayStatus;
    }
    return { ...l, payment: pmt, displayStatus };
  }), [listings, payMap]);

  const filtered = useMemo(() => {
    let rows = [...combined].sort((a, b) => b.created_at.localeCompare(a.created_at));
    if (category !== 'all') rows = rows.filter(r => r.category === category);
    if (statusFilter !== 'all') rows = rows.filter(r => r.displayStatus === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      rows = rows.filter(r =>
        r.title.toLowerCase().includes(q) ||
        r.district.toLowerCase().includes(q) ||
        (r.host_name ?? '').toLowerCase().includes(q) ||
        (r.host_email ?? '').toLowerCase().includes(q) ||
        (r.host_phone ?? '').toLowerCase().includes(q),
      );
    }
    return rows;
  }, [combined, category, statusFilter, search]);

  useEffect(() => {
    if (filtered.length > 0) {
      setSelectedRow(prev => {
        const refreshed = prev ? filtered.find(r => r.id === prev.id) : undefined;
        return refreshed ?? filtered[0];
      });
      setImgIndex(0);
    } else {
      setSelectedRow(null);
    }
  }, [filtered]);

  useEffect(() => {
    setOwnerSearch('');
    setOwnerResults([]);
    setOwnerSearchRan(false);
  }, [selectedRow?.id]);

  const handlePaymentAction = async (paymentId: string, action: 'verify' | 'reject') => {
    setActionLoading(paymentId);
    try {
      await api.patch('/api/admin/payments', { id: paymentId, action });
      toast.success(action === 'verify' ? 'Payment approved — user notified!' : 'Payment rejected — user notified.');
      await load();
    } catch { toast.error('Action failed. Please try again.'); }
    finally { setActionLoading(null); }
  };

  const handleListingStatus = async (id: string, status: string) => {
    setActionLoading(id);
    try {
      await api.patch('/api/admin/listings', { ids: [id], status });
      toast.success(`Listing ${status === 'active' ? 'activated' : status === 'suspended' ? 'suspended' : 'updated'}`);
      await load();
    } catch { toast.error('Failed to update listing.'); }
    finally { setActionLoading(null); }
  };

  const handleDeleteListing = async (row: CombinedRow) => {
    if (!window.confirm(`Permanently delete “${row.title}”? This cannot be undone.`)) return;
    setActionLoading(row.id);
    try {
      await api.delete(`/api/admin/listings?id=${encodeURIComponent(row.id)}`);
      toast.success('Listing permanently deleted.');
      setSelectedRow(null);
      await load();
    } catch { toast.error('Failed to delete listing.'); }
    finally { setActionLoading(null); }
  };

  const handleOwnerSearch = async () => {
    const q = ownerSearch.trim();
    if (q.length < 2) {
      toast.error('Enter at least 2 characters of the host name or email.');
      return;
    }

    setOwnerSearching(true);
    setOwnerSearchRan(false);
    try {
      const result = await api.get<{ data: OwnerResult[] }>(`/api/admin/users?q=${encodeURIComponent(q)}&limit=8`);
      setOwnerResults((result.data ?? []).filter(owner => owner.role !== 'admin'));
      setOwnerSearchRan(true);
    } catch {
      setOwnerResults([]);
      toast.error('Could not search user accounts.');
    } finally {
      setOwnerSearching(false);
    }
  };

  const handleOwnershipTransfer = async (row: CombinedRow, owner: OwnerResult) => {
    if (!window.confirm(`Transfer “${row.title}” to ${owner.name} (${owner.email})? It will appear in their Hosted by Me section and they will be able to edit or delete it.`)) return;

    setActionLoading(row.id);
    try {
      await api.patch('/api/admin/listings', { ids: [row.id], owner_user_id: owner.id });
      toast.success(`Ownership transferred to ${owner.name}.`);
      setOwnerSearch('');
      setOwnerResults([]);
      setOwnerSearchRan(false);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to transfer listing ownership.');
    } finally {
      setActionLoading(null);
    }
  };

  const getPublicUrl = (cat: string) => {
    const map: Record<string, string> = {
      rental: '/services/rentals', repair: '/services/repair', lifestyle: '/services/lifestyle',
      business: '/market/businesses', land: '/market/lands',
    };
    return map[cat] ?? '/market';
  };

  const detailLabel = (key: string) => key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, char => char.toUpperCase());

  const detailValue = (value: unknown) => {
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (typeof value === 'object' && value !== null) return JSON.stringify(value);
    return String(value);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <AdminCreateListingModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreated={load}
      />
      {/* Lightbox */}
      {lightbox && (
        <div onClick={() => setLightbox(null)} style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.92)', padding: 16 }}>
          <button onClick={() => setLightbox(null)} style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: '50%', width: 40, height: 40, cursor: 'pointer', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <X style={{ width: 18, height: 18 }} />
          </button>
          {isListingVideo(lightbox) ? (
            <video src={lightbox} controls autoPlay onClick={e => e.stopPropagation()} style={{ maxWidth: '90vw', maxHeight: '90vh', borderRadius: 12 }} />
          ) : (
            <img src={lightbox} alt="" onClick={e => e.stopPropagation()} style={{ maxWidth: '90vw', maxHeight: '90vh', objectFit: 'contain', borderRadius: 12 }} />
          )}
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ fontWeight: 700, fontSize: '1.5rem', color: '#0f172a', margin: 0 }}>All Listings</h2>
          <p style={{ color: '#64748b', fontSize: 14, marginTop: 4 }}>Click any listing to review details, receipt and take action</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button onClick={() => setShowCreateModal(true)} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 14px', background: 'linear-gradient(135deg,#10b981,#059669)', border: 'none', borderRadius: 12, fontSize: 13, fontWeight: 700, color: '#fff', cursor: 'pointer', boxShadow: '0 4px 12px rgba(16,185,129,0.25)' }}>
            <Plus style={{ width: 14, height: 14 }} /> Create Listing
          </button>
          {pendingCount > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 14px', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 12 }}>
              <Bell style={{ width: 14, height: 14, color: '#d97706' }} />
              <span style={{ fontSize: 13, fontWeight: 600, color: '#b45309' }}>{pendingCount} payment{pendingCount !== 1 ? 's' : ''} pending</span>
            </div>
          )}
          <button onClick={() => void load()} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 14px', background: '#ecfdf5', border: '1px solid #d1fae5', borderRadius: 12, fontSize: 13, fontWeight: 600, color: '#059669', cursor: 'pointer' }}>
            <Loader2 style={{ width: 13, height: 13, animation: loading ? 'spin 1s linear infinite' : 'none' }} /> Refresh
          </button>
        </div>
      </div>

      {/* Category tabs */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
        {CATEGORIES.map(cat => {
          const count = cat === 'all' ? combined.length : combined.filter(r => r.category === cat).length;
          return (
            <button key={cat} onClick={() => setCategory(cat)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', flexShrink: 0, borderRadius: 12, fontSize: 13, fontWeight: category === cat ? 700 : 500, border: `1px solid ${category === cat ? '#10b981' : '#e5e7eb'}`, background: category === cat ? '#10b981' : '#fff', color: category === cat ? '#fff' : '#6b7280', cursor: 'pointer' }}>
              {cat === 'all' ? <ListChecks style={{ width: 14, height: 14 }} /> : <CatIcon cat={cat} cls="h-3.5 w-3.5" />}
              {cat === 'all' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1)}
              <span style={{ fontSize: 10, borderRadius: 20, padding: '1px 7px', fontWeight: 700, background: category === cat ? 'rgba(255,255,255,0.25)' : '#f0fdf4', color: category === cat ? '#fff' : '#059669' }}>{count}</span>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 200px', minWidth: 180 }}>
          <Search style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 14, height: 14, color: '#9ca3af' }} />
          <input type="text" placeholder="Search listings, host…" value={search} onChange={e => setSearch(e.target.value)} style={{ width: '100%', paddingLeft: 30, paddingRight: 10, paddingTop: 8, paddingBottom: 8, background: '#f3f4f6', border: '1px solid #e5e7eb', borderRadius: 10, fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
        </div>
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          {STATUSES.map(s => (
            <button key={s} onClick={() => setStatusFilter(s)} style={{ fontSize: 11, padding: '5px 12px', borderRadius: 20, cursor: 'pointer', border: 'none', background: statusFilter === s ? (SS[s]?.bg ?? '#f0fdf4') : '#f3f4f6', color: statusFilter === s ? (SS[s]?.color ?? '#059669') : '#6b7280', fontWeight: statusFilter === s ? 700 : 400, outline: statusFilter === s ? `1.5px solid ${SS[s]?.border ?? '#d1fae5'}` : 'none' }}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Split panel */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0', background: '#fff', borderRadius: 20, border: '1px solid #d1fae5' }}>
          <Loader2 className="animate-spin" style={{ width: 28, height: 28, color: '#9ca3af' }} />
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '60px 0', color: '#9ca3af', gap: 8, background: '#fff', borderRadius: 20, border: '1px solid #d1fae5' }}>
          <ListChecks style={{ width: 32, height: 32, opacity: 0.3 }} />
          <p style={{ fontSize: 13 }}>No listings found</p>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 16, minHeight: 560, height: 'calc(100vh - 360px)' }}>

          {/* Left: list */}
          <div style={{ width: 340, flexShrink: 0, display: 'flex', flexDirection: 'column', background: '#fff', borderRadius: 20, border: '1px solid #d1fae5', overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}>
            <div style={{ padding: '10px 16px', borderBottom: '1px solid #f0fdf4', background: '#f8fffe', flexShrink: 0 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em' }}>{filtered.length} Listing{filtered.length !== 1 ? 's' : ''}</span>
            </div>
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {filtered.map((row, idx) => {
                const st = SS[row.displayStatus] ?? SS.draft;
                const media = Array.isArray(row.images) ? row.images.filter(Boolean) : [];
                const thumb = media.find(url => !isListingVideo(url)) ?? null;
                const hasVideoOnly = !thumb && media.some(isListingVideo);
                const isSelected = selectedRow?.id === row.id;
                const isSuspended = row.displayStatus === 'suspended';
                return (
                  <button
                    key={row.id}
                    onClick={() => { setSelectedRow(row); setImgIndex(0); }}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', textAlign: 'left', border: 'none', cursor: 'pointer', borderBottom: idx < filtered.length - 1 ? '1px solid #f0fdf4' : 'none', borderLeft: isSelected ? '4px solid #10b981' : isSuspended ? '4px solid #fca5a5' : '4px solid transparent', background: isSelected ? '#f0fdf4' : isSuspended ? 'rgba(239,68,68,0.04)' : 'transparent', transition: 'background 0.15s' }}
                    onMouseEnter={e => { if (!isSelected) (e.currentTarget as HTMLButtonElement).style.background = isSuspended ? 'rgba(239,68,68,0.07)' : '#f9fafb'; }}
                    onMouseLeave={e => { if (!isSelected) (e.currentTarget as HTMLButtonElement).style.background = isSuspended ? 'rgba(239,68,68,0.04)' : 'transparent'; }}
                  >
                    <div style={{ position: 'relative', flexShrink: 0 }}>
                      {thumb ? (
                        <img src={thumb} alt="" style={{ width: 44, height: 44, borderRadius: 10, objectFit: 'cover', border: isSuspended ? '2px solid #fca5a5' : '1px solid #e5e7eb', filter: isSuspended ? 'grayscale(0.5)' : 'none', opacity: isSuspended ? 0.8 : 1 }} />
                      ) : (
                        <div style={{ width: 44, height: 44, borderRadius: 10, background: isSuspended ? 'linear-gradient(135deg,#fee2e2,#fecaca)' : 'linear-gradient(135deg,#ecfdf5,#d1fae5)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: isSuspended ? '#dc2626' : '#059669' }}>
                          {hasVideoOnly ? <Film className="h-4 w-4" /> : <CatIcon cat={row.category} cls="h-4 w-4" />}
                        </div>
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 12, fontWeight: 600, color: isSuspended ? '#991b1b' : '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: '0 0 2px' }}>
                        {row.is_featured && <Star style={{ width: 9, height: 9, color: '#f59e0b', marginRight: 3 }} />}{row.title}
                      </p>
                      <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.district} · {row.host_name ?? row.host_phone ?? 'Unknown'}</p>
                      <span style={{ fontSize: 10, fontWeight: 700, padding: '1px 8px', borderRadius: 20, color: st.color, background: st.bg, border: `1px solid ${st.border}` }}>
                        {isSuspended ? '⛔ ' : ''}{st.label}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: detail */}
          {selectedRow ? (() => {
            const row = selectedRow;
            const st = SS[row.displayStatus] ?? SS.draft;
            const acting = actionLoading === row.id || actionLoading === (row.payment?.id ?? '__');
            const images = Array.isArray(row.images) ? row.images.filter(Boolean) : [];
            const currentMedia = images[imgIndex] ?? images[0];
            const currentMediaIsVideo = !!currentMedia && isListingVideo(currentMedia);
            const isSuspended = row.displayStatus === 'suspended';
            const isUnassignedAdminListing = row.created_by_admin && !row.user_id;
            const categoryDetails = Object.entries(row.category_data ?? {})
              .filter(([key, value]) => key !== 'listing_id' && value !== null && value !== undefined && value !== '');
            return (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#fff', borderRadius: 20, border: isSuspended ? '2px solid #fecaca' : '1px solid #d1fae5', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.07)' }}>
                {isSuspended && (
                  <div style={{ background: 'linear-gradient(90deg,#dc2626,#b91c1c)', padding: '8px 20px', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                    <XCircle style={{ width: 14, height: 14, color: '#fff' }} />
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#fff', letterSpacing: '0.04em' }}>SUSPENDED — Hidden from public. Click Activate to restore.</span>
                  </div>
                )}
                <div style={{ flex: 1, overflowY: 'auto' }}>
                  {/* Image gallery */}
                  {images.length > 0 ? (
                    <div style={{ position: 'relative', background: '#0f172a', height: 220, flexShrink: 0, overflow: 'hidden' }}>
                      {currentMediaIsVideo ? (
                        <video src={currentMedia} controls playsInline style={{ width: '100%', height: '100%', objectFit: 'contain', opacity: isSuspended ? 0.65 : 1 }} />
                      ) : (
                        <img src={currentMedia} alt="" onClick={() => setLightbox(currentMedia)} style={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'zoom-in', opacity: isSuspended ? 0.65 : 1 }} />
                      )}
                      {images.length > 1 && (
                        <>
                          <button onClick={() => setImgIndex(i => (i - 1 + images.length) % images.length)} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.55)', border: 'none', borderRadius: '50%', width: 30, height: 30, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, lineHeight: 1 }}>‹</button>
                          <button onClick={() => setImgIndex(i => (i + 1) % images.length)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.55)', border: 'none', borderRadius: '50%', width: 30, height: 30, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, lineHeight: 1 }}>›</button>
                          <div style={{ position: 'absolute', bottom: 10, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 4 }}>
                            {images.map((_, i) => <button key={i} onClick={() => setImgIndex(i)} style={{ width: i === imgIndex ? 18 : 6, height: 6, borderRadius: 3, background: i === imgIndex ? '#10b981' : 'rgba(255,255,255,0.5)', border: 'none', cursor: 'pointer', padding: 0, transition: 'all 0.2s' }} />)}
                          </div>
                          <span style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(0,0,0,0.5)', color: '#fff', fontSize: 10, padding: '3px 8px', borderRadius: 20, fontWeight: 600 }}>{imgIndex + 1}/{images.length}</span>
                        </>
                      )}
                      <button onClick={() => setLightbox(currentMedia)} style={{ position: 'absolute', top: 10, left: 10, background: 'rgba(0,0,0,0.4)', border: 'none', borderRadius: 8, padding: '4px 10px', color: '#fff', fontSize: 11, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Eye style={{ width: 12, height: 12 }} /> {currentMediaIsVideo ? 'Open video' : 'Zoom'}
                      </button>
                    </div>
                  ) : (
                    <div style={{ height: 100, background: isSuspended ? 'linear-gradient(135deg,#fee2e2,#fecaca)' : 'linear-gradient(135deg,#f0fdf4,#dcfce7)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, color: isSuspended ? '#dc2626' : '#16a34a' }}>
                      <CatIcon cat={row.category} cls="h-8 w-8" />
                      <span style={{ fontSize: 13, fontWeight: 600, opacity: 0.7 }}>No images uploaded</span>
                    </div>
                  )}

                  <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {/* Title + badges */}
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5, flexWrap: 'wrap' }}>
                          {row.is_featured && <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20, background: '#fef3c7', color: '#b45309', border: '1px solid #fde68a' }}>★ Featured</span>}
                          {row.created_by_admin && <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20, background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe' }}>{isUnassignedAdminListing ? 'Admin managed' : 'Admin-created · assigned'}</span>}
                          <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 20, background: '#f0fdf4', color: '#059669', textTransform: 'capitalize' }}>{row.category}</span>
                        </div>
                        <h3 style={{ fontSize: 17, fontWeight: 700, color: isSuspended ? '#7f1d1d' : '#0f172a', margin: 0, lineHeight: 1.3 }}>{row.title}</h3>
                        <p style={{ fontSize: 12, color: '#6b7280', margin: '4px 0 0', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <MapPin style={{ width: 11, height: 11 }} /> {row.address ? `${row.address}, ` : ''}{row.district}, {row.province}
                        </p>
                      </div>
                      <span style={{ flexShrink: 0, fontSize: 12, fontWeight: 700, padding: '5px 14px', borderRadius: 20, color: st.color, background: st.bg, border: `1.5px solid ${st.border}` }}>{st.label}</span>
                    </div>

                    {/* Stats strip */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                      <div style={{ background: '#f8fafc', borderRadius: 12, padding: '10px 14px' }}>
                        <p style={{ fontSize: 10, color: '#9ca3af', margin: '0 0 3px', fontWeight: 600, textTransform: 'uppercase' }}>Price</p>
                        <p style={{ fontSize: 14, fontWeight: 700, color: '#059669', margin: 0 }}>{row.price !== null ? `Rs ${Number(row.price).toLocaleString()}${row.price_unit ? `/${row.price_unit}` : ''}` : '—'}</p>
                      </div>
                      <div style={{ background: '#f8fafc', borderRadius: 12, padding: '10px 14px' }}>
                        <p style={{ fontSize: 10, color: '#9ca3af', margin: '0 0 3px', fontWeight: 600, textTransform: 'uppercase' }}>Views</p>
                        <p style={{ fontSize: 14, fontWeight: 700, color: '#374151', margin: 0 }}>{row.view_count.toLocaleString()}</p>
                      </div>
                      <div style={{ background: '#f8fafc', borderRadius: 12, padding: '10px 14px' }}>
                        <p style={{ fontSize: 10, color: '#9ca3af', margin: '0 0 3px', fontWeight: 600, textTransform: 'uppercase' }}>Expires</p>
                        <p style={{ fontSize: 12, fontWeight: 700, margin: 0, color: (() => { if (!row.expires_at) return '#9ca3af'; const d = (new Date(row.expires_at).getTime() - Date.now()) / 86400000; return d < 0 ? '#dc2626' : d < 7 ? '#d97706' : '#374151'; })() }}>
                          {row.expires_at ? new Date(row.expires_at).toLocaleString('en-LK', { dateStyle: 'medium', timeStyle: 'short' }) : 'No expiry set'}
                        </p>
                        {row.expires_at && <p style={{ fontSize: 10, color: '#9ca3af', margin: '2px 0 0' }}>{(() => { const d = Math.ceil((new Date(row.expires_at!).getTime() - Date.now()) / 86400000); return d < 0 ? 'Expired' : `${d} day${d === 1 ? '' : 's'} remaining`; })()}</p>}
                      </div>
                    </div>

                    {/* Host info */}
                    <div style={{ background: 'linear-gradient(135deg,#f0fdf4,#dcfce7)', borderRadius: 14, padding: '14px 16px' }}>
                      <p style={{ fontSize: 10, fontWeight: 700, color: '#059669', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 10px' }}>{isUnassignedAdminListing ? 'Phone Contact (No Account Assigned)' : 'Host Information'}</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 16, flexShrink: 0 }}>
                          {(row.host_name ?? (isUnassignedAdminListing ? 'P' : '?'))[0].toUpperCase()}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontWeight: 600, color: '#111827', margin: 0 }}>{row.host_name ?? (isUnassignedAdminListing ? 'Customer without an account' : '—')}</p>
                          {row.host_email && <p style={{ fontSize: 12, color: '#10b981', margin: '2px 0 0' }}>{row.host_email}</p>}
                          {row.host_phone && <a href={`tel:${row.host_phone}`} style={{ fontSize: 12, color: '#6b7280', display: 'flex', alignItems: 'center', gap: 3, marginTop: 2, textDecoration: 'none' }}><Phone style={{ width: 10, height: 10 }} /> {row.host_phone}</a>}
                        </div>
                        {row.host_email && (
                          <button onClick={() => onContactUser?.(row.host_name ?? '', row.host_email ?? '')} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '7px 14px', background: '#fff', border: '1px solid #a7f3d0', borderRadius: 10, fontSize: 12, fontWeight: 600, color: '#059669', cursor: 'pointer', flexShrink: 0 }}>
                            <MessageSquare style={{ width: 12, height: 12 }} /> Message
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Assign an account after an admin-created listing's host registers */}
                    {isUnassignedAdminListing && (
                      <div style={{ border: '1px solid #bfdbfe', background: '#eff6ff', borderRadius: 14, padding: '14px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                          <User style={{ width: 15, height: 15, color: '#2563eb' }} />
                          <p style={{ fontSize: 11, fontWeight: 800, color: '#1d4ed8', textTransform: 'uppercase', letterSpacing: '0.06em', margin: 0 }}>Transfer to registered host</p>
                        </div>
                        <p style={{ fontSize: 12, color: '#475569', lineHeight: 1.5, margin: '0 0 10px' }}>Once this customer has an account, find it by name or email. The listing will then appear under their Hosted by Me section.</p>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <input
                            type="text"
                            value={ownerSearch}
                            onChange={event => { setOwnerSearch(event.target.value); setOwnerSearchRan(false); }}
                            onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); void handleOwnerSearch(); } }}
                            placeholder="Host name or email"
                            disabled={acting}
                            style={{ flex: 1, minWidth: 0, padding: '8px 10px', border: '1px solid #bfdbfe', borderRadius: 10, background: '#fff', color: '#0f172a', fontSize: 12, outline: 'none' }}
                          />
                          <button
                            type="button"
                            onClick={() => void handleOwnerSearch()}
                            disabled={ownerSearching || acting}
                            style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '8px 13px', border: 'none', borderRadius: 10, background: '#2563eb', color: '#fff', fontSize: 12, fontWeight: 700, cursor: ownerSearching || acting ? 'not-allowed' : 'pointer', opacity: ownerSearching || acting ? 0.6 : 1 }}
                          >
                            {ownerSearching ? <Loader2 className="animate-spin" style={{ width: 12, height: 12 }} /> : <Search style={{ width: 12, height: 12 }} />}
                            Find
                          </button>
                        </div>
                        {ownerResults.length > 0 && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 10 }}>
                            {ownerResults.map(owner => (
                              <button
                                key={owner.id}
                                type="button"
                                onClick={() => void handleOwnershipTransfer(row, owner)}
                                disabled={acting}
                                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '9px 10px', border: '1px solid #dbeafe', borderRadius: 10, background: '#fff', textAlign: 'left', cursor: acting ? 'not-allowed' : 'pointer', opacity: acting ? 0.6 : 1 }}
                              >
                                <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#dbeafe', color: '#1d4ed8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, flexShrink: 0 }}>{(owner.name || owner.email)[0]?.toUpperCase()}</div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <p style={{ fontSize: 12, fontWeight: 700, color: '#0f172a', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{owner.name}</p>
                                  <p style={{ fontSize: 11, color: '#64748b', margin: '1px 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{owner.email}</p>
                                </div>
                                <span style={{ fontSize: 11, fontWeight: 700, color: '#2563eb', flexShrink: 0 }}>{acting ? 'Transferring…' : 'Transfer'}</span>
                              </button>
                            ))}
                          </div>
                        )}
                        {ownerSearchRan && ownerResults.length === 0 && <p style={{ fontSize: 11, color: '#64748b', margin: '9px 0 0' }}>No matching registered account was found.</p>}
                      </div>
                    )}

                    {/* Payment receipt */}
                    <div>
                      <p style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 8px' }}>Payment Receipt</p>
                      {row.created_by_admin ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 14px', background: '#eff6ff', borderRadius: 12, border: '1px solid #bfdbfe' }}>
                          <Shield style={{ width: 16, height: 16, color: '#2563eb' }} />
                          <span style={{ fontSize: 12, color: '#1d4ed8', fontWeight: 600 }}>Admin-created listing — approved without payment</span>
                        </div>
                      ) : row.payment?.slip_url ? (
                        <div>
                          <div onClick={() => setLightbox(row.payment!.slip_url!)} style={{ borderRadius: 14, overflow: 'hidden', border: `2px solid ${row.payment.status === 'pending_verification' ? '#fde68a' : row.payment.status === 'completed' ? '#a7f3d0' : '#fecaca'}`, cursor: 'zoom-in', background: '#f8fafc', maxHeight: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <img src={row.payment.slip_url} alt="Receipt" style={{ width: '100%', height: '100%', objectFit: 'contain', maxHeight: 220 }} />
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
                            <div>
                              <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Rs {Number(row.payment.amount_lkr).toLocaleString()}</span>
                              {row.payment.payment_ref && <span style={{ fontSize: 10, color: '#9ca3af', marginLeft: 8, fontFamily: 'monospace' }}>#{row.payment.payment_ref}</span>}
                            </div>
                            <a href={row.payment.slip_url} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, color: '#10b981', textDecoration: 'none', padding: '4px 10px', background: '#ecfdf5', borderRadius: 8 }}>
                              <Eye style={{ width: 12, height: 12 }} /> View Full ↗
                            </a>
                          </div>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 14px', background: '#f3f4f6', borderRadius: 12, border: '1px dashed #d1d5db' }}>
                          <FileText style={{ width: 16, height: 16, color: '#9ca3af' }} />
                          <span style={{ fontSize: 12, color: '#9ca3af' }}>No receipt uploaded yet</span>
                        </div>
                      )}
                    </div>

                    {/* Description */}
                    {row.description && (
                      <div>
                        <p style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 6px' }}>Description</p>
                        <p style={{ fontSize: 13, color: '#374151', lineHeight: 1.6, margin: 0, whiteSpace: 'pre-line', wordBreak: 'break-word' }}>{row.description}</p>
                      </div>
                    )}

                    {/* Complete category-specific data */}
                    <div>
                      <p style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 8px' }}>Listing Details</p>
                      {categoryDetails.length > 0 ? (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 8 }}>
                          {categoryDetails.map(([key, value]) => (
                            <div key={key} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: '9px 11px' }}>
                              <p style={{ fontSize: 9, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', margin: '0 0 3px' }}>{detailLabel(key)}</p>
                              <p style={{ fontSize: 12, fontWeight: 600, color: '#334155', margin: 0, wordBreak: 'break-word' }}>{detailValue(value)}</p>
                            </div>
                          ))}
                        </div>
                      ) : <p style={{ fontSize: 12, color: '#9ca3af', margin: 0 }}>No category-specific details were supplied.</p>}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <div style={{ background: '#f8fafc', borderRadius: 10, padding: '9px 11px' }}><p style={{ fontSize: 9, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', margin: '0 0 3px' }}>Created</p><p style={{ fontSize: 11, color: '#334155', margin: 0 }}>{new Date(row.created_at).toLocaleString('en-LK', { dateStyle: 'medium', timeStyle: 'short' })}</p></div>
                      <div style={{ background: '#f8fafc', borderRadius: 10, padding: '9px 11px' }}><p style={{ fontSize: 9, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', margin: '0 0 3px' }}>Last updated</p><p style={{ fontSize: 11, color: '#334155', margin: 0 }}>{new Date(row.updated_at).toLocaleString('en-LK', { dateStyle: 'medium', timeStyle: 'short' })}</p></div>
                    </div>
                  </div>
                </div>

                {/* Action bar */}
                <div style={{ flexShrink: 0, borderTop: isSuspended ? '1px solid #fecaca' : '1px solid #d1fae5', padding: '12px 20px', background: isSuspended ? '#fff5f5' : '#f8fffe', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <a href={getPublicUrl(row.category)} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '8px 14px', background: '#fff', border: '1px solid #d1fae5', borderRadius: 10, fontSize: 12, fontWeight: 600, color: '#059669', textDecoration: 'none' }}>
                    <Eye style={{ width: 13, height: 13 }} /> View on Site ↗
                  </a>
                  <div style={{ flex: 1 }} />
                  <button onClick={() => void handleDeleteListing(row)} disabled={!!actionLoading} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '8px 14px', borderRadius: 10, fontSize: 12, fontWeight: 700, color: '#dc2626', background: '#fff', border: '1px solid #fecaca', cursor: actionLoading ? 'not-allowed' : 'pointer', opacity: actionLoading ? 0.5 : 1 }}>
                    <Trash2 style={{ width: 13, height: 13 }} /> Delete
                  </button>
                  {row.displayStatus === 'pending' && row.payment && (
                    <>
                      <button onClick={() => void handlePaymentAction(row.payment!.id, 'verify')} disabled={!!actionLoading} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '8px 16px', borderRadius: 10, fontSize: 12, fontWeight: 700, color: '#fff', background: 'linear-gradient(135deg,#10b981,#059669)', border: 'none', cursor: actionLoading ? 'not-allowed' : 'pointer', opacity: actionLoading ? 0.5 : 1, boxShadow: '0 4px 12px rgba(16,185,129,0.3)' }}>
                        <CheckCircle style={{ width: 13, height: 13 }} /> {acting ? 'Processing…' : 'Approve Payment'}
                      </button>
                      <button onClick={() => void handlePaymentAction(row.payment!.id, 'reject')} disabled={!!actionLoading} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '8px 16px', borderRadius: 10, fontSize: 12, fontWeight: 700, color: '#fff', background: '#ef4444', border: 'none', cursor: actionLoading ? 'not-allowed' : 'pointer', opacity: actionLoading ? 0.5 : 1 }}>
                        <XCircle style={{ width: 13, height: 13 }} /> Reject Payment
                      </button>
                    </>
                  )}
                  {(row.displayStatus === 'active' || row.displayStatus === 'success') && (
                    <button onClick={() => void handleListingStatus(row.id, 'suspended')} disabled={!!actionLoading} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '8px 16px', borderRadius: 10, fontSize: 12, fontWeight: 600, color: '#dc2626', background: '#fef2f2', border: '1px solid #fecaca', cursor: actionLoading ? 'not-allowed' : 'pointer', opacity: actionLoading ? 0.5 : 1 }}>
                      <XCircle style={{ width: 13, height: 13 }} /> Suspend
                    </button>
                  )}
                  {(row.displayStatus === 'draft' || row.displayStatus === 'suspended' || row.displayStatus === 'failure') && (
                    <button onClick={() => void handleListingStatus(row.id, 'active')} disabled={!!actionLoading} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '8px 16px', borderRadius: 10, fontSize: 12, fontWeight: 700, color: '#fff', background: 'linear-gradient(135deg,#10b981,#059669)', border: 'none', cursor: actionLoading ? 'not-allowed' : 'pointer', opacity: actionLoading ? 0.5 : 1, boxShadow: '0 4px 12px rgba(16,185,129,0.25)' }}>
                      <CheckCircle style={{ width: 13, height: 13 }} /> {acting ? 'Processing…' : 'Activate'}
                    </button>
                  )}
                </div>
              </div>
            );
          })() : (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#fff', borderRadius: 20, border: '1px solid #d1fae5', color: '#9ca3af', gap: 12 }}>
              <ListChecks style={{ width: 48, height: 48, opacity: 0.2 }} />
              <p style={{ fontSize: 14, fontWeight: 500 }}>Select a listing to view details</p>
            </div>
          )}
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <p style={{ fontSize: 12, color: '#9ca3af', margin: 0 }}>{filtered.length} listing{filtered.length !== 1 ? 's' : ''}</p>
        {pendingCount > 0 && <p style={{ fontSize: 12, fontWeight: 600, color: '#b45309', margin: 0 }}>{pendingCount} pending verification</p>}
      </div>
    </div>
  );
}

function PaymentApprovalsSection() {
  type PaymentRow = {
    id: string;
    listing_id: string | null;
    amount_lkr: number;
    payment_method: string | null;
    payment_ref: string | null;
    status: 'pending_verification' | 'completed' | 'failed';
    slip_url: string | null;
    created_at: string;
    user_name: string;
    user_email: string;
    listing_title: string | null;
    listing_category: string | null;
    package_name: string | null;
    duration_days: number | null;
    is_featured: boolean | null;
  };

  // ── Derive whether a payment is for an ad or a listing ────────────────────
  const isListingPayment = (p: PaymentRow) => p.listing_id !== null || p.listing_category !== null;

  const CATEGORY_META: Record<string, { label: string; color: string; bg: string; border: string }> = {
    rental:    { label: 'Rental',          color: '#1d4ed8', bg: '#eff6ff', border: '#bfdbfe' },
    repair:    { label: 'Repair',          color: '#b45309', bg: '#fffbeb', border: '#fde68a' },
    business:  { label: 'Business',        color: '#c2410c', bg: '#fff7ed', border: '#fed7aa' },
    land:      { label: 'Land',            color: '#0f766e', bg: '#f0fdfa', border: '#99f6e4' },
    vehicle:   { label: 'Vehicle',         color: '#b91c1c', bg: '#fef2f2', border: '#fecaca' },
    lifestyle: { label: 'Lifestyle',       color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
    tutoring:  { label: 'Tutoring',        color: '#15803d', bg: '#f0fdf4', border: '#bbf7d0' },
  };

  const CATEGORY_ICON: Record<string, React.ReactNode> = {
    rental:    <Home       className="h-4 w-4" />,
    repair:    <Wrench     className="h-4 w-4" />,
    business:  <Briefcase  className="h-4 w-4" />,
    land:      <MapPin     className="h-4 w-4" />,
    vehicle:   <Car        className="h-4 w-4" />,
    lifestyle: <Star       className="h-4 w-4" />,
    tutoring:  <GraduationCap className="h-4 w-4" />,
  };

  const TypeBadge = ({ payment, size = 'sm' }: { payment: PaymentRow; size?: 'sm' | 'lg' }) => {
    const isListing = isListingPayment(payment);
    const cat = payment.listing_category?.toLowerCase() ?? '';
    const meta = CATEGORY_META[cat];
    const icon = CATEGORY_ICON[cat];
    const px  = size === 'lg' ? 'px-3 py-1.5' : 'px-2 py-0.5';
    const txt = size === 'lg' ? 'text-xs' : 'text-[10px]';

    if (isListing && meta) {
      return (
        <span className={`inline-flex items-center gap-1 ${px} ${txt} rounded-full font-semibold`} style={{ color: meta.color, background: meta.bg, border: `1px solid ${meta.border}` }}>
          {icon}
          {meta.label} Listing
        </span>
      );
    }
    if (isListing) {
      return (
        <span className={`inline-flex items-center gap-1 ${px} ${txt} rounded-full font-semibold`} style={{ color: '#374151', background: '#f3f4f6', border: '1px solid #e5e7eb' }}>
          <FileText className="h-3 w-3" />
          Listing
        </span>
      );
    }
    return (
      <span className={`inline-flex items-center gap-1 ${px} ${txt} rounded-full font-semibold`} style={{ color: '#6d28d9', background: '#f5f3ff', border: '1px solid #ddd6fe' }}>
        <Megaphone className="h-3 w-3" />
        Sponsored Ad
      </span>
    );
  };

  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending_verification' | 'completed' | 'failed'>('all');
  const [selectedPayment, setSelectedPayment] = useState<PaymentRow | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get<{ data: PaymentRow[] }>('/api/admin/payments?status=all&limit=50');
      const rows = res.data ?? [];
      setPayments(rows);
      if (rows.length > 0) setSelectedPayment(rows[0]);
    } catch {
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const handleAction = async (action: 'verify' | 'reject') => {
    if (!selectedPayment || actionLoading) return;
    if (action === 'reject') {
      const reason = prompt('Reason for rejection (optional):');
      if (reason === null) return;
    }
    setActionLoading(true);
    try {
      await api.patch('/api/admin/payments', { id: selectedPayment.id, action });
      await load();
    } catch {
      alert('Action failed. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  const filtered = filter === 'all' ? payments : payments.filter((p) => p.status === filter);
  const statusLabel: Record<string, string> = { pending_verification: 'Pending', completed: 'Approved', failed: 'Rejected' };
  const statusColors: Record<string, string> = { pending_verification: '#f59e0b', completed: '#10b981', failed: '#dc2626' };
  const statusBg: Record<string, string> = { pending_verification: '#fffbeb', completed: '#ecfdf5', failed: '#fef2f2' };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-gray-900" style={{ fontWeight: 700, fontSize: '1.5rem' }}>Payment Approvals</h2>
        <p className="text-gray-500 text-sm mt-1">Review and approve pending payments for ads & listings</p>
      </div>

      {loading ? (
        <div className="bg-white rounded-3xl border border-emerald-100 p-12 text-center shadow-sm">
          <p className="text-gray-400">Loading payments…</p>
        </div>
      ) : payments.length === 0 ? (
        <div className="bg-white rounded-3xl border border-emerald-100 p-12 text-center shadow-sm">
          <div className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-4" style={{ background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)' }}>
            <CreditCard className="h-10 w-10 text-emerald-400" />
          </div>
          <h3 className="text-gray-700 mb-2" style={{ fontWeight: 600 }}>No Payments Yet</h3>
          <p className="text-gray-400 text-sm max-w-sm mx-auto">Payment requests will appear here when users submit receipts.</p>
        </div>
      ) : (
        <div className="flex gap-6 h-[calc(100vh-280px)] min-h-[500px]">
          {/* List */}
          <div className="w-80 flex-shrink-0 flex flex-col bg-white rounded-3xl shadow-sm border border-emerald-100 overflow-hidden">
            <div className="p-4 border-b border-emerald-50">
              <div className="flex gap-1.5 flex-wrap">
                {(['all', 'pending_verification', 'completed', 'failed'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className="text-xs px-3 py-1 rounded-full transition-all"
                    style={{ background: filter === f ? '#10b981' : '#f0fdf4', color: filter === f ? '#fff' : '#6b7280', fontWeight: filter === f ? 600 : 400 }}
                  >
                    {f === 'all' ? 'All' : statusLabel[f]}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              {filtered.length === 0 ? (
                <p className="text-center text-gray-400 text-sm py-10">No payments in this category</p>
              ) : filtered.map((payment) => (
                <button
                  key={payment.id}
                  onClick={() => setSelectedPayment(payment)}
                  className="w-full p-4 text-left hover:bg-emerald-50 transition-colors border-b border-gray-50 relative"
                  style={{ background: selectedPayment?.id === payment.id ? '#f0fdf4' : undefined }}
                >
                  {selectedPayment?.id === payment.id && <div className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-emerald-500" />}
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm flex-shrink-0" style={{ fontWeight: 700, background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                      {payment.user_name?.[0] ?? 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm text-gray-900 truncate" style={{ fontWeight: 600 }}>{payment.user_name}</span>
                        <span className="text-xs text-gray-400 flex-shrink-0">{new Date(payment.created_at).toLocaleDateString()}</span>
                      </div>
                      <p className="text-xs text-gray-500 truncate mt-0.5">{payment.listing_title ?? payment.package_name ?? '—'}</p>
                      <div className="mt-1.5">
                        <TypeBadge payment={payment} />
                      </div>
                      <div className="flex items-center justify-between mt-1.5">
                        <span className="text-xs px-2 py-0.5 rounded-full capitalize" style={{ color: statusColors[payment.status], background: statusBg[payment.status], fontWeight: 500 }}>
                          {statusLabel[payment.status]}
                        </span>
                        <span className="text-xs font-semibold text-emerald-600">Rs {Number(payment.amount_lkr).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Detail panel */}
          {selectedPayment && (
            <div className="flex-1 flex flex-col bg-white rounded-3xl shadow-sm border border-emerald-100 overflow-hidden">
              <div className="p-5 border-b border-emerald-50">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white" style={{ fontWeight: 700, background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                      {selectedPayment.user_name?.[0] ?? 'U'}
                    </div>
                    <div>
                      <p className="text-gray-900" style={{ fontWeight: 600 }}>{selectedPayment.user_name}</p>
                      <p className="text-xs text-gray-400">{selectedPayment.user_email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <TypeBadge payment={selectedPayment} size="lg" />
                    <span className="text-xs px-3 py-1 rounded-full capitalize" style={{ color: statusColors[selectedPayment.status], background: statusBg[selectedPayment.status], fontWeight: 500 }}>
                      {statusLabel[selectedPayment.status]}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-xs text-gray-400 mb-1">Payment Ref</p>
                    <p className="text-sm text-gray-900 font-semibold truncate">{selectedPayment.payment_ref ?? selectedPayment.id}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-xs text-gray-400 mb-1">Amount</p>
                    <p className="text-sm text-gray-900 font-semibold">Rs {Number(selectedPayment.amount_lkr).toLocaleString()}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-xs text-gray-400 mb-1">Method</p>
                    <p className="text-sm text-gray-900 capitalize">{selectedPayment.payment_method ?? '—'}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-xs text-gray-400 mb-1">Duration</p>
                    <p className="text-sm text-gray-900">{selectedPayment.duration_days ? `${selectedPayment.duration_days} days` : '—'}</p>
                  </div>
                </div>
                {/* Payment-for card — always shown, clearly identifies ad vs listing */}
                {(() => {
                  const isListing = isListingPayment(selectedPayment);
                  const cat = selectedPayment.listing_category?.toLowerCase() ?? '';
                  const meta = CATEGORY_META[cat];
                  const catIcon = CATEGORY_ICON[cat];

                  if (isListing) {
                    return (
                      <div className="mt-3 rounded-xl border overflow-hidden" style={{ borderColor: meta?.border ?? '#e5e7eb' }}>
                        <div className="flex items-center gap-2 px-3 py-2" style={{ background: meta?.bg ?? '#f9fafb' }}>
                          <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: meta?.color ?? '#374151' }}>
                            {catIcon ?? <FileText className="h-3.5 w-3.5" />}
                            {meta?.label ?? 'Listing'} Listing
                          </span>
                        </div>
                        <div className="px-3 py-2 bg-white">
                          <p className="text-sm text-gray-900 font-semibold leading-snug">{selectedPayment.listing_title ?? '—'}</p>
                          {!meta && selectedPayment.listing_category && (
                            <p className="text-xs text-gray-400 mt-0.5 capitalize">{selectedPayment.listing_category}</p>
                          )}
                        </div>
                      </div>
                    );
                  }

                  // Sponsored Ad
                  return (
                    <div className="mt-3 rounded-xl border border-violet-200 overflow-hidden">
                      <div className="flex items-center gap-2 px-3 py-2 bg-violet-50">
                        <Megaphone className="h-3.5 w-3.5 text-violet-600" />
                        <span className="text-xs font-bold uppercase tracking-wide text-violet-700">Sponsored Ad</span>
                        {selectedPayment.is_featured && (
                          <span className="ml-auto text-[10px] px-2 py-0.5 bg-amber-100 text-amber-700 border border-amber-200 rounded-full font-bold">Featured</span>
                        )}
                      </div>
                      <div className="px-3 py-2 bg-white">
                        <p className="text-sm text-gray-900 font-semibold leading-snug">{selectedPayment.package_name ?? 'Ad Package'}</p>
                        {selectedPayment.duration_days && (
                          <p className="text-xs text-gray-400 mt-0.5">{selectedPayment.duration_days}-day campaign</p>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div className="flex-1 overflow-y-auto p-5">
                {selectedPayment.slip_url ? (
                  <div className="flex justify-center">
                    <div className="max-w-md w-full">
                      <p className="text-xs text-gray-400 mb-2 text-center">Payment Receipt / Slip</p>
                      <img src={selectedPayment.slip_url} alt="Payment slip" className="w-full rounded-2xl border-2 border-emerald-200 shadow-lg" />
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-40 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                    <p className="text-gray-400 text-sm">No receipt uploaded</p>
                  </div>
                )}
              </div>

              {selectedPayment.status === 'pending_verification' && (
                <div className="p-4 border-t border-emerald-50">
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleAction('verify')}
                      disabled={actionLoading}
                      className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      <CheckCircle className="h-5 w-5" />
                      {actionLoading ? 'Processing…' : 'Approve Payment'}
                    </button>
                    <button
                      onClick={() => handleAction('reject')}
                      disabled={actionLoading}
                      className="flex-1 py-3 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      <XCircle className="h-5 w-5" />
                      Reject
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Expiring Listings Section ────────────────────────────────────────────────

type ExpiringListing = {
  id: string;
  title: string;
  category: string;
  district: string;
  province: string;
  status: string;
  expires_at: string;
  host_name: string | null;
  host_phone: string | null;
  host_email: string | null;
  images: string[] | null;
  is_featured: boolean;
  view_count: number;
  avg_rating: number;
};

function AdminExpiryCountdown({ expiresAt }: { expiresAt: string }) {
  const [remaining, setRemaining] = useState<number>(() => Math.max(0, new Date(expiresAt).getTime() - Date.now()));

  useEffect(() => {
    const id = setInterval(() => setRemaining(Math.max(0, new Date(expiresAt).getTime() - Date.now())), 1000);
    return () => clearInterval(id);
  }, [expiresAt]);

  const totalSec = Math.floor(remaining / 1000);
  const days    = Math.floor(totalSec / 86400);
  const hours   = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  const expired = remaining === 0;

  const isUrgent  = !expired && days === 0;
  const isWarning = !expired && days <= 3 && !isUrgent;

  if (expired) return (
    <span style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', background: '#f3f4f6', padding: '3px 10px', borderRadius: 20 }}>Expired</span>
  );

  const color  = isUrgent ? '#dc2626' : isWarning ? '#d97706' : '#059669';
  const bgCard = isUrgent ? '#fef2f2' : isWarning ? '#fffbeb' : '#ecfdf5';
  const bdCard = isUrgent ? '#fecaca' : isWarning ? '#fde68a' : '#a7f3d0';

  const unit = (v: number, u: string) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ width: 34, height: 34, background: bgCard, border: `1.5px solid ${bdCard}`, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'monospace', fontWeight: 900, fontSize: 15, color, animation: isUrgent ? 'pulse 1s ease-in-out infinite' : 'none' }}>
        {pad(v)}
      </div>
      <span style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: color + 'aa', marginTop: 2 }}>{u}</span>
    </div>
  );

  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 3 }}>
      {unit(days, 'd')}
      <span style={{ color, fontWeight: 900, fontSize: 14, marginTop: 8, lineHeight: 1 }}>:</span>
      {unit(hours, 'h')}
      <span style={{ color, fontWeight: 900, fontSize: 14, marginTop: 8, lineHeight: 1 }}>:</span>
      {unit(minutes, 'm')}
      <span style={{ color, fontWeight: 900, fontSize: 14, marginTop: 8, lineHeight: 1 }}>:</span>
      {unit(seconds, 's')}
    </div>
  );
}

function ExpiringSection() {
  const [listings, setListings] = useState<ExpiringListing[]>([]);
  const [loading, setLoading]   = useState(true);
  const [withinHours, setWithinHours] = useState(168); // 7 days default

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<{ data: ExpiringListing[] }>(`/api/admin/expiring?within_hours=${withinHours}`);
      setListings(res.data ?? []);
    } catch {
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, [withinHours]);

  useEffect(() => { void load(); }, [load]);

  const urgencyBand = (expiresAt: string) => {
    const ms = new Date(expiresAt).getTime() - Date.now();
    const h  = ms / 3_600_000;
    if (h <= 0)  return { label: 'Expired',  bg: '#f3f4f6', border: '#e5e7eb', dot: '#9ca3af', text: '#6b7280' };
    if (h <= 24) return { label: '< 24 h',   bg: '#fef2f2', border: '#fca5a5', dot: '#ef4444', text: '#dc2626' };
    if (h <= 48) return { label: '< 48 h',   bg: '#fff7ed', border: '#fdba74', dot: '#f97316', text: '#ea580c' };
    if (h <= 72) return { label: '< 72 h',   bg: '#fffbeb', border: '#fde68a', dot: '#f59e0b', text: '#d97706' };
    return              { label: '< 7 days', bg: '#ecfdf5', border: '#a7f3d0', dot: '#10b981', text: '#059669' };
  };

  const critical = listings.filter(l => (new Date(l.expires_at).getTime() - Date.now()) <= 24 * 3_600_000).length;
  const warning  = listings.filter(l => { const h = (new Date(l.expires_at).getTime() - Date.now()) / 3_600_000; return h > 24 && h <= 72; }).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontWeight: 800, fontSize: '1.5rem', color: '#0f172a', margin: 0 }}>Expiring Listings</h2>
          <p style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>All active listings sorted by expiry — most urgent at the top</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, color: '#6b7280', fontWeight: 600 }}>Show within:</span>
          {[24, 48, 72, 168, 720].map(h => (
            <button key={h} onClick={() => setWithinHours(h)} style={{
              padding: '5px 12px', borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: '1px solid',
              background: withinHours === h ? '#059669' : '#fff',
              color: withinHours === h ? '#fff' : '#374151',
              borderColor: withinHours === h ? '#059669' : '#d1d5db',
            }}>
              {h < 24 ? `${h}h` : h === 168 ? '7d' : h === 720 ? '30d' : `${h/24}d`}
            </button>
          ))}
        </div>
      </div>

      {/* Summary chips */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ padding: '8px 18px', borderRadius: 14, background: '#fef2f2', border: '1px solid #fca5a5', display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444' }} />
          <span style={{ fontSize: 13, fontWeight: 700, color: '#dc2626' }}>{critical} expiring &lt; 24h</span>
        </div>
        <div style={{ padding: '8px 18px', borderRadius: 14, background: '#fffbeb', border: '1px solid #fde68a', display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#f59e0b' }} />
          <span style={{ fontSize: 13, fontWeight: 700, color: '#d97706' }}>{warning} expiring 24–72h</span>
        </div>
        <div style={{ padding: '8px 18px', borderRadius: 14, background: '#ecfdf5', border: '1px solid #a7f3d0', display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981' }} />
          <span style={{ fontSize: 13, fontWeight: 700, color: '#059669' }}>{listings.length} total shown</span>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
          <Loader2 style={{ width: 28, height: 28, color: '#9ca3af', animation: 'spin 1s linear infinite' }} />
        </div>
      ) : listings.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 24px', background: '#fff', borderRadius: 20, border: '1px solid #d1fae5' }}>
          <CheckCircle style={{ width: 48, height: 48, color: '#10b981', margin: '0 auto 12px' }} />
          <p style={{ fontSize: 16, fontWeight: 600, color: '#374151' }}>All clear!</p>
          <p style={{ fontSize: 13, color: '#9ca3af' }}>No listings expiring within the selected window.</p>
        </div>
      ) : (
        <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #d1fae5', overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          {/* Column headers */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1.4fr 1fr', gap: 0, padding: '10px 20px', background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
            {['Listing', 'Category', 'Host & Phone', 'Expires In', 'Urgency'].map(h => (
              <span key={h} style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</span>
            ))}
          </div>

          {listings.map((l, i) => {
            const band  = urgencyBand(l.expires_at);
            const img   = Array.isArray(l.images) ? l.images[0] : null;
            return (
              <div key={l.id} style={{
                display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1.4fr 1fr', gap: 0,
                padding: '14px 20px', alignItems: 'center',
                borderBottom: i < listings.length - 1 ? '1px solid #f0fdf4' : 'none',
                background: i % 2 === 0 ? '#fff' : '#fafffe',
              }}>
                {/* Listing */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  {img ? (
                    <img src={img} alt="" style={{ width: 40, height: 40, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
                  ) : (
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: '#ecfdf5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <CatIcon cat={l.category} cls="h-4 w-4" />
                    </div>
                  )}
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: 13, fontWeight: 600, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>{l.title}</p>
                    <p style={{ fontSize: 11, color: '#9ca3af', margin: '2px 0 0' }}>{l.district}, {l.province}</p>
                  </div>
                </div>

                {/* Category */}
                <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20, background: '#ecfdf5', color: '#059669', textTransform: 'capitalize', width: 'fit-content' }}>
                  {l.category}
                </span>

                {/* Host & Phone */}
                <div>
                  <p style={{ fontSize: 13, fontWeight: 600, color: '#374151', margin: 0 }}>{l.host_name ?? '—'}</p>
                  {l.host_phone ? (
                    <a href={`tel:${l.host_phone}`} style={{ fontSize: 12, color: '#10b981', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 3, marginTop: 2 }}>
                      <Phone style={{ width: 11, height: 11 }} />
                      {l.host_phone}
                    </a>
                  ) : (
                    <span style={{ fontSize: 11, color: '#9ca3af' }}>No phone</span>
                  )}
                </div>

                {/* Countdown */}
                <AdminExpiryCountdown expiresAt={l.expires_at} />

                {/* Urgency badge */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: band.dot, flexShrink: 0 }} />
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: band.bg, border: `1px solid ${band.border}`, color: band.text, whiteSpace: 'nowrap' }}>
                    {band.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Main Dashboard ─────────────────────────────────────────────────────────────

function AdsSection() {
  type AdRow = {
    id: string; headline: string; description: string | null;
    image_url: string | null; cta_text: string | null;
    advertiser_name: string | null; category: string | null;
    link: string | null; status: 'pending' | 'active' | 'rejected';
    created_at: string;
    slip_url: string | null;
    payment_ref: string | null;
    amount_lkr: number | null;
  };

  const [ads, setAds]               = useState<AdRow[]>([]);
  const [loading, setLoading]       = useState(true);
  const [acting, setActing]         = useState<string | null>(null);
  const [filter, setFilter]         = useState<'all' | 'pending' | 'active' | 'rejected'>('all');
  const [selectedAd, setSelectedAd] = useState<AdRow | null>(null);
  const [lightbox, setLightbox]     = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newAd, setNewAd]           = useState({ headline: '', description: '', image_url: '', cta_text: '', advertiser_name: '', category: '', link: '' });
  const [creating, setCreating]     = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<{ data: AdRow[] }>('/api/admin/ads');
      setAds(res.data ?? []);
    } catch {/* silent */}
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const handleStatus = async (id: string, status: 'active' | 'rejected') => {
    setActing(id);
    try {
      await api.patch('/api/admin/ads', { id, status });
      toast.success(status === 'active' ? 'Ad approved and now live!' : 'Ad rejected.');
      setAds(prev => prev.map(a => a.id === id ? { ...a, status } : a));
      setSelectedAd(prev => prev?.id === id ? { ...prev, status } : prev);
    } catch { toast.error('Action failed.'); }
    finally { setActing(null); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this ad permanently?')) return;
    setActing(id);
    try {
      await api.delete(`/api/admin/ads?id=${id}`);
      toast.success('Ad deleted.');
      if (selectedAd?.id === id) setSelectedAd(null);
      setAds(prev => prev.filter(a => a.id !== id));
    } catch { toast.error('Delete failed.'); }
    finally { setActing(null); }
  };

  const handleCreate = async () => {
    if (!newAd.headline.trim()) { toast.error('Headline is required.'); return; }
    setCreating(true);
    try {
      await api.post('/api/admin/ads', { ...newAd, status: 'active' });
      toast.success('Sponsored ad created and published!');
      setNewAd({ headline: '', description: '', image_url: '', cta_text: '', advertiser_name: '', category: '', link: '' });
      setShowCreate(false);
      await load();
    } catch { toast.error('Failed to create ad.'); }
    finally { setCreating(false); }
  };

  const STATUS_STYLE: Record<string, { label: string; color: string; bg: string; border: string }> = {
    pending:  { label: 'Pending Review', color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
    active:   { label: 'Active',         color: '#059669', bg: '#ecfdf5', border: '#a7f3d0' },
    rejected: { label: 'Rejected',       color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
  };

  const visible = filter === 'all' ? ads : ads.filter(a => a.status === filter);
  const pendingCount = ads.filter(a => a.status === 'pending').length;

  useEffect(() => {
    if (visible.length > 0 && !showCreate) {
      setSelectedAd(prev => {
        if (prev && visible.find(a => a.id === prev.id)) return prev;
        return visible[0];
      });
    }
  }, [visible, showCreate]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Lightbox */}
      {lightbox && (
        <div onClick={() => setLightbox(null)} style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.92)', padding: 16 }}>
          <button onClick={() => setLightbox(null)} style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: '50%', width: 40, height: 40, cursor: 'pointer', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <X style={{ width: 18, height: 18 }} />
          </button>
          <img src={lightbox} alt="" onClick={e => e.stopPropagation()} style={{ maxWidth: '90vw', maxHeight: '90vh', objectFit: 'contain', borderRadius: 12 }} />
          <a href={lightbox} target="_blank" rel="noopener noreferrer" style={{ position: 'absolute', bottom: 20, background: 'rgba(255,255,255,0.15)', color: '#fff', padding: '8px 16px', borderRadius: 20, fontSize: 13, textDecoration: 'none' }}>Open full size ↗</a>
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ fontWeight: 700, fontSize: '1.5rem', color: '#0f172a', margin: 0 }}>Sponsored Ads</h2>
          <p style={{ color: '#64748b', fontSize: 14, marginTop: 4 }}>Review, approve and manage sponsored advertisements</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {pendingCount > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 14px', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 12 }}>
              <Bell style={{ width: 14, height: 14, color: '#d97706' }} />
              <span style={{ fontSize: 13, fontWeight: 600, color: '#b45309' }}>{pendingCount} pending review</span>
            </div>
          )}
          <button
            onClick={() => { setShowCreate(true); setSelectedAd(null); }}
            style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 16px', background: 'linear-gradient(135deg,#10b981,#059669)', border: 'none', borderRadius: 12, fontSize: 13, fontWeight: 700, color: '#fff', cursor: 'pointer', boxShadow: '0 4px 12px rgba(16,185,129,0.3)' }}
          >
            + New Ad
          </button>
          <button onClick={() => void load()} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 14px', background: '#ecfdf5', border: '1px solid #d1fae5', borderRadius: 12, fontSize: 13, fontWeight: 600, color: '#059669', cursor: 'pointer' }}>
            <Loader2 style={{ width: 13, height: 13, animation: loading ? 'spin 1s linear infinite' : 'none' }} /> Refresh
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8 }}>
        {(['all', 'pending', 'active', 'rejected'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ padding: '7px 16px', borderRadius: 20, fontSize: 12, fontWeight: filter === f ? 700 : 500, cursor: 'pointer', background: filter === f ? '#10b981' : '#f3f4f6', color: filter === f ? '#fff' : '#6b7280', border: 'none' }}>
            {f === 'all' ? 'All' : STATUS_STYLE[f]?.label ?? f}
            <span style={{ marginLeft: 6, fontSize: 10, fontWeight: 700, padding: '1px 6px', borderRadius: 20, background: filter === f ? 'rgba(255,255,255,0.25)' : '#e5e7eb', color: filter === f ? '#fff' : '#6b7280' }}>
              {f === 'all' ? ads.length : ads.filter(a => a.status === f).length}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0', background: '#fff', borderRadius: 20, border: '1px solid #d1fae5' }}>
          <Loader2 className="animate-spin" style={{ width: 28, height: 28, color: '#9ca3af' }} />
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 16, minHeight: 560, height: 'calc(100vh - 340px)' }}>

          {/* ── Left panel: ad list ── */}
          <div style={{ width: 340, flexShrink: 0, display: 'flex', flexDirection: 'column', background: '#fff', borderRadius: 20, border: '1px solid #d1fae5', overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}>
            <div style={{ padding: '10px 14px', borderBottom: '1px solid #f0fdf4', background: '#f8fffe', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em' }}>{visible.length} Ad{visible.length !== 1 ? 's' : ''}</span>
            </div>
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {ads.length === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 260, color: '#9ca3af', gap: 10, padding: 20, textAlign: 'center' }}>
                  <Megaphone style={{ width: 40, height: 40, opacity: 0.2 }} />
                  <p style={{ fontSize: 13, fontWeight: 600, margin: 0 }}>No sponsored ads yet</p>
                  <p style={{ fontSize: 12, margin: 0 }}>Click &ldquo;+ New Ad&rdquo; to publish one directly</p>
                  <button onClick={() => { setShowCreate(true); setSelectedAd(null); }} style={{ marginTop: 6, padding: '8px 16px', borderRadius: 10, fontSize: 12, fontWeight: 700, color: '#fff', background: 'linear-gradient(135deg,#10b981,#059669)', border: 'none', cursor: 'pointer' }}>
                    + New Ad
                  </button>
                </div>
              ) : visible.length === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 160, color: '#9ca3af', gap: 8 }}>
                  <Megaphone style={{ width: 28, height: 28, opacity: 0.3 }} />
                  <p style={{ fontSize: 12 }}>No ads in this filter</p>
                </div>
              ) : visible.map((ad, idx) => {
                const st = STATUS_STYLE[ad.status] ?? STATUS_STYLE.pending;
                const isSelected = !showCreate && selectedAd?.id === ad.id;
                const isPending = ad.status === 'pending';
                const isRejected = ad.status === 'rejected';
                return (
                  <button
                    key={ad.id}
                    onClick={() => { setSelectedAd(ad); setShowCreate(false); }}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                      padding: '12px 14px', textAlign: 'left', border: 'none', cursor: 'pointer',
                      borderBottom: idx < visible.length - 1 ? '1px solid #f0fdf4' : 'none',
                      borderLeft: isSelected ? '4px solid #10b981' : isPending ? '4px solid #f59e0b' : isRejected ? '4px solid #fca5a5' : '4px solid transparent',
                      background: isSelected ? '#f0fdf4' : isPending ? 'rgba(245,158,11,0.04)' : isRejected ? 'rgba(239,68,68,0.04)' : 'transparent',
                      transition: 'background 0.15s',
                    }}
                  >
                    {ad.image_url ? (
                      <img
                        src={ad.image_url}
                        alt=""
                        style={{ width: 48, height: 48, borderRadius: 10, objectFit: 'cover', flexShrink: 0, border: '1px solid #e5e7eb', filter: isRejected ? 'grayscale(0.5)' : 'none', opacity: isRejected ? 0.8 : 1 }}
                      />
                    ) : (
                      <div style={{ width: 48, height: 48, borderRadius: 10, background: isPending ? 'linear-gradient(135deg,#fef3c7,#fde68a)' : isRejected ? 'linear-gradient(135deg,#fee2e2,#fecaca)' : 'linear-gradient(135deg,#ecfdf5,#d1fae5)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Megaphone style={{ width: 20, height: 20, color: isPending ? '#b45309' : isRejected ? '#dc2626' : '#059669' }} />
                      </div>
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 12, fontWeight: 700, color: isRejected ? '#991b1b' : '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: '0 0 2px' }}>{ad.headline}</p>
                      <p style={{ fontSize: 11, color: '#6b7280', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: '0 0 5px' }}>{ad.advertiser_name ?? '—'}</p>
                      <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20, color: st.color, background: st.bg, border: `1px solid ${st.border}` }}>
                        {isPending ? '⏳ ' : isRejected ? '⛔ ' : '✓ '}{st.label}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Right panel ── */}
          {showCreate ? (
            /* Create new ad form */
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#fff', borderRadius: 20, border: '2px solid #d1fae5', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.07)' }}>
              <div style={{ background: 'linear-gradient(90deg,#10b981,#059669)', padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>Create New Sponsored Ad</span>
                <button onClick={() => { setShowCreate(false); }} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: 8, padding: '4px 12px', color: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>Cancel</button>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                {([
                  { key: 'headline',        label: 'Headline *',        placeholder: 'Ad headline (required)' },
                  { key: 'advertiser_name', label: 'Advertiser Name',   placeholder: 'Company or person name' },
                  { key: 'description',     label: 'Description',       placeholder: 'Short ad description' },
                  { key: 'image_url',       label: 'Image URL',         placeholder: 'https://...' },
                  { key: 'cta_text',        label: 'CTA Button Text',   placeholder: 'e.g. Learn More, Shop Now' },
                  { key: 'category',        label: 'Category',          placeholder: 'e.g. rental, vehicle, business' },
                  { key: 'link',            label: 'Destination URL',   placeholder: 'https://...' },
                ] as const).map(({ key, label, placeholder }) => (
                  <div key={key}>
                    <p style={{ fontSize: 11, fontWeight: 700, color: '#64748b', margin: '0 0 5px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</p>
                    <input
                      value={(newAd as Record<string, string>)[key]}
                      onChange={e => setNewAd(prev => ({ ...prev, [key]: e.target.value }))}
                      placeholder={placeholder}
                      style={{ width: '100%', padding: '9px 13px', borderRadius: 10, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', boxSizing: 'border-box', background: '#f9fafb', color: '#111827' }}
                    />
                  </div>
                ))}
              </div>
              <div style={{ flexShrink: 0, borderTop: '1px solid #d1fae5', padding: '14px 20px', display: 'flex', gap: 10, justifyContent: 'flex-end', background: '#f8fffe' }}>
                <button onClick={() => setShowCreate(false)} style={{ padding: '9px 18px', borderRadius: 10, border: '1px solid #e5e7eb', background: '#fff', fontSize: 13, cursor: 'pointer', color: '#6b7280', fontWeight: 600 }}>Cancel</button>
                <button
                  onClick={() => void handleCreate()}
                  disabled={creating}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 22px', borderRadius: 10, fontSize: 13, fontWeight: 700, color: '#fff', background: 'linear-gradient(135deg,#10b981,#059669)', border: 'none', cursor: creating ? 'not-allowed' : 'pointer', opacity: creating ? 0.6 : 1, boxShadow: '0 4px 12px rgba(16,185,129,0.3)' }}
                >
                  {creating ? <Loader2 style={{ width: 14, height: 14, animation: 'spin 1s linear infinite' }} /> : <CheckCircle style={{ width: 14, height: 14 }} />}
                  {creating ? 'Creating…' : 'Create & Publish'}
                </button>
              </div>
            </div>
          ) : selectedAd ? (() => {
            const ad = selectedAd;
            const st = STATUS_STYLE[ad.status] ?? STATUS_STYLE.pending;
            const isActingOnAd = acting === ad.id;
            const isPending  = ad.status === 'pending';
            const isRejected = ad.status === 'rejected';
            const isActive   = ad.status === 'active';
            return (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#fff', borderRadius: 20, border: isPending ? '2px solid #fde68a' : isRejected ? '2px solid #fecaca' : '1px solid #d1fae5', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.07)' }}>
                {/* Status banner */}
                {isPending && (
                  <div style={{ background: 'linear-gradient(90deg,#d97706,#b45309)', padding: '8px 20px', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                    <Bell style={{ width: 14, height: 14, color: '#fff' }} />
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#fff', letterSpacing: '0.03em' }}>AWAITING YOUR REVIEW — Approve or reject this sponsored ad</span>
                  </div>
                )}
                {isRejected && (
                  <div style={{ background: 'linear-gradient(90deg,#dc2626,#b91c1c)', padding: '8px 20px', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                    <XCircle style={{ width: 14, height: 14, color: '#fff' }} />
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#fff' }}>AD REJECTED — Re-approve to push it live again</span>
                  </div>
                )}
                {isActive && (
                  <div style={{ background: 'linear-gradient(90deg,#059669,#047857)', padding: '8px 20px', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                    <CheckCircle style={{ width: 14, height: 14, color: '#fff' }} />
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#fff' }}>LIVE — This ad is currently running on the platform</span>
                  </div>
                )}

                <div style={{ flex: 1, overflowY: 'auto' }}>
                  {/* Ad image (full-width like listings) */}
                  <div style={{ position: 'relative', height: 220, background: '#1a1a2e', overflow: 'hidden', flexShrink: 0 }}>
                    {ad.image_url ? (
                      <>
                        <img
                          src={ad.image_url}
                          alt={ad.headline}
                          onClick={() => setLightbox(ad.image_url!)}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'zoom-in', filter: isRejected ? 'grayscale(0.4)' : 'none', opacity: isRejected ? 0.85 : 1 }}
                        />
                        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, background: 'linear-gradient(90deg,#f59e0b,#ef4444,#f59e0b)', padding: '4px 0', textAlign: 'center' }}>
                          <span style={{ fontSize: 9, fontWeight: 900, color: '#fff', letterSpacing: '0.15em', textTransform: 'uppercase' }}>⚡ Sponsored Ad</span>
                        </div>
                        <div style={{ position: 'absolute', bottom: 10, right: 10, background: 'rgba(0,0,0,0.55)', borderRadius: 8, padding: '5px 10px', display: 'flex', alignItems: 'center', gap: 5 }}>
                          <Eye style={{ width: 12, height: 12, color: '#fff' }} />
                          <span style={{ fontSize: 10, color: '#fff', fontWeight: 600 }}>Click to zoom</span>
                        </div>
                      </>
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                        <Megaphone style={{ width: 48, height: 48, color: '#4b5563', opacity: 0.35 }} />
                        <p style={{ fontSize: 13, color: '#6b7280', margin: 0 }}>No image uploaded</p>
                      </div>
                    )}
                  </div>

                  <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {/* Title + status */}
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ fontSize: 18, fontWeight: 700, color: isRejected ? '#7f1d1d' : '#0f172a', margin: '0 0 4px', lineHeight: 1.3 }}>{ad.headline}</h3>
                        {ad.advertiser_name && <p style={{ fontSize: 13, color: '#64748b', margin: 0 }}>by {ad.advertiser_name}</p>}
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, color: st.color, background: st.bg, border: `1px solid ${st.border}`, flexShrink: 0 }}>{st.label}</span>
                    </div>

                    {/* Stats strip */}
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {ad.category && (
                        <div style={{ padding: '6px 12px', background: '#f8fafc', borderRadius: 10, border: '1px solid #e5e7eb' }}>
                          <span style={{ fontSize: 11, fontWeight: 600, color: '#374151' }}>📁 {ad.category}</span>
                        </div>
                      )}
                      {ad.cta_text && (
                        <div style={{ padding: '6px 12px', background: '#f8fafc', borderRadius: 10, border: '1px solid #e5e7eb' }}>
                          <span style={{ fontSize: 11, fontWeight: 600, color: '#374151' }}>🔘 {ad.cta_text}</span>
                        </div>
                      )}
                      <div style={{ padding: '6px 12px', background: '#f8fafc', borderRadius: 10, border: '1px solid #e5e7eb' }}>
                        <span style={{ fontSize: 11, fontWeight: 600, color: '#374151' }}>📅 {new Date(ad.created_at).toLocaleDateString('en-US', { dateStyle: 'medium' })}</span>
                      </div>
                    </div>

                    {/* Description */}
                    {ad.description && (
                      <div style={{ background: '#f8fafc', borderRadius: 12, padding: '12px 14px', border: '1px solid #e5e7eb' }}>
                        <p style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 6px' }}>Description</p>
                        <p style={{ fontSize: 13, color: '#374151', margin: 0, lineHeight: 1.6, whiteSpace: 'pre-line', wordBreak: 'break-word' }}>{ad.description}</p>
                      </div>
                    )}

                    {/* Destination URL */}
                    {ad.link && (
                      <div style={{ background: '#f8fafc', borderRadius: 12, padding: '12px 14px', border: '1px solid #e5e7eb' }}>
                        <p style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 6px' }}>Destination URL</p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', borderRadius: 8, border: '1px solid #d1fae5', padding: '7px 12px' }}>
                          <p style={{ fontSize: 12, color: '#3b82f6', margin: 0, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ad.link}</p>
                          <a href={ad.link} target="_blank" rel="noopener noreferrer" style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, color: '#059669', textDecoration: 'none', padding: '3px 10px', background: '#ecfdf5', borderRadius: 6 }}>
                            <ExternalLink style={{ width: 11, height: 11 }} /> Open ↗
                          </a>
                        </div>
                      </div>
                    )}

                    {/* Payment receipt */}
                    <div style={{ background: 'linear-gradient(135deg,#fffbeb,#fef3c7)', borderRadius: 12, padding: '12px 14px', border: '1px solid #fde68a' }}>
                      <p style={{ fontSize: 10, fontWeight: 700, color: '#b45309', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 8px' }}>💳 Payment Receipt</p>
                      {ad.slip_url ? (
                        <>
                          <div style={{ display: 'flex', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
                            {ad.amount_lkr && (
                              <div style={{ background: '#fff', borderRadius: 8, padding: '6px 12px', border: '1px solid #fde68a' }}>
                                <p style={{ fontSize: 9, color: '#9ca3af', margin: '0 0 1px', fontWeight: 600, textTransform: 'uppercase' }}>Amount</p>
                                <p style={{ fontSize: 15, fontWeight: 800, color: '#059669', margin: 0 }}>Rs {Number(ad.amount_lkr).toLocaleString()}</p>
                              </div>
                            )}
                            {ad.payment_ref && (
                              <div style={{ background: '#fff', borderRadius: 8, padding: '6px 12px', border: '1px solid #fde68a' }}>
                                <p style={{ fontSize: 9, color: '#9ca3af', margin: '0 0 1px', fontWeight: 600, textTransform: 'uppercase' }}>Ref</p>
                                <p style={{ fontSize: 12, fontWeight: 700, color: '#374151', margin: 0, fontFamily: 'monospace' }}>{ad.payment_ref}</p>
                              </div>
                            )}
                          </div>
                          <div onClick={() => setLightbox(ad.slip_url!)} style={{ cursor: 'zoom-in', borderRadius: 8, overflow: 'hidden', border: '2px solid #fde68a', maxHeight: 200 }}>
                            <img src={ad.slip_url} alt="Receipt" style={{ width: '100%', objectFit: 'cover', display: 'block' }} />
                          </div>
                          <a href={ad.slip_url} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, marginTop: 6, fontSize: 11, fontWeight: 600, color: '#b45309', textDecoration: 'none' }}>
                            <ExternalLink style={{ width: 11, height: 11 }} /> Open receipt in new tab
                          </a>
                        </>
                      ) : (
                        <p style={{ fontSize: 12, color: '#78350f', margin: 0, lineHeight: 1.6 }}>
                          No receipt uploaded yet. The advertiser&rsquo;s payment slip will appear here once submitted.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action bar */}
                <div style={{ flexShrink: 0, borderTop: isPending ? '1px solid #fde68a' : isRejected ? '1px solid #fecaca' : '1px solid #d1fae5', padding: '12px 20px', background: isPending ? '#fffdf5' : isRejected ? '#fff5f5' : '#f8fffe', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button onClick={() => void handleDelete(ad.id)} disabled={!!acting} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '8px 14px', borderRadius: 10, fontSize: 12, fontWeight: 600, color: '#9ca3af', background: '#f3f4f6', border: 'none', cursor: acting ? 'not-allowed' : 'pointer', opacity: acting ? 0.5 : 1 }}>
                    Delete
                  </button>
                  <div style={{ flex: 1 }} />
                  {!isActive && (
                    <button onClick={() => void handleStatus(ad.id, 'active')} disabled={!!acting} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 22px', borderRadius: 10, fontSize: 13, fontWeight: 700, color: '#fff', background: 'linear-gradient(135deg,#10b981,#059669)', border: 'none', cursor: acting ? 'not-allowed' : 'pointer', opacity: acting ? 0.5 : 1, boxShadow: '0 4px 14px rgba(16,185,129,0.35)' }}>
                      <CheckCircle style={{ width: 14, height: 14 }} /> {isActingOnAd ? 'Processing…' : 'Approve & Go Live'}
                    </button>
                  )}
                  {!isRejected && (
                    <button onClick={() => void handleStatus(ad.id, 'rejected')} disabled={!!acting} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 22px', borderRadius: 10, fontSize: 13, fontWeight: 700, color: '#fff', background: '#ef4444', border: 'none', cursor: acting ? 'not-allowed' : 'pointer', opacity: acting ? 0.5 : 1, boxShadow: '0 4px 12px rgba(239,68,68,0.25)' }}>
                      <XCircle style={{ width: 14, height: 14 }} /> Reject Ad
                    </button>
                  )}
                </div>
              </div>
            );
          })() : (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#fff', borderRadius: 20, border: '1px solid #d1fae5', color: '#9ca3af', gap: 14 }}>
              <Megaphone style={{ width: 52, height: 52, opacity: 0.18 }} />
              <p style={{ fontSize: 14, fontWeight: 600, margin: 0 }}>Select an ad from the list</p>
              <p style={{ fontSize: 12, margin: 0 }}>or create a new one</p>
              <button onClick={() => { setShowCreate(true); setSelectedAd(null); }} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 18px', borderRadius: 10, fontSize: 13, fontWeight: 600, color: '#fff', background: 'linear-gradient(135deg,#10b981,#059669)', border: 'none', cursor: 'pointer' }}>
                + New Ad
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

type Section = 'overview' | 'contact' | 'monitoring' | 'payments' | 'listings' | 'expiring' | 'ads' | 'users';

const navItems = [
  { key: 'overview'   as Section, label: 'Overview',          icon: <LayoutDashboard className="h-5 w-5" /> },
  { key: 'listings'   as Section, label: 'Listings',          icon: <ListChecks className="h-5 w-5" /> },
  { key: 'users'      as Section, label: 'Users',             icon: <Users className="h-5 w-5" /> },
  { key: 'ads'        as Section, label: 'Sponsored Ads',     icon: <Megaphone className="h-5 w-5" /> },
  { key: 'expiring'   as Section, label: 'Expiring Soon',     icon: <Clock className="h-5 w-5" /> },
  { key: 'payments'   as Section, label: 'Payment Approvals', icon: <CreditCard className="h-5 w-5" /> },
  { key: 'monitoring' as Section, label: 'Monitoring',        icon: <Activity className="h-5 w-5" /> },
  { key: 'contact'    as Section, label: 'Contact',           icon: <Mail className="h-5 w-5" /> },
];

export default function AdminDashboard() {
  const { admin, adminLogout, isAdminLoggedIn, isReady } = useAdmin();
  const router = useRouter();
  const [activeSection, setActiveSection] = useState<Section>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [contactSearch, setContactSearch] = useState('');
  const [stats, setStats] = useState<{
    total_users: number;
    total_listings: number;
    active_listings: number;
    total_revenue_lkr: number;
    pending_payments: number;
  } | null>(null);
  const [trafficData,   setTrafficData]   = useState<TrafficPoint[]>([]);
  const [categoryData,  setCategoryData]  = useState<CategoryPoint[]>([]);
  const [revenueData,   setRevenueData]   = useState<RevenuePoint[]>([]);
  const [recentActivity, setRecentActivity] = useState<ActivityItem[]>([]);
  const [statsLoading, setStatsLoading]   = useState(true);
  const [conversations] = useState<Conversation[]>([]);

  useEffect(() => {
    if (!isReady) return;
    const adminDashPath = process.env.NEXT_PUBLIC_ADMIN_PATH || 'slbk-portal-9x2m/dashboard';
    if (!isAdminLoggedIn) { router.push(`/${adminDashPath.split('/')[0]}`); return; }

    setStatsLoading(true);
    fetch('/api/admin/stats', { credentials: 'include' })
      .then((r) => r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`)))
      .then((data) => {
        /* ── Summary (now always nested under data.summary) ── */
        if (data.summary) setStats(data.summary);

        /* ── Category breakdown ── */
        const categories = (data.category_breakdown ?? []).map((row: { category: string | null; count: string | number }) => {
          const key   = String(row.category ?? 'other');
          const label = key.charAt(0).toUpperCase() + key.slice(1);
          return { name: label, value: Number(row.count ?? 0), color: CATEGORY_COLORS[key] ?? '#6b7280' } as CategoryPoint;
        });
        setCategoryData(categories);

        /* ── Revenue by month ── */
        const revenue = (data.revenue_by_month ?? []).map((row: { month: string; revenue: string | number }) => {
          const date = new Date(`${row.month}-01T00:00:00`);
          return {
            month: isNaN(date.getTime()) ? row.month : date.toLocaleString('en-US', { month: 'short' }),
            revenue: Number(row.revenue ?? 0),
          } as RevenuePoint;
        });
        setRevenueData(revenue);

        /* ── Traffic by month ── */
        const traffic = (data.traffic_by_month ?? []).map((row: { month: string; visits: number; bookings: number }) => ({
          month: row.month, visits: row.visits ?? 0, bookings: row.bookings ?? 0,
        } as TrafficPoint));
        setTrafficData(traffic);

        /* ── Recent activity ── */
        const activity = (data.recent_activity ?? []).map((row: { type: string; label: string; at: string }, i: number) => {
          const isUser = row.type === 'user';
          return {
            id:      `${row.type}-${row.at}-${i}`,
            message: isUser ? `New user: ${row.label}` : `New listing: ${row.label}`,
            time:    row.at ? new Date(row.at).toLocaleString() : '',
            icon:    isUser ? <Users className="h-4 w-4" /> : <Megaphone className="h-4 w-4" />,
            color:   isUser ? '#10b981' : '#34d399',
          } as ActivityItem;
        });
        setRecentActivity(activity);
      })
      .catch((err) => {
        console.error('[AdminDashboard] stats fetch failed:', err);
        setStats(null);
        setCategoryData([]);
        setRevenueData([]);
        setTrafficData([]);
        setRecentActivity([]);
      })
      .finally(() => setStatsLoading(false));
  }, [isReady, isAdminLoggedIn, router]);

  if (!isReady || !isAdminLoggedIn) return null;

  const handleLogout = () => {
    adminLogout();
    const adminDashPath = process.env.NEXT_PUBLIC_ADMIN_PATH || 'slbk-portal-9x2m/dashboard';
    router.push(`/${adminDashPath.split('/')[0]}`);
  };

  const handleViewWebsite = async () => {
    try {
      const res = await fetch('/api/admin/view-as-user', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to establish session');
      window.open('/', '_blank', 'noopener');
    } catch {
      toast.error('Could not open website — please try again.');
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: '#f8fffe' }}>
      {/* Sidebar */}
      <aside
        className="fixed top-0 left-0 h-full z-40 transition-all duration-300 shadow-2xl"
        style={{
          width: sidebarOpen ? '280px' : '80px',
          background: 'linear-gradient(180deg, #ecfdf5 0%, #d1fae5 50%, #a7f3d0 100%)',
        }}
      >
        {/* Logo */}
        <div className="flex items-center justify-center px-3 py-6 border-b border-gray-900/10">
          {sidebarOpen ? (
            <div className="w-full flex flex-col items-center gap-3 py-8">
              <Image src={logoImage} alt="SLbooking" height={500} width={2000} className="w-full h-auto max-h-[500px] object-contain drop-shadow-lg px-4" priority />
              <div className="text-center">
                <h2 className="text-gray-900 mb-1" style={{ fontWeight: 700, fontSize: '1.25rem' }}>SLbooking Admin</h2>
                <p className="text-gray-500 text-xs">Dashboard Control Panel</p>
              </div>
            </div>
          ) : (
            <Image src={logoImage} alt="SLbooking" height={64} width={256} className="h-16 w-auto object-contain drop-shadow-sm" priority />
          )}
        </div>

        {/* Nav Items */}
        <nav className="flex-1 px-3 py-6 space-y-1.5">
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => setActiveSection(item.key)}
              className="w-full flex items-center gap-3 px-3 py-3 rounded-2xl transition-all duration-200 text-left"
              style={{
                background: activeSection === item.key ? 'rgba(255,255,255,0.5)' : 'transparent',
                color: activeSection === item.key ? '#047857' : '#6b7280',
                boxShadow: activeSection === item.key ? '0 4px 12px rgba(0,0,0,0.08)' : 'none',
              }}
              onMouseEnter={(e) => { if (activeSection !== item.key) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.25)'; }}
              onMouseLeave={(e) => { if (activeSection !== item.key) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
              title={!sidebarOpen ? item.label : undefined}
            >
              <span className="flex-shrink-0">{item.icon}</span>
              {sidebarOpen && <span className="text-sm" style={{ fontWeight: activeSection === item.key ? 700 : 500, whiteSpace: 'nowrap' }}>{item.label}</span>}
              {sidebarOpen && activeSection === item.key && <ChevronRight className="h-4 w-4 ml-auto opacity-60" />}
            </button>
          ))}
        </nav>

        {/* Admin Info + Logout */}
        <div className="px-3 pb-6 space-y-2">
          <div className="flex items-center gap-3 px-3 py-3 rounded-2xl" style={{ background: 'rgba(255,255,255,0.3)' }}>
            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white text-sm flex-shrink-0" style={{ fontWeight: 700 }}>
              A
            </div>
            {sidebarOpen && (
              <div className="overflow-hidden">
                <p className="text-gray-900 text-sm" style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{admin?.name}</p>
                <p className="text-gray-700 text-xs" style={{ whiteSpace: 'nowrap' }}>{admin?.role}</p>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-2xl transition-all text-left"
            style={{ color: '#6b7280' }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,0.15)'; (e.currentTarget as HTMLElement).style.color = '#dc2626'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#6b7280'; }}
          >
            <LogOut className="h-5 w-5 flex-shrink-0" />
            {sidebarOpen && <span className="text-sm">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden" style={{ marginLeft: sidebarOpen ? '280px' : '80px', transition: 'margin-left 0.3s' }}>
        {/* Top Bar */}
        <header className="bg-white border-b border-emerald-100 px-6 py-4 flex items-center justify-between shadow-sm flex-shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-xl hover:bg-emerald-50 transition-colors"
              title={sidebarOpen ? 'Minimize sidebar' : 'Expand sidebar'}
            >
              <div className="w-5 h-4 flex flex-col justify-between">
                <div className="h-0.5 bg-gray-500 rounded-full transition-all" style={{ width: sidebarOpen ? '100%' : '60%' }} />
                <div className="h-0.5 bg-gray-500 rounded-full w-full" />
                <div className="h-0.5 bg-gray-500 rounded-full transition-all" style={{ width: sidebarOpen ? '100%' : '80%' }} />
              </div>
            </button>
            <div>
              <h1 className="text-gray-900 capitalize" style={{ fontWeight: 700 }}>
                {navItems.find((n) => n.key === activeSection)?.label}
              </h1>
              <p className="text-xs text-gray-400">SLbooking Admin Portal</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleViewWebsite}
              className="text-xs text-emerald-600 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl hover:bg-emerald-100 transition-colors"
              style={{ fontWeight: 500 }}
            >
              View Website ↗
            </button>
            <button className="relative p-2 rounded-xl hover:bg-emerald-50 transition-colors">
              <Bell className="h-5 w-5 text-gray-500" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500" />
            </button>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 rounded-xl border border-emerald-100">
              <Shield className="h-4 w-4 text-emerald-500" />
              <span className="text-xs text-emerald-700" style={{ fontWeight: 600 }}>{admin?.role}</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          {activeSection === 'users'      && <UsersSection />}
          {activeSection === 'overview' && (
            <OverviewSection
              stats={stats}
              statsLoading={statsLoading}
              trafficData={trafficData}
              revenueData={revenueData}
              categoryData={categoryData}
              recentActivity={recentActivity}
            />
          )}
          {activeSection === 'listings'   && (
            <ListingsSection
              onContactUser={(name, email) => {
                setContactSearch(name || email);
                setActiveSection('contact');
              }}
            />
          )}
          {activeSection === 'ads'        && <AdsSection />}
          {activeSection === 'expiring'   && <ExpiringSection />}
          {activeSection === 'payments'   && <PaymentApprovalsSection />}
          {activeSection === 'monitoring' && <MonitoringSection />}
          {activeSection === 'contact'    && (
            <ContactSection
              autoSearch={contactSearch}
              onAutoSearchDone={() => setContactSearch('')}
            />
          )}
        </main>
      </div>
    </div>
  );
}

