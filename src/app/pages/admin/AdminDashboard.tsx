'use client'

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useAdmin } from '../../contexts/AdminContext';
import {
  LayoutDashboard, Mail, Activity, LogOut, Shield, Bell, Search,
  Users, ListChecks, TrendingUp, DollarSign, Star, Eye, CheckCircle,
  Clock, Send, ChevronRight, ArrowUpRight, MoreVertical, User,
  CreditCard, Megaphone, MapPin, Phone, Calendar, Package, Leaf,
  MessageSquare, AlertCircle, XCircle, FileText, Car, Home, Briefcase,
  GraduationCap, X
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import logoImage from '../../../assets/e33f22c8f57ac029d2b21b7b913303c58a34d5a4.png';

// ── Mock Data ────────────────────────────────────────────────────────────────

const trafficData = [
  { month: 'Oct', visits: 8400, bookings: 1200 },
  { month: 'Nov', visits: 11200, bookings: 1800 },
  { month: 'Dec', visits: 14800, bookings: 2400 },
  { month: 'Jan', visits: 13200, bookings: 2100 },
  { month: 'Feb', visits: 16500, bookings: 2800 },
  { month: 'Mar', visits: 19200, bookings: 3400 },
];

const categoryData = [
  { name: 'Rentals', value: 1240, color: '#10b981' },
  { name: 'Lifestyle', value: 870, color: '#34d399' },
  { name: 'Tutoring', value: 420, color: '#6ee7b7' },
  { name: 'Businesses', value: 680, color: '#059669' },
  { name: 'Lands', value: 390, color: '#047857' },
  { name: 'Vehicles', value: 342, color: '#065f46' },
];

const revenueData = [
  { month: 'Oct', revenue: 284000 },
  { month: 'Nov', revenue: 378000 },
  { month: 'Dec', revenue: 512000 },
  { month: 'Jan', revenue: 441000 },
  { month: 'Feb', revenue: 589000 },
  { month: 'Mar', revenue: 674000 },
];

const recentActivity = [
  { id: 1, type: 'new_user', message: 'Nimal Wickramasinghe joined SLbooking', time: '2 min ago', icon: <Users className="h-4 w-4" />, color: '#10b981' },
  { id: 2, type: 'booking', message: 'New booking: Luxury Villa in Galle — Rs 45,000', time: '8 min ago', icon: <CheckCircle className="h-4 w-4" />, color: '#059669' },
  { id: 3, type: 'listing', message: 'New listing: "Toyota Corolla 2022" added', time: '15 min ago', icon: <Megaphone className="h-4 w-4" />, color: '#34d399' },
  { id: 4, type: 'report', message: 'User report filed on listing #3821', time: '32 min ago', icon: <AlertCircle className="h-4 w-4" />, color: '#f59e0b' },
  { id: 5, type: 'payment', message: 'Payment received: Rs 128,000 from Perera Holdings', time: '1 hr ago', icon: <DollarSign className="h-4 w-4" />, color: '#10b981' },
  { id: 6, type: 'message', message: 'Support ticket opened by Sunethra Rathnayake', time: '2 hr ago', icon: <MessageSquare className="h-4 w-4" />, color: '#6ee7b7' },
];

const conversations = [
  {
    id: 1,
    user: 'Kasun Perera',
    email: 'kasun.perera@gmail.com',
    avatar: 'K',
    lastMessage: 'I need help with my listing not showing up in search.',
    time: '10:24 AM',
    unread: 2,
    status: 'open',
    messages: [
      { id: 1, from: 'user', text: 'Hello, I posted a listing for a villa in Galle 3 days ago but it\'s not appearing in the search results. Can you help?', time: '10:15 AM' },
      { id: 2, from: 'admin', text: 'Hi Kasun! I\'m looking into this for you right now. Could you please share the listing ID or title?', time: '10:18 AM' },
      { id: 3, from: 'user', text: 'It\'s called "Serenity Villa — Galle" with ID #LV-2291. I need it live ASAP.', time: '10:21 AM' },
      { id: 4, from: 'user', text: 'I need help with my listing not showing up in search.', time: '10:24 AM' },
    ],
  },
  {
    id: 2,
    user: 'Sunethra Rathnayake',
    email: 'sunethra.r@yahoo.com',
    avatar: 'S',
    lastMessage: 'Thank you for the quick response! The issue is resolved.',
    time: 'Yesterday',
    unread: 0,
    status: 'resolved',
    messages: [
      { id: 1, from: 'user', text: 'Hi, I made a booking but the confirmation email never arrived.', time: 'Yesterday 2:30 PM' },
      { id: 2, from: 'admin', text: 'Hello Sunethra! I can see your booking for the Spa package in Kandy. Let me resend the confirmation now.', time: 'Yesterday 2:35 PM' },
      { id: 3, from: 'user', text: 'Thank you for the quick response! The issue is resolved.', time: 'Yesterday 2:42 PM' },
    ],
  },
  {
    id: 3,
    user: 'Arjun Mendis',
    email: 'arjun.mendis@hotmail.com',
    avatar: 'A',
    lastMessage: 'Can I transfer my land listing to a different category?',
    time: 'Mar 18',
    unread: 1,
    status: 'open',
    messages: [
      { id: 1, from: 'user', text: 'Can I transfer my land listing to a different category? I listed it under Lands but it should be under Businesses.', time: 'Mar 18 4:10 PM' },
    ],
  },
  {
    id: 4,
    user: 'Priya Fernando',
    email: 'priya.f@gmail.com',
    avatar: 'P',
    lastMessage: 'Refund request for cancelled booking #BK-4492',
    time: 'Mar 17',
    unread: 0,
    status: 'pending',
    messages: [
      { id: 1, from: 'user', text: 'I\'d like to request a refund for booking #BK-4492. The host cancelled without notice.', time: 'Mar 17 11:00 AM' },
      { id: 2, from: 'admin', text: 'Hi Priya, I apologize for the inconvenience. I\'m escalating this to our payments team. You should receive the refund within 3-5 business days.', time: 'Mar 17 11:30 AM' },
      { id: 3, from: 'user', text: 'Refund request for cancelled booking #BK-4492', time: 'Mar 17 11:35 AM' },
    ],
  },
  {
    id: 5,
    user: 'Roshan Silva',
    email: 'roshan.silva@gmail.com',
    avatar: 'R',
    lastMessage: 'How do I upgrade to a premium host account?',
    time: 'Mar 15',
    unread: 0,
    status: 'closed',
    messages: [
      { id: 1, from: 'user', text: 'How do I upgrade to a premium host account?', time: 'Mar 15 9:00 AM' },
      { id: 2, from: 'admin', text: 'Hello Roshan! You can upgrade by going to Profile → Manage Ads → Premium Plans. It\'s just Rs 2,500/month.', time: 'Mar 15 9:15 AM' },
    ],
  },
];

const mockUsers: Record<string, {
  id: string; name: string; email: string; phone: string; location: string;
  joinedDate: string; avatar: string; status: string; verified: boolean;
  totalBookings: number; totalSpent: string; listings: number;
  transactions: Array<{ id: string; type: string; amount: string; date: string; status: string; description: string }>;
  ads: Array<{ id: string; title: string; category: string; price: string; status: string; views: number; date: string }>;
}> = {
  'kasun': {
    id: 'USR-001',
    name: 'Kasun Perera',
    email: 'kasun.perera@gmail.com',
    phone: '+94 71 234 5678',
    location: 'Colombo, Sri Lanka',
    joinedDate: 'March 2024',
    avatar: 'K',
    status: 'active',
    verified: true,
    totalBookings: 14,
    totalSpent: 'Rs 284,500',
    listings: 3,
    transactions: [
      { id: 'TXN-4491', type: 'booking', amount: 'Rs 45,000', date: 'Mar 15, 2026', status: 'completed', description: 'Serenity Villa — Galle (3 nights)' },
      { id: 'TXN-4320', type: 'booking', amount: 'Rs 12,500', date: 'Feb 28, 2026', status: 'completed', description: 'Luxury Spa Package — Kandy' },
      { id: 'TXN-4101', type: 'booking', amount: 'Rs 8,500', date: 'Feb 10, 2026', status: 'refunded', description: 'Beach House — Bentota' },
      { id: 'TXN-3980', type: 'ad_payment', amount: 'Rs 2,500', date: 'Jan 31, 2026', status: 'completed', description: 'Premium listing — 30 days' },
    ],
    ads: [
      { id: 'AD-2291', title: 'Serenity Villa — Galle', category: 'Rentals', price: 'Rs 45,000/night', status: 'active', views: 1248, date: 'Mar 1, 2026' },
      { id: 'AD-1892', title: '2BR Apartment — Colombo 7', category: 'Rentals', price: 'Rs 18,000/month', status: 'active', views: 876, date: 'Jan 15, 2026' },
      { id: 'AD-1540', title: 'English Tutoring — O/L & A/L', category: 'Tutoring', price: 'Rs 3,500/hr', status: 'paused', views: 320, date: 'Dec 10, 2025' },
    ],
  },
  'nimal': {
    id: 'USR-002',
    name: 'Nimal Wickramasinghe',
    email: 'nimal.w@gmail.com',
    phone: '+94 77 891 2345',
    location: 'Kandy, Sri Lanka',
    joinedDate: 'January 2025',
    avatar: 'N',
    status: 'active',
    verified: false,
    totalBookings: 6,
    totalSpent: 'Rs 98,200',
    listings: 1,
    transactions: [
      { id: 'TXN-4490', type: 'booking', amount: 'Rs 22,000', date: 'Mar 18, 2026', status: 'pending', description: 'Hill Country Bungalow — Nuwara Eliya' },
      { id: 'TXN-4210', type: 'booking', amount: 'Rs 15,000', date: 'Mar 2, 2026', status: 'completed', description: 'Toyota Corolla — 3 days rental' },
    ],
    ads: [
      { id: 'AD-3120', title: 'Honda CB300R 2023', category: 'Vehicles', price: 'Rs 4,500/day', status: 'active', views: 540, date: 'Feb 20, 2026' },
    ],
  },
  'priya': {
    id: 'USR-003',
    name: 'Priya Fernando',
    email: 'priya.f@gmail.com',
    phone: '+94 70 456 7890',
    location: 'Galle, Sri Lanka',
    joinedDate: 'June 2024',
    avatar: 'P',
    status: 'suspended',
    verified: true,
    totalBookings: 21,
    totalSpent: 'Rs 512,800',
    listings: 5,
    transactions: [
      { id: 'TXN-4492', type: 'refund', amount: 'Rs 35,000', date: 'Mar 17, 2026', status: 'pending', description: 'Refund — Cancelled booking #BK-4492' },
      { id: 'TXN-4380', type: 'booking', amount: 'Rs 68,000', date: 'Mar 10, 2026', status: 'completed', description: 'Grand Wedding Hall — Colombo' },
    ],
    ads: [
      { id: 'AD-2800', title: 'Beachfront Property — Unawatuna', category: 'Lands', price: 'Rs 28M', status: 'active', views: 2190, date: 'Jan 5, 2026' },
      { id: 'AD-2650', title: 'Ocean Pearl Hotel', category: 'Businesses', price: 'Rs 8,500/night', status: 'active', views: 3420, date: 'Dec 20, 2025' },
      { id: 'AD-2100', title: 'Luxury Spa — Galle Fort', category: 'Lifestyle', price: 'Rs 12,000/session', status: 'paused', views: 890, date: 'Nov 10, 2025' },
    ],
  },
};

const searchableUsers = [
  { key: 'kasun', name: 'Kasun Perera', email: 'kasun.perera@gmail.com' },
  { key: 'nimal', name: 'Nimal Wickramasinghe', email: 'nimal.w@gmail.com' },
  { key: 'priya', name: 'Priya Fernando', email: 'priya.f@gmail.com' },
  { key: 'sunethra', name: 'Sunethra Rathnayake', email: 'sunethra.r@yahoo.com' },
  { key: 'arjun', name: 'Arjun Mendis', email: 'arjun.mendis@hotmail.com' },
];

// ── Sub-components ────────────────────────────────────────────────────────────

function StatCard({ icon, label, value, change, color }: { icon: React.ReactNode; label: string; value: string; change: string; color: string }) {
  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-emerald-100 hover:shadow-md transition-all duration-300 group">
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-md" style={{ background: `linear-gradient(135deg, ${color}, ${color}cc)` }}>
          {icon}
        </div>
        <span className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full" style={{ fontWeight: 600 }}>
          <ArrowUpRight className="h-3 w-3" />
          {change}
        </span>
      </div>
      <div className="text-2xl text-gray-900 mb-1" style={{ fontWeight: 700 }}>{value}</div>
      <div className="text-sm text-gray-500">{label}</div>
    </div>
  );
}

