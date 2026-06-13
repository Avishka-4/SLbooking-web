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
  Eye,
  FileText,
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
  User,
  Users,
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
import { toast } from 'sonner';
import logoImage from '@/imports/Green_and_White_Circle_Modern_Organic_Shop_Logo_(1).svg';

const CATEGORY_COLORS: Record<string, string> = {
  rentals: '#34d399',
  vehicles: '#10b981',
  tutoring: '#6ee7b7',
  lifestyle: '#a7f3d0',
  business: '#059669',
  lands: '#22c55e',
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
    lifestyle: Star, business: Briefcase, land: MapPin,
  };
  const Icon = map[cat] ?? Home;
  return <Icon className={cls} />;
}

function ListingsSection({ onContactUser }: { onContactUser?: (name: string, email: string) => void }) {
  type ListingRow = {
    id: string; user_id: string; category: string; title: string; description: string | null;
    price: number | null; price_unit: string | null; district: string; province: string;
    address: string | null; status: string; is_featured: boolean; expires_at: string | null;
    view_count: number; created_at: string; updated_at: string;
    host_name: string | null; host_email: string | null; host_avatar: string | null;
    host_phone: string | null; images: string[]; avg_rating: number; review_count: number;
  };
  type PaymentRow = {
    id: string; listing_id: string | null; amount_lkr: number; payment_method: string | null;
    payment_ref: string | null; status: string; slip_url: string | null; created_at: string;
    user_name: string; user_email: string; package_name: string | null;
    duration_days: number | null; is_featured: boolean | null;
  };
  type DisplayStatus = 'pending' | 'success' | 'failure' | 'active' | 'draft' | 'suspended' | 'expired';

  const CATEGORIES = ['all', 'rental', 'vehicle', 'tutoring', 'lifestyle', 'business', 'land'] as const;
  type CategoryFilter = typeof CATEGORIES[number];
  const STATUSES = ['all', 'pending', 'success', 'failure', 'active', 'draft', 'suspended', 'expired'] as const;
  type StatusFilter = typeof STATUSES[number];

  type CombinedRow = ListingRow & { payment: PaymentRow | null; displayStatus: DisplayStatus };

  const SS: Record<string, { label: string; color: string; bg: string; border: string }> = {
    pending:   { label: 'Pending',   color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
    success:   { label: 'Success',   color: '#059669', bg: '#ecfdf5', border: '#a7f3d0' },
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

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [listRes, payRes] = await Promise.all([
        api.get<{ data: ListingRow[] }>('/api/admin/listings?limit=200'),
        api.get<{ data: PaymentRow[] }>('/api/admin/payments?status=all&limit=200'),
      ]);
      setListings(listRes.data ?? []);
      setPayments(payRes.data ?? []);
    } catch {/* silent */} finally { setLoading(false); }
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
    if (pmt?.status === 'pending_verification') displayStatus = 'pending';
    else if (pmt?.status === 'completed')        displayStatus = 'success';
    else if (pmt?.status === 'failed')           displayStatus = 'failure';
    else                                          displayStatus = l.status as DisplayStatus;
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
        (r.host_email ?? '').toLowerCase().includes(q),
      );
    }
    return rows;
  }, [combined, category, statusFilter, search]);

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

  const HDRS = ['Listing / Ad', 'Receipt', 'Status', 'Expiring', 'Contact'];
  const COL  = '1fr 80px 185px 125px 70px';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Lightbox */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.9)', padding: 16 }}
        >
          <button
            onClick={() => setLightbox(null)}
            style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: '50%', width: 36, height: 36, cursor: 'pointer', color: '#fff', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >✕</button>
          <img src={lightbox} alt="Receipt" onClick={e => e.stopPropagation()} style={{ maxWidth: '90vw', maxHeight: '90vh', objectFit: 'contain', borderRadius: 12 }} />
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ fontWeight: 700, fontSize: '1.5rem', color: '#0f172a', margin: 0 }}>All Listings</h2>
          <p style={{ color: '#64748b', fontSize: 14, marginTop: 4 }}>Browse, filter and manage all listings</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {pendingCount > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 14px', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 12 }}>
              <Bell style={{ width: 14, height: 14, color: '#d97706' }} />
              <span style={{ fontSize: 13, fontWeight: 600, color: '#b45309' }}>
                {pendingCount} pending payment{pendingCount !== 1 ? 's' : ''} to verify
              </span>
            </div>
          )}
          <button
            onClick={() => { void load(); }}
            style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 14px', background: '#ecfdf5', border: '1px solid #d1fae5', borderRadius: 12, fontSize: 13, fontWeight: 600, color: '#059669', cursor: 'pointer' }}
          >
            <Loader2 style={{ width: 13, height: 13, animation: loading ? 'spin 1s linear infinite' : 'none' }} />
            Refresh
          </button>
        </div>
      </div>

      {/* Category tabs */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
        {CATEGORIES.map(cat => {
          const count = cat === 'all' ? combined.length : combined.filter(r => r.category === cat).length;
          return (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              style={{
                display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', flexShrink: 0,
                borderRadius: 12, fontSize: 13, fontWeight: category === cat ? 700 : 500,
                border: `1px solid ${category === cat ? '#10b981' : '#e5e7eb'}`,
                background: category === cat ? '#10b981' : '#fff',
                color: category === cat ? '#fff' : '#6b7280', cursor: 'pointer',
              }}
            >
              {cat === 'all' ? <ListChecks style={{ width: 14, height: 14 }} /> : <CatIcon cat={cat} cls="h-3.5 w-3.5" />}
              {cat === 'all' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1)}
              <span style={{ fontSize: 10, borderRadius: 20, padding: '1px 7px', fontWeight: 700, background: category === cat ? 'rgba(255,255,255,0.25)' : '#f0fdf4', color: category === cat ? '#fff' : '#059669' }}>{count}</span>
            </button>
          );
        })}
      </div>

      {/* Filters bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 200px', minWidth: 180 }}>
          <Search style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 14, height: 14, color: '#9ca3af' }} />
          <input
            type="text"
            placeholder="Search listings, host…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: '100%', paddingLeft: 30, paddingRight: 10, paddingTop: 8, paddingBottom: 8, background: '#f3f4f6', border: '1px solid #e5e7eb', borderRadius: 10, fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
          />
        </div>
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          {STATUSES.map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              style={{
                fontSize: 11, padding: '5px 12px', borderRadius: 20, cursor: 'pointer', border: 'none',
                background: statusFilter === s ? (SS[s]?.bg ?? '#f0fdf4') : '#f3f4f6',
                color: statusFilter === s ? (SS[s]?.color ?? '#059669') : '#6b7280',
                fontWeight: statusFilter === s ? 700 : 400,
                outline: statusFilter === s ? `1.5px solid ${SS[s]?.border ?? '#d1fae5'}` : 'none',
              }}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #d1fae5', boxShadow: '0 2px 12px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
        {/* Header row */}
        <div style={{ display: 'grid', gridTemplateColumns: COL, padding: '12px 20px', background: '#f8fffe', borderBottom: '1px solid #d1fae5' }}>
          {HDRS.map(h => (
            <span key={h} style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em' }}>{h}</span>
          ))}
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '48px 0' }}>
            <Loader2 className="animate-spin" style={{ width: 28, height: 28, color: '#9ca3af' }} />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '48px 0', color: '#9ca3af', gap: 8 }}>
            <ListChecks style={{ width: 32, height: 32, opacity: 0.3 }} />
            <p style={{ fontSize: 13 }}>No listings found</p>
          </div>
        ) : filtered.map((row, idx) => {
          const st = SS[row.displayStatus] ?? SS.draft;
          const isActing = actionLoading === row.id || actionLoading === (row.payment?.id ?? '__');
          const thumb = Array.isArray(row.images) && row.images.length > 0 ? row.images[0] : null;
          return (
            <div
              key={row.id}
              style={{
                display: 'grid', gridTemplateColumns: COL, padding: '14px 20px', alignItems: 'center',
                borderBottom: idx < filtered.length - 1 ? '1px solid #f0fdf4' : 'none',
                background: row.displayStatus === 'pending' ? '#fffdf5' : 'transparent',
                opacity: isActing ? 0.6 : 1, transition: 'background 0.15s',
              }}
            >
              {/* Listing / Ad */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                {thumb ? (
                  <img src={thumb} alt="" style={{ width: 40, height: 40, borderRadius: 10, objectFit: 'cover', flexShrink: 0, border: '1px solid #e5e7eb' }} />
                ) : (
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg,#ecfdf5,#d1fae5)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#059669' }}>
                    <CatIcon cat={row.category} cls="h-4 w-4" />
                  </div>
                )}
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontSize: 13, fontWeight: 600, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>
                    {row.is_featured && <Star style={{ width: 10, height: 10, color: '#f59e0b', marginRight: 3 }} />}
                    {row.title}
                  </p>
                  <p style={{ fontSize: 11, color: '#6b7280', margin: 0 }}>{row.district} · {row.host_name ?? 'Unknown'}</p>
                  <p style={{ fontSize: 10, color: '#9ca3af', margin: 0 }}>{row.category}</p>
                </div>
              </div>

              {/* Receipt */}
              <div>
                {row.payment?.slip_url ? (
                  <button
                    onClick={() => setLightbox(row.payment!.slip_url!)}
                    title="View receipt"
                    style={{ padding: 0, background: 'none', border: 'none', cursor: 'pointer', borderRadius: 8, overflow: 'hidden' }}
                  >
                    <img src={row.payment.slip_url} alt="Receipt" style={{ width: 56, height: 44, objectFit: 'cover', borderRadius: 8, border: '1.5px solid #fde68a' }} />
                  </button>
                ) : (
                  <span style={{ fontSize: 10, color: '#9ca3af', background: '#f3f4f6', padding: '3px 8px', borderRadius: 20 }}>None</span>
                )}
              </div>

              {/* Status */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ alignSelf: 'flex-start', fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20, color: st.color, background: st.bg, border: `1px solid ${st.border}` }}>
                  {st.label}
                </span>
                {row.displayStatus === 'pending' && row.payment && (
                  <div style={{ display: 'flex', gap: 5 }}>
                    <button
                      onClick={() => void handlePaymentAction(row.payment!.id, 'verify')}
                      disabled={!!actionLoading}
                      style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700, color: '#fff', background: 'linear-gradient(135deg,#10b981,#059669)', border: 'none', cursor: actionLoading ? 'not-allowed' : 'pointer', opacity: actionLoading ? 0.5 : 1 }}
                    >
                      <CheckCircle style={{ width: 11, height: 11 }} /> Approve
                    </button>
                    <button
                      onClick={() => void handlePaymentAction(row.payment!.id, 'reject')}
                      disabled={!!actionLoading}
                      style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700, color: '#fff', background: '#ef4444', border: 'none', cursor: actionLoading ? 'not-allowed' : 'pointer', opacity: actionLoading ? 0.5 : 1 }}
                    >
                      <XCircle style={{ width: 11, height: 11 }} /> Reject
                    </button>
                  </div>
                )}
                {(row.displayStatus === 'active' || row.displayStatus === 'success') && (
                  <button
                    onClick={() => void handleListingStatus(row.id, 'suspended')}
                    disabled={!!actionLoading}
                    style={{ alignSelf: 'flex-start', padding: '4px 10px', borderRadius: 8, fontSize: 11, fontWeight: 600, color: '#dc2626', background: '#fef2f2', border: '1px solid #fecaca', cursor: actionLoading ? 'not-allowed' : 'pointer', opacity: actionLoading ? 0.5 : 1 }}
                  >
                    Suspend
                  </button>
                )}
                {(row.displayStatus === 'draft' || row.displayStatus === 'suspended' || row.displayStatus === 'failure') && (
                  <button
                    onClick={() => void handleListingStatus(row.id, 'active')}
                    disabled={!!actionLoading}
                    style={{ alignSelf: 'flex-start', padding: '4px 10px', borderRadius: 8, fontSize: 11, fontWeight: 600, color: '#059669', background: '#ecfdf5', border: '1px solid #a7f3d0', cursor: actionLoading ? 'not-allowed' : 'pointer', opacity: actionLoading ? 0.5 : 1 }}
                  >
                    Activate
                  </button>
                )}
              </div>

              {/* Expiring */}
              <div>
                {row.expires_at ? (
                  <>
                    <p style={{ fontSize: 12, fontWeight: 600, color: '#374151', margin: 0 }}>
                      {new Date(row.expires_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                    <p style={{ fontSize: 10, margin: 0, color: (() => { const d = (new Date(row.expires_at).getTime() - Date.now()) / 86400000; return d < 0 ? '#dc2626' : d < 7 ? '#d97706' : '#9ca3af'; })() }}>
                      {(() => { const d = Math.ceil((new Date(row.expires_at).getTime() - Date.now()) / 86400000); return d < 0 ? 'Expired' : `${d}d left`; })()}
                    </p>
                  </>
                ) : (
                  <span style={{ fontSize: 11, color: '#9ca3af' }}>—</span>
                )}
              </div>

              {/* Contact */}
              <div>
                <button
                  onClick={() => onContactUser?.(row.host_name ?? '', row.host_email ?? '')}
                  title={`Message ${row.host_name ?? 'user'}`}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: 10, background: '#eff6ff', border: '1px solid #bfdbfe', cursor: 'pointer', color: '#3b82f6' }}
                >
                  <MessageSquare style={{ width: 16, height: 16 }} />
                </button>
              </div>
            </div>
          );
        })}

        {/* Footer */}
        <div style={{ padding: '10px 20px', borderTop: '1px solid #f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <p style={{ fontSize: 12, color: '#9ca3af', margin: 0 }}>{filtered.length} listing{filtered.length !== 1 ? 's' : ''}</p>
          {pendingCount > 0 && (
            <p style={{ fontSize: 12, fontWeight: 600, color: '#b45309', margin: 0 }}>{pendingCount} pending verification</p>
          )}
        </div>
      </div>
    </div>
  );
}

