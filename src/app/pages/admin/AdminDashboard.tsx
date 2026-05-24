'use client'

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState, useRef, useEffect, type ReactNode } from 'react';
import {
  Activity,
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
  LayoutDashboard,
  ListChecks,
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
function StatCard({ icon, label, value, change, color }: { icon: ReactNode; label: string; value: string; change: string; color: string }) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-emerald-50 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}20`, color }}>
          {icon}
        </div>
        {change && <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">{change}</span>}
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500 mt-1">{label}</p>
    </div>
  );
}

function OverviewSection({
  stats,
  trafficData,
  revenueData,
  categoryData,
  recentActivity,
}: {
  stats: { total_users: number; total_listings: number; active_listings: number; total_revenue_lkr: number } | null;
  trafficData: TrafficPoint[];
  revenueData: RevenuePoint[];
  categoryData: CategoryPoint[];
  recentActivity: ActivityItem[];
}) {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-gray-900" style={{ fontWeight: 700, fontSize: '1.5rem' }}>Platform Overview</h2>
          <p className="text-gray-500 text-sm mt-1">Real-time analytics and performance metrics</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500 bg-white border border-emerald-100 rounded-xl px-4 py-2">
          <Calendar className="h-4 w-4 text-emerald-500" />
          <span>March 2026</span>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<Users className="h-5 w-5" />} label="Total Users" value={stats ? stats.total_users.toLocaleString() : 'â€”'} change="" color="#10b981" />
        <StatCard icon={<ListChecks className="h-5 w-5" />} label="Active Listings" value={stats ? stats.active_listings.toLocaleString() : 'â€”'} change="" color="#059669" />
        <StatCard icon={<CheckCircle className="h-5 w-5" />} label="Total Listings" value={stats ? stats.total_listings.toLocaleString() : 'â€”'} change="" color="#047857" />
        <StatCard icon={<DollarSign className="h-5 w-5" />} label="Total Revenue" value={stats ? `Rs ${(stats.total_revenue_lkr / 1000).toFixed(0)}K` : 'â€”'} change="" color="#065f46" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="grid grid-cols-2 gap-4">
          <StatCard icon={<Star className="h-5 w-5" />} label="Avg Rating" value="â€”" change="" color="#34d399" />
          <StatCard icon={<Eye className="h-5 w-5" />} label="Page Views" value="â€”" change="" color="#6ee7b7" />
          <StatCard icon={<Clock className="h-5 w-5" />} label="Pending Reviews" value="â€”" change="" color="#10b981" />
          <StatCard icon={<MessageSquare className="h-5 w-5" />} label="Open Tickets" value="â€”" change="" color="#059669" />
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-emerald-100">
          <h3 className="text-gray-900 mb-1" style={{ fontWeight: 600 }}>Traffic & Bookings</h3>
          <p className="text-xs text-gray-400 mb-4">Last 6 months</p>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={trafficData}>
              <defs>
                <linearGradient id="visitGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} key="visitGrad-start" />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} key="visitGrad-end" />
                </linearGradient>
                <linearGradient id="bookGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.3} key="bookGrad-start" />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0} key="bookGrad-end" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #d1fae5', fontSize: '12px' }} />
              <Area type="monotone" dataKey="visits" stroke="#10b981" strokeWidth={2.5} fill="url(#visitGrad)" name="Visits" />
              <Area type="monotone" dataKey="bookings" stroke="#059669" strokeWidth={2.5} fill="url(#bookGrad)" name="Bookings" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 shadow-sm border border-emerald-100">
          <h3 className="text-gray-900 mb-1" style={{ fontWeight: 600 }}>Monthly Revenue</h3>
          <p className="text-xs text-gray-400 mb-4">Platform earnings (Rs)</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={revenueData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #d1fae5', fontSize: '12px' }} formatter={(v: number) => [`Rs ${v.toLocaleString()}`, 'Revenue']} />
              <Bar dataKey="revenue" radius={[8, 8, 0, 0]}>
                {revenueData.map((_, i) => (
                  <Cell key={`revenue-bar-${i}`} fill={i === revenueData.length - 1 ? '#10b981' : '#d1fae5'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-emerald-100">
          <h3 className="text-gray-900 mb-1" style={{ fontWeight: 600 }}>Listings by Category</h3>
          <p className="text-xs text-gray-400 mb-2">Distribution</p>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={categoryData} cx="50%" cy="50%" innerRadius={45} outerRadius={72} dataKey="value" paddingAngle={3}>
                {categoryData.map((entry, i) => (
                  <Cell key={`category-slice-${i}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #d1fae5', fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {categoryData.map((cat) => (
              <div key={cat.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                  <span className="text-xs text-gray-600">{cat.name}</span>
                </div>
                <span className="text-xs text-gray-900" style={{ fontWeight: 600 }}>{cat.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-sm border border-emerald-100">
        <h3 className="text-gray-900 mb-5" style={{ fontWeight: 600 }}>Recent Activity</h3>
        <div className="space-y-4">
          {recentActivity.length === 0 ? (
            <p className="text-sm text-gray-400">No recent activity yet.</p>
          ) : (
            recentActivity.map((item) => (
              <div key={item.id} className="flex items-start gap-4 p-3 rounded-2xl hover:bg-gray-50 transition-colors">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white flex-shrink-0" style={{ backgroundColor: item.color }}>
                  {item.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-800">{item.message}</p>
                </div>
                <span className="text-xs text-gray-400 flex-shrink-0 mt-0.5">{item.time}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function ContactSection() {
  const { admin } = useAdmin();

  type ConvRow = {
    id: string; listing_id: string | null; listing_title: string | null;
    listing_category: string | null; other_user_id: string;
    other_user_name: string; other_user_avatar: string | null;
    last_message: string | null; unread_count: number; last_message_at: string | null;
  };
  type MsgRow = {
    id: string; conversation_id: string; sender_id: string; body: string;
    attachment_url: string | null; read_at: string | null; created_at: string;
    sender_name?: string; sender_avatar?: string | null;
  };
  type UserResult = { id: string; name: string; email: string; avatar_url: string | null };

  const [conversations, setConversations] = useState<ConvRow[]>([]);
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<MsgRow[]>([]);
  const [convFilter, setConvFilter] = useState('');
  const [msgText, setMsgText] = useState('');
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [sending, setSending] = useState(false);
  const [newConvMode, setNewConvMode] = useState(false);
  const [userQuery, setUserQuery] = useState('');
  const [userResults, setUserResults] = useState<UserResult[]>([]);
  const [userSearching, setUserSearching] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastMsgAt = useRef<string | null>(null);

  const loadConversations = async () => {
    try {
      const res = await api.get<{ data: ConvRow[] }>('/api/conversations');
      setConversations(res.data ?? []);
    } catch { /* silent */ } finally { setLoadingConvs(false); }
  };

  useEffect(() => { void loadConversations(); }, []);

  const stopPolling = () => { if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; } };
  useEffect(() => () => stopPolling(), []);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const openConv = async (id: string) => {
    stopPolling();
    setSelectedConvId(id);
    setNewConvMode(false);
    setLoadingMsgs(true);
    setMessages([]);
    lastMsgAt.current = null;
    try {
      const res = await api.get<{ data: MsgRow[] }>(`/api/conversations/${id}/messages`);
      setMessages(res.data ?? []);
      if (res.data?.length) lastMsgAt.current = res.data[res.data.length - 1].created_at;
    } catch { /* silent */ } finally { setLoadingMsgs(false); }
    pollRef.current = setInterval(async () => {
      try {
        const since = lastMsgAt.current;
        const url = since
          ? `/api/conversations/${id}/messages?since=${encodeURIComponent(since)}`
          : `/api/conversations/${id}/messages`;
        const res = await api.get<{ data: MsgRow[] }>(url);
        if (res.data?.length) {
          setMessages((prev) => {
            const ids = new Set(prev.map((m) => m.id));
            const fresh = res.data.filter((m) => !ids.has(m.id));
            if (!fresh.length) return prev;
            lastMsgAt.current = fresh[fresh.length - 1].created_at;
            return [...prev, ...fresh];
          });
          setConversations((prev) =>
            prev.map((c) => c.id === id
              ? { ...c, last_message: res.data[res.data.length - 1].body, unread_count: 0 }
              : c
            )
          );
        }
      } catch { /* silent */ }
    }, 4000);
  };

  const sendMessage = async () => {
    if (!msgText.trim() || !selectedConvId || sending) return;
    const body = msgText.trim();
    setMsgText('');
    setSending(true);
    try {
      const msg = await api.post<MsgRow>(`/api/conversations/${selectedConvId}/messages`, { body });
      lastMsgAt.current = msg.created_at;
      setMessages((prev) => [...prev, msg]);
      setConversations((prev) =>
        prev.map((c) => c.id === selectedConvId ? { ...c, last_message: body, last_message_at: msg.created_at } : c)
      );
    } catch { setMsgText(body); } finally { setSending(false); }
  };

  useEffect(() => {
    if (!userQuery.trim()) { setUserResults([]); return; }
    const t = setTimeout(async () => {
      setUserSearching(true);
      try {
        const res = await api.get<{ data: UserResult[] }>(
          `/api/admin/users?q=${encodeURIComponent(userQuery)}&limit=8`
        );
        setUserResults((res.data ?? []).filter((u) => u.id !== admin?.id));
      } catch { setUserResults([]); } finally { setUserSearching(false); }
    }, 300);
    return () => clearTimeout(t);
  }, [userQuery, admin?.id]);

  const startConversation = async (user: UserResult) => {
    try {
      const conv = await api.post<ConvRow>('/api/conversations', { other_user_id: user.id });
      setUserQuery(''); setUserResults([]); setNewConvMode(false);
      await loadConversations();
      void openConv(conv.id);
    } catch { alert('Could not start conversation.'); }
  };

  const activeConv = conversations.find((c) => c.id === selectedConvId);
  const filteredConvs = convFilter
    ? conversations.filter((c) => c.other_user_name?.toLowerCase().includes(convFilter.toLowerCase()))
    : conversations;

  const fmtTime = (iso: string | null) => {
    if (!iso) return '';
    const d = new Date(iso);
    const diff = Date.now() - d.getTime();
    if (diff < 86400000) return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-gray-900" style={{ fontWeight: 700, fontSize: '1.5rem' }}>Contact & Messages</h2>
          <p className="text-gray-500 text-sm mt-1">Search users and message them directly</p>
        </div>
        <button
          onClick={() => { setNewConvMode((v) => !v); setUserQuery(''); setUserResults([]); }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold transition-all hover:shadow-md"
          style={{ background: newConvMode ? '#6b7280' : 'linear-gradient(135deg, #10b981, #059669)' }}
        >
          <User className="h-4 w-4" />
          {newConvMode ? 'Cancel' : 'New Message'}
        </button>
      </div>

      <div className="flex gap-6 h-[calc(100vh-300px)] min-h-[500px]">
        {/* Left panel */}
        <div className="w-80 flex-shrink-0 flex flex-col bg-white rounded-3xl shadow-sm border border-emerald-100 overflow-hidden">
          {newConvMode ? (
            <div className="flex flex-col h-full">
              <div className="p-4 border-b border-emerald-50">
                <p className="text-sm font-semibold text-gray-700 mb-3">Search users to message</p>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    autoFocus
                    placeholder="Name or email..."
                    value={userQuery}
                    onChange={(e) => setUserQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-gray-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300 border border-transparent"
                  />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto">
                {userSearching && <p className="text-center text-gray-400 text-sm py-6">Searching…</p>}
                {!userSearching && userQuery && userResults.length === 0 && (
                  <p className="text-center text-gray-400 text-sm py-6">No users found</p>
                )}
                {!userSearching && !userQuery && (
                  <p className="text-center text-gray-400 text-sm py-8">Type a name or email to find users</p>
                )}
                {userResults.map((u) => (
                  <button key={u.id} onClick={() => startConversation(u)}
                    className="w-full flex items-center gap-3 p-4 hover:bg-emerald-50 transition-colors border-b border-gray-50 text-left"
                  >
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm flex-shrink-0"
                      style={{ fontWeight: 700, background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                      {u.name?.[0]?.toUpperCase() ?? 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900 font-semibold truncate">{u.name}</p>
                      <p className="text-xs text-gray-400 truncate">{u.email}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col h-full">
              <div className="p-4 border-b border-emerald-50">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input placeholder="Search conversations..." value={convFilter}
                    onChange={(e) => setConvFilter(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-gray-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300 border border-transparent"
                  />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto">
                {loadingConvs && <p className="text-center text-gray-400 text-sm py-8">Loading…</p>}
                {!loadingConvs && filteredConvs.length === 0 && (
                  <p className="text-center text-gray-400 text-sm py-8 px-4">No conversations yet.<br />Click "New Message" to start one.</p>
                )}
                {filteredConvs.map((conv) => (
                  <button key={conv.id} onClick={() => openConv(conv.id)}
                    className="w-full p-4 text-left hover:bg-emerald-50 transition-colors border-b border-gray-50 relative"
                    style={{ background: selectedConvId === conv.id ? '#f0fdf4' : undefined }}
                  >
                    {selectedConvId === conv.id && (
                      <div className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-emerald-500" />
                    )}
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm flex-shrink-0"
                        style={{ fontWeight: 700, background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                        {conv.other_user_name?.[0]?.toUpperCase() ?? 'U'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm text-gray-900 truncate" style={{ fontWeight: 600 }}>{conv.other_user_name}</span>
                          <span className="text-xs text-gray-400 flex-shrink-0">{fmtTime(conv.last_message_at)}</span>
                        </div>
                        <p className="text-xs text-gray-500 truncate mt-0.5">{conv.last_message ?? 'No messages yet'}</p>
                        {Number(conv.unread_count) > 0 && (
                          <span className="mt-1 inline-flex w-5 h-5 rounded-full bg-emerald-500 text-white text-xs items-center justify-center font-bold">
                            {conv.unread_count}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Chat panel */}
        <div className="flex-1 flex flex-col bg-white rounded-3xl shadow-sm border border-emerald-100 overflow-hidden">
          {!activeConv ? (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400 gap-3">
              <Send className="h-10 w-10 text-emerald-200" />
              <p className="text-sm">Select a conversation or click "New Message" to start one</p>
            </div>
          ) : (
            <>
              <div className="p-5 border-b border-emerald-50 flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white"
                  style={{ fontWeight: 700, background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                  {activeConv.other_user_name?.[0]?.toUpperCase() ?? 'U'}
                </div>
                <div>
                  <p className="text-gray-900" style={{ fontWeight: 600 }}>{activeConv.other_user_name}</p>
                  {activeConv.listing_title && <p className="text-xs text-gray-400">Re: {activeConv.listing_title}</p>}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {loadingMsgs && <p className="text-center text-gray-400 text-sm py-8">Loading messages…</p>}
                {!loadingMsgs && messages.length === 0 && (
                  <p className="text-center text-gray-400 text-sm py-8">No messages yet. Send the first one!</p>
                )}
                {messages.map((msg) => {
                  const isAdmin = msg.sender_id === admin?.id;
                  return (
                    <div key={msg.id} className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}>
                      {!isAdmin && (
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs mr-2 flex-shrink-0 self-end"
                          style={{ fontWeight: 700, background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                          {activeConv.other_user_name?.[0]?.toUpperCase() ?? 'U'}
                        </div>
                      )}
                      <div className="max-w-sm lg:max-w-md">
                        <div className="px-4 py-3 rounded-2xl text-sm leading-relaxed"
                          style={isAdmin
                            ? { background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', borderBottomRightRadius: '4px' }
                            : { background: '#f9fafb', color: '#374151', border: '1px solid #f0fdf4', borderBottomLeftRadius: '4px' }}
                        >{msg.body}</div>
                        <p className={`text-xs text-gray-400 mt-1 ${isAdmin ? 'text-right' : 'text-left'}`}>
                          {fmtTime(msg.created_at)}
                        </p>
                      </div>
                      {isAdmin && (
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs ml-2 flex-shrink-0 self-end"
                          style={{ background: '#065f46' }}>A</div>
                      )}
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-4 border-t border-emerald-50">
                <div className="flex gap-3 items-end">
                  <div className="flex-1 bg-gray-50 rounded-2xl border border-emerald-100 px-4 py-3">
                    <textarea value={msgText} onChange={(e) => setMsgText(e.target.value)}
                      placeholder="Type your message..." rows={2}
                      className="w-full bg-transparent text-sm text-gray-700 placeholder-gray-400 resize-none focus:outline-none"
                      onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void sendMessage(); } }}
                    />
                  </div>
                  <button onClick={() => void sendMessage()} disabled={!msgText.trim() || sending}
                    className="w-12 h-12 rounded-2xl text-white flex items-center justify-center shadow-md transition-all hover:shadow-lg flex-shrink-0 disabled:opacity-40"
                    style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}
                  >
                    <Send className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}


function MonitoringSection() {
  type AdminUserRow = {
    id: string;
    email: string;
    role: string;
    is_verified: boolean;
    created_at: string;
    name: string;
    phone: string | null;
    location: string | null;
    avatar_url?: string | null;
    listing_count: string | number;
  };

  type SelectedUser = {
    id: string;
    name: string;
    email: string;
    phone: string;
    location: string;
    joinedDate: string;
    avatar: string;
    status: string;
    verified: boolean;
    totalBookings: number;
    totalSpent: string;
    listings: number;
    transactions: Array<{ id: string; type: string; amount: string; date: string; status: string; description: string }>;
    ads: Array<{ id: string; title: string; category: string; price: string; status: string; views: number; date: string }>;
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedUser, setSelectedUser] = useState<SelectedUser | null>(null);
  const [userResults, setUserResults] = useState<AdminUserRow[]>([]);
  const [activeTab, setActiveTab] = useState<'profile' | 'transactions' | 'ads'>('profile');
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setShowDropdown(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!searchQuery.trim()) {
      setUserResults([]);
      return;
    }

    const load = async () => {
      try {
        const res = await api.get<{ data: AdminUserRow[] }>(`/api/admin/users?q=${encodeURIComponent(searchQuery)}&limit=6`);
        if (!cancelled) setUserResults(res.data ?? []);
      } catch {
        if (!cancelled) setUserResults([]);
      }
    };

    void load();
    return () => { cancelled = true; };
  }, [searchQuery]);

  const selectUser = (u: AdminUserRow) => {
    const joined = u.created_at ? new Date(u.created_at).toLocaleString('en-US', { month: 'long', year: 'numeric' }) : 'â€”';
    setSelectedUser({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone ?? 'â€”',
      location: u.location ?? 'â€”',
      joinedDate: joined,
      avatar: u.name?.[0] ?? 'U',
      status: 'active',
      verified: !!u.is_verified,
      totalBookings: 0,
      totalSpent: 'Rs 0',
      listings: Number(u.listing_count ?? 0),
      transactions: [],
      ads: [],
    });
    setSearchQuery(u.name);
    setShowDropdown(false);
    setActiveTab('profile');
  };

  const clearUser = () => {
    setSelectedUser(null);
    setSearchQuery('');
  };

  const statusBadge = (status: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      completed: { bg: '#ecfdf5', color: '#059669' },
      pending: { bg: '#fffbeb', color: '#d97706' },
      refunded: { bg: '#fef2f2', color: '#dc2626' },
      active: { bg: '#ecfdf5', color: '#059669' },
      paused: { bg: '#fffbeb', color: '#d97706' },
      suspended: { bg: '#fef2f2', color: '#dc2626' },
    };
    const s = map[status] ?? { bg: '#f3f4f6', color: '#6b7280' };
    return <span className="text-xs px-2.5 py-1 rounded-full capitalize" style={{ background: s.bg, color: s.color, fontWeight: 600 }}>{status}</span>;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-gray-900" style={{ fontWeight: 700, fontSize: '1.5rem' }}>User Monitoring</h2>
        <p className="text-gray-500 text-sm mt-1">Search and inspect any user's profile, transactions, and ads</p>
      </div>

      {/* Search Bar */}
      <div ref={searchRef} className="relative">
        <div className="flex items-center gap-3 bg-white border-2 rounded-2xl px-5 py-4 shadow-sm transition-all"
          style={{ borderColor: searchQuery ? '#10b981' : '#d1fae5', boxShadow: searchQuery ? '0 0 0 4px rgba(16,185,129,0.1)' : undefined }}>
          <Search className="h-6 w-6 text-emerald-500 flex-shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setShowDropdown(true); if (!e.target.value) setSelectedUser(null); }}
            onFocus={() => setShowDropdown(true)}
            placeholder="Search by name or emailâ€¦"
            className="flex-1 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none"
          />
          {searchQuery && (
            <button onClick={clearUser} className="text-gray-400 hover:text-gray-600">
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {showDropdown && userResults.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-emerald-100 overflow-hidden z-20">
            {userResults.map((u) => (
              <button
                key={u.id}
                onClick={() => selectUser(u)}
                className="w-full flex items-center gap-4 px-5 py-3.5 hover:bg-emerald-50 transition-colors text-left border-b border-gray-50 last:border-0"
              >
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm flex-shrink-0" style={{ fontWeight: 700, background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                  {u.name?.[0] ?? 'U'}
                </div>
                <div>
                  <p className="text-sm text-gray-900" style={{ fontWeight: 600 }}>{u.name}</p>
                  <p className="text-xs text-gray-400">{u.email}</p>
                </div>
                <ChevronRight className="h-4 w-4 text-gray-300 ml-auto" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Hint when no user selected */}
      {!selectedUser && (
        <div className="bg-white rounded-3xl border border-emerald-100 p-12 text-center shadow-sm">
          <div className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-4" style={{ background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)' }}>
            <Users className="h-10 w-10 text-emerald-400" />
          </div>
          <h3 className="text-gray-700 mb-2" style={{ fontWeight: 600 }}>Search for a User</h3>
          <p className="text-gray-400 text-sm max-w-sm mx-auto">Enter a user's name or email in the search bar above to view their complete profile, transaction history, and active ads.</p>
          <div className="flex items-center justify-center gap-3 mt-6 flex-wrap" />
        </div>
      )}

      {/* User Detail */}
      {selectedUser && (
        <div className="space-y-6">
          {/* User Header Card */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-emerald-100">
            <div className="flex items-start gap-5 flex-wrap">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-white text-3xl flex-shrink-0" style={{ fontWeight: 700, background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                {selectedUser.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <h3 className="text-gray-900" style={{ fontWeight: 700, fontSize: '1.25rem' }}>{selectedUser.name}</h3>
                  {statusBadge(selectedUser.status)}
                  {selectedUser.verified && (
                    <span className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full" style={{ fontWeight: 500 }}>
                      <CheckCircle className="h-3 w-3" /> Verified
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Mail className="h-4 w-4 text-emerald-400" />
                    <span className="truncate">{selectedUser.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Phone className="h-4 w-4 text-emerald-400" />
                    {selectedUser.phone}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <MapPin className="h-4 w-4 text-emerald-400" />
                    {selectedUser.location}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Calendar className="h-4 w-4 text-emerald-400" />
                    Joined {selectedUser.joinedDate}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mt-6 pt-5 border-t border-emerald-50">
              <div className="text-center">
                <div className="text-2xl text-emerald-600" style={{ fontWeight: 700 }}>{selectedUser.totalBookings}</div>
                <div className="text-xs text-gray-500 mt-0.5">Total Bookings</div>
              </div>
              <div className="text-center border-x border-emerald-50">
                <div className="text-2xl text-emerald-600" style={{ fontWeight: 700 }}>{selectedUser.totalSpent}</div>
                <div className="text-xs text-gray-500 mt-0.5">Total Spent</div>
              </div>
              <div className="text-center">
                <div className="text-2xl text-emerald-600" style={{ fontWeight: 700 }}>{selectedUser.listings}</div>
                <div className="text-xs text-gray-500 mt-0.5">Active Listings</div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 bg-white p-2 rounded-2xl shadow-sm border border-emerald-100 w-fit">
            {([
              { key: 'profile', label: 'Profile', icon: <User className="h-4 w-4" /> },
              { key: 'transactions', label: 'Transactions', icon: <CreditCard className="h-4 w-4" /> },
              { key: 'ads', label: 'Ads', icon: <Megaphone className="h-4 w-4" /> },
            ] as const).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm transition-all"
                style={{
                  background: activeTab === tab.key ? 'linear-gradient(135deg, #10b981, #059669)' : 'transparent',
                  color: activeTab === tab.key ? '#fff' : '#6b7280',
                  fontWeight: activeTab === tab.key ? 600 : 400,
                  boxShadow: activeTab === tab.key ? '0 4px 12px rgba(16,185,129,0.25)' : 'none',
                }}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === 'profile' && (
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-emerald-100">
              <h4 className="text-gray-800 mb-5" style={{ fontWeight: 600 }}>Account Details</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {[
                  { label: 'User ID', value: selectedUser.id, icon: <FileText className="h-4 w-4 text-emerald-400" /> },
                  { label: 'Full Name', value: selectedUser.name, icon: <User className="h-4 w-4 text-emerald-400" /> },
                  { label: 'Email Address', value: selectedUser.email, icon: <Mail className="h-4 w-4 text-emerald-400" /> },
                  { label: 'Phone Number', value: selectedUser.phone, icon: <Phone className="h-4 w-4 text-emerald-400" /> },
                  { label: 'Location', value: selectedUser.location, icon: <MapPin className="h-4 w-4 text-emerald-400" /> },
                  { label: 'Member Since', value: selectedUser.joinedDate, icon: <Calendar className="h-4 w-4 text-emerald-400" /> },
                  { label: 'Account Status', value: selectedUser.status, icon: <Activity className="h-4 w-4 text-emerald-400" /> },
                  { label: 'Verified', value: selectedUser.verified ? 'Yes â€” Identity Verified' : 'No â€” Not Verified', icon: <CheckCircle className="h-4 w-4 text-emerald-400" /> },
                ].map(({ label, value, icon }) => (
                  <div key={label} className="flex items-start gap-3 p-4 bg-gray-50 rounded-2xl">
                    <div className="mt-0.5">{icon}</div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">{label}</p>
                      <p className="text-sm text-gray-800 mt-0.5 capitalize" style={{ fontWeight: 500 }}>{value}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-3 mt-6 pt-5 border-t border-emerald-50">
                <button className="px-5 py-2.5 text-sm text-white rounded-xl transition-all hover:opacity-90" style={{ background: 'linear-gradient(135deg, #10b981, #059669)', fontWeight: 500 }}>
                  Send Message
                </button>
                <button className="px-5 py-2.5 text-sm text-amber-600 bg-amber-50 rounded-xl hover:bg-amber-100 transition-colors border border-amber-200" style={{ fontWeight: 500 }}>
                  Suspend Account
                </button>
                <button className="px-5 py-2.5 text-sm text-red-600 bg-red-50 rounded-xl hover:bg-red-100 transition-colors border border-red-100" style={{ fontWeight: 500 }}>
                  Delete Account
                </button>
              </div>
            </div>
          )}

          {activeTab === 'transactions' && (
            <div className="bg-white rounded-3xl shadow-sm border border-emerald-100 overflow-hidden">
              <div className="p-6 border-b border-emerald-50">
                <h4 className="text-gray-800" style={{ fontWeight: 600 }}>Transaction History</h4>
                <p className="text-xs text-gray-400 mt-0.5">{selectedUser.transactions.length} transactions found</p>
              </div>
              <div className="divide-y divide-emerald-50">
                {selectedUser.transactions.map((txn) => (
                  <div key={txn.id} className="p-5 flex items-center gap-4 hover:bg-emerald-50/30 transition-colors">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center flex-shrink-0">
                      <CreditCard className="h-5 w-5 text-emerald-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900" style={{ fontWeight: 500 }}>{txn.description}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{txn.id} Â· {txn.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-900" style={{ fontWeight: 600 }}>{txn.amount}</p>
                      <div className="mt-0.5">{statusBadge(txn.status)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'ads' && (
            <div className="bg-white rounded-3xl shadow-sm border border-emerald-100 overflow-hidden">
              <div className="p-6 border-b border-emerald-50">
                <h4 className="text-gray-800" style={{ fontWeight: 600 }}>Active Advertisements</h4>
                <p className="text-xs text-gray-400 mt-0.5">{selectedUser.ads.length} listings found</p>
              </div>
              <div className="divide-y divide-emerald-50">
                {selectedUser.ads.map((ad) => (
                  <div key={ad.id} className="p-5 flex items-center gap-4 hover:bg-emerald-50/30 transition-colors">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-100 to-green-50 flex items-center justify-center flex-shrink-0">
                      {ad.category === 'Rentals' ? <Home className="h-5 w-5 text-emerald-500" /> :
                       ad.category === 'Vehicles' ? <Car className="h-5 w-5 text-emerald-500" /> :
                       ad.category === 'Tutoring' ? <GraduationCap className="h-5 w-5 text-emerald-500" /> :
                       ad.category === 'Lands' ? <MapPin className="h-5 w-5 text-emerald-500" /> :
                       <Briefcase className="h-5 w-5 text-emerald-500" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900" style={{ fontWeight: 600 }}>{ad.title}</p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-gray-400">{ad.id}</span>
                        <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">{ad.category}</span>
                        <span className="text-xs text-gray-400 flex items-center gap-1"><Eye className="h-3 w-3" /> {ad.views.toLocaleString()} views</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-900" style={{ fontWeight: 600 }}>{ad.price}</p>
                      <div className="mt-0.5">{statusBadge(ad.status)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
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

// â”€â”€ Main Dashboard â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

type Section = 'overview' | 'contact' | 'monitoring' | 'payments';

const navItems = [
  { key: 'overview' as Section, label: 'Overview', icon: <LayoutDashboard className="h-5 w-5" /> },
  { key: 'contact' as Section, label: 'Contact', icon: <Mail className="h-5 w-5" /> },
  { key: 'monitoring' as Section, label: 'Monitoring', icon: <Activity className="h-5 w-5" /> },
  { key: 'payments' as Section, label: 'Payment Approvals', icon: <CreditCard className="h-5 w-5" /> },
];

export default function AdminDashboard() {
  const { admin, adminLogout, isAdminLoggedIn, isReady } = useAdmin();
  const router = useRouter();
  const [activeSection, setActiveSection] = useState<Section>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [stats, setStats] = useState<{
    total_users: number;
    total_listings: number;
    active_listings: number;
    total_revenue_lkr: number;
  } | null>(null);
  const [trafficData] = useState<TrafficPoint[]>([]);
  const [categoryData, setCategoryData] = useState<CategoryPoint[]>([]);
  const [revenueData, setRevenueData] = useState<RevenuePoint[]>([]);
  const [recentActivity, setRecentActivity] = useState<ActivityItem[]>([]);
  const [conversations] = useState<Conversation[]>([]);

  useEffect(() => {
    if (!isReady) return;
    if (!isAdminLoggedIn) { router.push('/admin'); return; }

    fetch('/api/admin/stats', { credentials: 'include' })
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (!data) return;
        if (data.summary) setStats(data.summary);

        const categories = (data.category_breakdown ?? []).map((row: { category: string | null; count: string | number }) => {
          const key = row.category ?? 'other';
          const label = key.charAt(0).toUpperCase() + key.slice(1);
          return {
            name: label,
            value: Number(row.count ?? 0),
            color: CATEGORY_COLORS[key] ?? '#6b7280',
          } as CategoryPoint;
        });
        setCategoryData(categories);

        const revenue = (data.revenue_by_month ?? []).map((row: { month: string; revenue: string | number }) => {
          const date = new Date(`${row.month}-01T00:00:00`);
          return {
            month: isNaN(date.getTime()) ? row.month : date.toLocaleString('en-US', { month: 'short' }),
            revenue: Number(row.revenue ?? 0),
          } as RevenuePoint;
        });
        setRevenueData(revenue);

        const activity = (data.recent_activity ?? []).map((row: { type: string; label: string; at: string }, i: number) => {
          const isUser = row.type === 'user';
          const icon = isUser ? <Users className="h-4 w-4" /> : <Megaphone className="h-4 w-4" />;
          const message = isUser ? `New user: ${row.label}` : `New listing: ${row.label}`;
          const time = row.at ? new Date(row.at).toLocaleString() : '';
          return {
            id: `${row.type}-${row.at}-${i}`,
            message,
            time,
            icon,
            color: isUser ? '#10b981' : '#34d399',
          } as ActivityItem;
        });
        setRecentActivity(activity);
      })
      .catch(() => {
        setStats(null);
        setCategoryData([]);
        setRevenueData([]);
        setRecentActivity([]);
      });
  }, [isReady, isAdminLoggedIn, router]);

  if (!isReady || !isAdminLoggedIn) return null;

  const handleLogout = () => {
    adminLogout();
    router.push('/admin');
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
              trafficData={trafficData}
              revenueData={revenueData}
              categoryData={categoryData}
              recentActivity={recentActivity}
            />
          )}
          {activeSection === 'contact' && <ContactSection />}
          {activeSection === 'monitoring' && <MonitoringSection />}
          {activeSection === 'payments' && <PaymentApprovalsSection />}
        </main>
      </div>
    </div>
  );
}