function OverviewSection() {
  return (
    <div className="space-y-8">
      {/* Header */}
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

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<Users className="h-5 w-5" />} label="Total Users" value={stats ? stats.total_users.toLocaleString() : '—'} change="" color="#10b981" />
        <StatCard icon={<ListChecks className="h-5 w-5" />} label="Active Listings" value={stats ? stats.active_listings.toLocaleString() : '—'} change="" color="#059669" />
        <StatCard icon={<CheckCircle className="h-5 w-5" />} label="Total Listings" value={stats ? stats.total_listings.toLocaleString() : '—'} change="" color="#047857" />
        <StatCard icon={<DollarSign className="h-5 w-5" />} label="Total Revenue" value={stats ? `Rs ${(stats.total_revenue_lkr / 1000).toFixed(0)}K` : '—'} change="" color="#065f46" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Secondary stats */}
        <div className="grid grid-cols-2 gap-4">
          <StatCard icon={<Star className="h-5 w-5" />} label="Avg Rating" value="4.78" change="+0.12" color="#34d399" />
          <StatCard icon={<Eye className="h-5 w-5" />} label="Page Views" value="192K" change="+31.2%" color="#6ee7b7" />
          <StatCard icon={<Clock className="h-5 w-5" />} label="Pending Reviews" value="142" change="+8" color="#10b981" />
          <StatCard icon={<MessageSquare className="h-5 w-5" />} label="Open Tickets" value="28" change="-5" color="#059669" />
        </div>

        {/* Traffic Chart */}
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
        {/* Revenue Bar Chart */}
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

        {/* Pie Chart */}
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

      {/* Recent Activity */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-emerald-100">
        <h3 className="text-gray-900 mb-5" style={{ fontWeight: 600 }}>Recent Activity</h3>
        <div className="space-y-4">
          {recentActivity.map((item) => (
            <div key={item.id} className="flex items-start gap-4 p-3 rounded-2xl hover:bg-gray-50 transition-colors">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white flex-shrink-0" style={{ backgroundColor: item.color }}>
                {item.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-800">{item.message}</p>
              </div>
              <span className="text-xs text-gray-400 flex-shrink-0 mt-0.5">{item.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ContactSection() {
  const [selectedConv, setSelectedConv] = useState(conversations[0]);
  const [replyText, setReplyText] = useState('');
  const [localConvs, setLocalConvs] = useState(conversations);
  const [filter, setFilter] = useState<'all' | 'open' | 'pending' | 'resolved' | 'closed'>('all');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedConv]);

  const sendReply = () => {
    if (!replyText.trim()) return;
    const updated = localConvs.map((c) =>
      c.id === selectedConv.id
        ? {
            ...c,
            messages: [...c.messages, { id: Date.now(), from: 'admin' as const, text: replyText, time: 'Just now' }],
            lastMessage: replyText,
            time: 'Just now',
          }
        : c
    );
    setLocalConvs(updated);
    const updatedConv = updated.find((c) => c.id === selectedConv.id)!;
    setSelectedConv(updatedConv);
    setReplyText('');
  };

  const filtered = filter === 'all' ? localConvs : localConvs.filter((c) => c.status === filter);
  const statusColors: Record<string, string> = { open: '#10b981', pending: '#f59e0b', resolved: '#6b7280', closed: '#9ca3af' };
  const statusBg: Record<string, string> = { open: '#ecfdf5', pending: '#fffbeb', resolved: '#f9fafb', closed: '#f3f4f6' };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-gray-900" style={{ fontWeight: 700, fontSize: '1.5rem' }}>Contact & Messages</h2>
        <p className="text-gray-500 text-sm mt-1">User support conversations and admin replies</p>
      </div>

      <div className="flex gap-6 h-[calc(100vh-280px)] min-h-[500px]">
        {/* Conversation List */}
        <div className="w-80 flex-shrink-0 flex flex-col bg-white rounded-3xl shadow-sm border border-emerald-100 overflow-hidden">
          <div className="p-4 border-b border-emerald-50">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input placeholder="Search conversations..." className="w-full pl-9 pr-3 py-2.5 bg-gray-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300 border border-transparent" />
            </div>
            <div className="flex gap-1.5 mt-3 flex-wrap">
              {(['all', 'open', 'pending', 'resolved'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className="text-xs px-3 py-1 rounded-full transition-all capitalize"
                  style={{
                    background: filter === f ? '#10b981' : '#f0fdf4',
                    color: filter === f ? '#fff' : '#6b7280',
                    fontWeight: filter === f ? 600 : 400,
                  }}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {filtered.map((conv) => (
              <button
                key={conv.id}
                onClick={() => setSelectedConv(conv)}
                className="w-full p-4 text-left hover:bg-emerald-50 transition-colors border-b border-gray-50 relative"
                style={{ background: selectedConv.id === conv.id ? '#f0fdf4' : undefined }}
              >
                {selectedConv.id === conv.id && <div className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-emerald-500" />}
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm flex-shrink-0" style={{ fontWeight: 700, background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                    {conv.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm text-gray-900 truncate" style={{ fontWeight: 600 }}>{conv.user}</span>
                      <span className="text-xs text-gray-400 flex-shrink-0">{conv.time}</span>
                    </div>
                    <p className="text-xs text-gray-500 truncate mt-0.5">{conv.lastMessage}</p>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-xs px-2 py-0.5 rounded-full capitalize" style={{ color: statusColors[conv.status], background: statusBg[conv.status], fontWeight: 500 }}>
                        {conv.status}
                      </span>
                      {conv.unread > 0 && (
                        <span className="w-5 h-5 rounded-full bg-emerald-500 text-white text-xs flex items-center justify-center" style={{ fontWeight: 700 }}>
                          {conv.unread}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Panel */}
        <div className="flex-1 flex flex-col bg-white rounded-3xl shadow-sm border border-emerald-100 overflow-hidden">
          {/* Chat Header */}
          <div className="p-5 border-b border-emerald-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white" style={{ fontWeight: 700, background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                {selectedConv.avatar}
              </div>
              <div>
                <p className="text-gray-900" style={{ fontWeight: 600 }}>{selectedConv.user}</p>
                <p className="text-xs text-gray-400">{selectedConv.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs px-3 py-1 rounded-full capitalize" style={{ color: statusColors[selectedConv.status], background: statusBg[selectedConv.status], fontWeight: 500 }}>
                {selectedConv.status}
              </span>
              <button className="p-2 hover:bg-gray-50 rounded-xl transition-colors">
                <MoreVertical className="h-4 w-4 text-gray-400" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {selectedConv.messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.from === 'admin' ? 'justify-end' : 'justify-start'}`}>
                {msg.from === 'user' && (
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs mr-2 flex-shrink-0 self-end" style={{ fontWeight: 700, background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                    {selectedConv.avatar}
                  </div>
                )}
                <div className="max-w-sm lg:max-w-md">
                  <div
                    className="px-4 py-3 rounded-2xl text-sm leading-relaxed"
                    style={msg.from === 'admin'
                      ? { background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', borderBottomRightRadius: '4px' }
                      : { background: '#f9fafb', color: '#374151', border: '1px solid #f0fdf4', borderBottomLeftRadius: '4px' }}
                  >
                    {msg.text}
                  </div>
                  <p className={`text-xs text-gray-400 mt-1 ${msg.from === 'admin' ? 'text-right' : 'text-left'}`}>{msg.time}</p>
                </div>
                {msg.from === 'admin' && (
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs ml-2 flex-shrink-0 self-end" style={{ background: '#065f46' }}>
                    A
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Reply Box */}
          <div className="p-4 border-t border-emerald-50">
            <div className="flex gap-3 items-end">
              <div className="flex-1 bg-gray-50 rounded-2xl border border-emerald-100 px-4 py-3">
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type your reply as admin..."
                  rows={2}
                  className="w-full bg-transparent text-sm text-gray-700 placeholder-gray-400 resize-none focus:outline-none"
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendReply(); } }}
                />
              </div>
              <button
                onClick={sendReply}
                disabled={!replyText.trim()}
                className="w-12 h-12 rounded-2xl text-white flex items-center justify-center shadow-md transition-all hover:shadow-lg flex-shrink-0"
                style={{ background: replyText.trim() ? 'linear-gradient(135deg, #10b981, #059669)' : '#d1d5db', cursor: replyText.trim() ? 'pointer' : 'not-allowed' }}
              >
                <Send className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MonitoringSection() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedUser, setSelectedUser] = useState<typeof mockUsers['kasun'] | null>(null);
  const [activeTab, setActiveTab] = useState<'profile' | 'transactions' | 'ads'>('profile');
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setShowDropdown(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filteredUsers = searchQuery.length > 0
    ? searchableUsers.filter((u) => u.name.toLowerCase().includes(searchQuery.toLowerCase()) || u.email.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  const selectUser = (key: string) => {
    setSelectedUser(mockUsers[key] ?? null);
    setSearchQuery(mockUsers[key]?.name ?? key);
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
            placeholder="Search by name or email… (try 'kasun', 'nimal', 'priya')"
            className="flex-1 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none"
          />
          {searchQuery && (
            <button onClick={clearUser} className="text-gray-400 hover:text-gray-600">
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {showDropdown && filteredUsers.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-emerald-100 overflow-hidden z-20">
            {filteredUsers.map((u) => (
              <button
                key={u.key}
                onClick={() => selectUser(u.key)}
                className="w-full flex items-center gap-4 px-5 py-3.5 hover:bg-emerald-50 transition-colors text-left border-b border-gray-50 last:border-0"
              >
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm flex-shrink-0" style={{ fontWeight: 700, background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                  {u.name[0]}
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
          <div className="flex items-center justify-center gap-3 mt-6 flex-wrap">
            {['kasun', 'nimal', 'priya'].map((k) => (
              <button key={k} onClick={() => { setSearchQuery(mockUsers[k].name); selectUser(k); }}
                className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-sm hover:bg-emerald-100 transition-colors border border-emerald-100" style={{ fontWeight: 500 }}>
                Try: {mockUsers[k].name.split(' ')[0]}
              </button>
            ))}
          </div>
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
                  { label: 'Verified', value: selectedUser.verified ? 'Yes — Identity Verified' : 'No — Not Verified', icon: <CheckCircle className="h-4 w-4 text-emerald-400" /> },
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
                      <p className="text-xs text-gray-400 mt-0.5">{txn.id} · {txn.date}</p>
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

const pendingPayments = [
  {
    id: 1,
    user: 'Kasun Perera',
    email: 'kasun.perera@gmail.com',
    avatar: 'K',
    paymentId: 'PAY-2024-001',
    amount: 'Rs 5,000',
    type: 'ad',
    duration: '7 days',
    listingTitle: 'Summer Sale 2026 - Up to 50% Off!',
    description: 'Promotional banner ad for summer campaign',
    receiptUrl: 'https://images.unsplash.com/photo-1554224311-beee415c201f?w=800',
    time: '10 min ago',
    status: 'pending' as const,
    messages: [
      { id: 1, from: 'user' as const, text: 'Hi, I\'ve uploaded the payment receipt for my ad listing. Please review and approve.', time: '10 min ago' },
    ],
  },
  {
    id: 2,
    user: 'Nimal Silva',
    email: 'nimal.silva@gmail.com',
    avatar: 'N',
    paymentId: 'PAY-2024-002',
    amount: 'Rs 15,000',
    type: 'property',
    duration: '30 days',
    listingTitle: 'Luxury Villa - Galle Fort',
    description: '3BR villa with ocean view, premium listing',
    receiptUrl: 'https://images.unsplash.com/photo-1633158829875-e5316a358c6f?w=800',
    time: '1 hr ago',
    status: 'pending' as const,
    messages: [
      { id: 1, from: 'user' as const, text: 'Payment completed for my property listing. Attaching the bank slip.', time: '1 hr ago' },
    ],
  },
  {
    id: 3,
    user: 'Priya Fernando',
    email: 'priya.f@gmail.com',
    avatar: 'P',
    paymentId: 'PAY-2024-003',
    amount: 'Rs 8,500',
    type: 'ad',
    duration: '14 days',
    listingTitle: 'New Restaurant Opening - Colombo 7',
    description: 'Video ad for restaurant launch',
    receiptUrl: 'https://images.unsplash.com/photo-1554224311-beee415c201f?w=800',
    time: '3 hrs ago',
    status: 'approved' as const,
    messages: [
      { id: 1, from: 'user' as const, text: 'Here\'s the payment proof for my video ad.', time: '3 hrs ago' },
      { id: 2, from: 'admin' as const, text: 'Thank you! Your payment has been verified and approved. Your ad will go live within 24 hours.', time: '2 hrs ago' },
    ],
  },
];

function PaymentApprovalsSection() {
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [selectedPayment, setSelectedPayment] = useState<typeof pendingPayments[0] | null>(null);
  const [replyText, setReplyText] = useState('');
  const [localPayments, setLocalPayments] = useState<
    (Omit<(typeof pendingPayments)[0], 'status' | 'messages'> & {
      status: 'pending' | 'approved' | 'rejected';
      messages: { id: number; from: 'user' | 'admin'; text: string; time: string }[];
    })[]
  >(pendingPayments);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedPayment === null && localPayments.length > 0) {
      setSelectedPayment(localPayments[0]);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedPayment]);

  const sendReply = () => {
    if (!replyText.trim() || !selectedPayment) return;
    const updated = localPayments.map((p) =>
      p.id === selectedPayment.id
        ? {
            ...p,
            messages: [...p.messages, { id: Date.now(), from: 'admin' as const, text: replyText, time: 'Just now' }],
          }
        : p
    );
    setLocalPayments(updated);
    const updatedPayment = updated.find((p) => p.id === selectedPayment.id)!;
    setSelectedPayment(updatedPayment);
    setReplyText('');
  };

  const handleApprove = () => {
    if (!selectedPayment) return;
    const updated = localPayments.map((p) =>
      p.id === selectedPayment.id ? { ...p, status: 'approved' as const } : p
    );
    setLocalPayments(updated);
    setSelectedPayment(updated.find((p) => p.id === selectedPayment.id)!);
    setReplyText('Payment approved! Your listing/ad will be live within 24 hours.');
    setTimeout(() => sendReply(), 100);
  };

  const handleReject = () => {
    if (!selectedPayment) return;
    const reason = prompt('Please provide a reason for rejection:');
    if (!reason) return;
    const updated = localPayments.map((p) =>
      p.id === selectedPayment.id ? { ...p, status: 'rejected' as const } : p
    );
    setLocalPayments(updated);
    setSelectedPayment(updated.find((p) => p.id === selectedPayment.id)!);
    setReplyText(`Payment rejected. Reason: ${reason}`);
    setTimeout(() => sendReply(), 100);
  };

  const filtered = filter === 'all' ? localPayments : localPayments.filter((p) => p.status === filter);
  const statusColors: Record<string, string> = { pending: '#f59e0b', approved: '#10b981', rejected: '#dc2626' };
  const statusBg: Record<string, string> = { pending: '#fffbeb', approved: '#ecfdf5', rejected: '#fef2f2' };

  if (!selectedPayment) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-gray-900" style={{ fontWeight: 700, fontSize: '1.5rem' }}>Payment Approvals</h2>
          <p className="text-gray-500 text-sm mt-1">Review and approve pending payments</p>
        </div>
        <div className="bg-white rounded-3xl border border-emerald-100 p-12 text-center shadow-sm">
          <div className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-4" style={{ background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)' }}>
            <CreditCard className="h-10 w-10 text-emerald-400" />
          </div>
          <h3 className="text-gray-700 mb-2" style={{ fontWeight: 600 }}>No Payments Yet</h3>
          <p className="text-gray-400 text-sm max-w-sm mx-auto">Payment requests will appear here when users submit their receipts for ads or property hostings.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-gray-900" style={{ fontWeight: 700, fontSize: '1.5rem' }}>Payment Approvals</h2>
        <p className="text-gray-500 text-sm mt-1">Review and approve pending payments for ads & property hostings</p>
      </div>

      <div className="flex gap-6 h-[calc(100vh-280px)] min-h-[500px]">
        {/* Payment List */}
        <div className="w-80 flex-shrink-0 flex flex-col bg-white rounded-3xl shadow-sm border border-emerald-100 overflow-hidden">
          <div className="p-4 border-b border-emerald-50">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input placeholder="Search payments..." className="w-full pl-9 pr-3 py-2.5 bg-gray-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300 border border-transparent" />
            </div>
            <div className="flex gap-1.5 mt-3 flex-wrap">
              {(['all', 'pending', 'approved', 'rejected'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className="text-xs px-3 py-1 rounded-full transition-all capitalize"
                  style={{
                    background: filter === f ? '#10b981' : '#f0fdf4',
                    color: filter === f ? '#fff' : '#6b7280',
                    fontWeight: filter === f ? 600 : 400,
                  }}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {filtered.map((payment) => (
              <button
                key={payment.id}
                onClick={() => setSelectedPayment(payment)}
                className="w-full p-4 text-left hover:bg-emerald-50 transition-colors border-b border-gray-50 relative"
                style={{ background: selectedPayment.id === payment.id ? '#f0fdf4' : undefined }}
              >
                {selectedPayment.id === payment.id && <div className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-emerald-500" />}
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm flex-shrink-0" style={{ fontWeight: 700, background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                    {payment.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm text-gray-900 truncate" style={{ fontWeight: 600 }}>{payment.user}</span>
                      <span className="text-xs text-gray-400 flex-shrink-0">{payment.time}</span>
                    </div>
                    <p className="text-xs text-gray-500 truncate mt-0.5">{payment.listingTitle}</p>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-xs px-2 py-0.5 rounded-full capitalize" style={{ color: statusColors[payment.status], background: statusBg[payment.status], fontWeight: 500 }}>
                        {payment.status}
                      </span>
                      <span className="text-xs font-semibold text-emerald-600">{payment.amount}</span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Payment Details Panel */}
        <div className="flex-1 flex flex-col bg-white rounded-3xl shadow-sm border border-emerald-100 overflow-hidden">
          {/* Payment Header */}
          <div className="p-5 border-b border-emerald-50">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white" style={{ fontWeight: 700, background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                  {selectedPayment.avatar}
                </div>
                <div>
                  <p className="text-gray-900" style={{ fontWeight: 600 }}>{selectedPayment.user}</p>
                  <p className="text-xs text-gray-400">{selectedPayment.email}</p>
                </div>
              </div>
              <span className="text-xs px-3 py-1 rounded-full capitalize" style={{ color: statusColors[selectedPayment.status], background: statusBg[selectedPayment.status], fontWeight: 500 }}>
                {selectedPayment.status}
              </span>
            </div>

            {/* Payment Details */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-400 mb-1">Payment ID</p>
                <p className="text-sm text-gray-900 font-semibold">{selectedPayment.paymentId}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-400 mb-1">Amount</p>
                <p className="text-sm text-gray-900 font-semibold">{selectedPayment.amount}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-400 mb-1">Type</p>
                <p className="text-sm text-gray-900 capitalize">{selectedPayment.type}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-400 mb-1">Duration</p>
                <p className="text-sm text-gray-900">{selectedPayment.duration}</p>
              </div>
            </div>

            {/* Listing Info */}
            <div className="mt-3 p-3 bg-emerald-50 rounded-xl border border-emerald-100">
              <p className="text-xs text-emerald-600 mb-1" style={{ fontWeight: 600 }}>Listing Details</p>
              <p className="text-sm text-gray-900 font-semibold">{selectedPayment.listingTitle}</p>
              <p className="text-xs text-gray-500 mt-1">{selectedPayment.description}</p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {/* Receipt Image */}
            <div className="flex justify-center">
              <div className="max-w-md">
                <p className="text-xs text-gray-400 mb-2 text-center">Payment Receipt</p>
                <img src={selectedPayment.receiptUrl} alt="Receipt" className="w-full rounded-2xl border-2 border-emerald-200 shadow-lg" />
              </div>
            </div>

            {selectedPayment.messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.from === 'admin' ? 'justify-end' : 'justify-start'}`}>
                {msg.from === 'user' && (
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs mr-2 flex-shrink-0 self-end" style={{ fontWeight: 700, background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                    {selectedPayment.avatar}
                  </div>
                )}
                <div className="max-w-sm lg:max-w-md">
                  <div
                    className="px-4 py-3 rounded-2xl text-sm leading-relaxed"
                    style={msg.from === 'admin'
                      ? { background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', borderBottomRightRadius: '4px' }
                      : { background: '#f9fafb', color: '#374151', border: '1px solid #f0fdf4', borderBottomLeftRadius: '4px' }}
                  >
                    {msg.text}
                  </div>
                  <p className={`text-xs text-gray-400 mt-1 ${msg.from === 'admin' ? 'text-right' : 'text-left'}`}>{msg.time}</p>
                </div>
                {msg.from === 'admin' && (
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs ml-2 flex-shrink-0 self-end" style={{ background: '#065f46' }}>
                    A
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Reply Box & Actions */}
          <div className="p-4 border-t border-emerald-50 space-y-3">
            {selectedPayment.status === 'pending' && (
              <div className="flex gap-3">
                <button
                  onClick={handleApprove}
                  className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle className="h-5 w-5" />
                  Approve Payment
                </button>
                <button
                  onClick={handleReject}
                  className="flex-1 py-3 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600 transition-all flex items-center justify-center gap-2"
                >
                  <XCircle className="h-5 w-5" />
                  Reject
                </button>
              </div>
            )}
            <div className="flex gap-3 items-end">
              <div className="flex-1 bg-gray-50 rounded-2xl border border-emerald-100 px-4 py-3">
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type message to user..."
                  rows={2}
                  className="w-full bg-transparent text-sm text-gray-700 placeholder-gray-400 resize-none focus:outline-none"
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendReply(); } }}
                />
              </div>
              <button
                onClick={sendReply}
                disabled={!replyText.trim()}
                className="w-12 h-12 rounded-2xl text-white flex items-center justify-center shadow-md transition-all hover:shadow-lg flex-shrink-0"
                style={{ background: replyText.trim() ? 'linear-gradient(135deg, #10b981, #059669)' : '#d1d5db', cursor: replyText.trim() ? 'pointer' : 'not-allowed' }}
              >
                <Send className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────────────

type Section = 'overview' | 'contact' | 'monitoring' | 'payments';

const navItems = [
  { key: 'overview' as Section, label: 'Overview', icon: <LayoutDashboard className="h-5 w-5" /> },
  { key: 'contact' as Section, label: 'Contact', icon: <Mail className="h-5 w-5" /> },
  { key: 'monitoring' as Section, label: 'Monitoring', icon: <Activity className="h-5 w-5" /> },
  { key: 'payments' as Section, label: 'Payment Approvals', icon: <CreditCard className="h-5 w-5" /> },
];

export default function AdminDashboard() {
  const { admin, adminLogout, isAdminLoggedIn } = useAdmin();
  const router = useRouter();
  const [activeSection, setActiveSection] = useState<Section>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [stats, setStats] = useState<{
    total_users: number;
    total_listings: number;
    active_listings: number;
    total_revenue_lkr: number;
  } | null>(null);

  useEffect(() => {
    if (!isAdminLoggedIn) { router.push('/admin'); return; }
    // Fetch real stats from API
    fetch('/api/admin/stats', { credentials: 'include' })
      .then((r) => r.ok ? r.json() : null)
      .then((data) => { if (data?.summary) setStats(data.summary); })
      .catch(() => {});
  }, [isAdminLoggedIn, router]);

  if (!isAdminLoggedIn) return null;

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
              View Website ↗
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
          {activeSection === 'overview' && <OverviewSection />}
          {activeSection === 'contact' && <ContactSection />}
          {activeSection === 'monitoring' && <MonitoringSection />}
          {activeSection === 'payments' && <PaymentApprovalsSection />}
        </main>
      </div>
    </div>
  );
}