function PaymentApprovalsSection() {
  type PaymentRow = {
    id: string;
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
                  <span className="text-xs px-3 py-1 rounded-full capitalize" style={{ color: statusColors[selectedPayment.status], background: statusBg[selectedPayment.status], fontWeight: 500 }}>
                    {statusLabel[selectedPayment.status]}
                  </span>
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
                {(selectedPayment.listing_title || selectedPayment.package_name) && (
                  <div className="mt-3 p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                    <p className="text-xs text-emerald-600 mb-1" style={{ fontWeight: 600 }}>Listing / Package</p>
                    <p className="text-sm text-gray-900 font-semibold">{selectedPayment.listing_title ?? selectedPayment.package_name}</p>
                    {selectedPayment.listing_category && <p className="text-xs text-gray-500 mt-1 capitalize">{selectedPayment.listing_category}</p>}
                  </div>
                )}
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

type Section = 'overview' | 'contact' | 'monitoring' | 'payments' | 'listings' | 'expiring';

const navItems = [
  { key: 'overview'  as Section, label: 'Overview',          icon: <LayoutDashboard className="h-5 w-5" /> },
  { key: 'listings'  as Section, label: 'Listings',          icon: <ListChecks className="h-5 w-5" /> },
  { key: 'expiring'  as Section, label: 'Expiring Soon',     icon: <Clock className="h-5 w-5" /> },
  { key: 'payments'  as Section, label: 'Payment Approvals', icon: <CreditCard className="h-5 w-5" /> },
  { key: 'monitoring' as Section, label: 'Monitoring',       icon: <Activity className="h-5 w-5" /> },
  { key: 'contact'   as Section, label: 'Contact',           icon: <Mail className="h-5 w-5" /> },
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
            <a href="/" target="_blank" className="text-xs text-emerald-600 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl hover:bg-emerald-100 transition-colors" style={{ fontWeight: 500 }}>
              View Website â†—
            </a>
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

