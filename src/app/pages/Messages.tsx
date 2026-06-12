'use client'

import { useState, useEffect, useRef, useCallback } from 'react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import {
  Search, Send, Info, ImagePlus,
  ArrowLeft, Loader2, X, MessageSquarePlus, ZoomIn, MoreVertical,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/apiClient';
import Link from 'next/link';
import { toast } from 'sonner';

/* ─── Types ─────────────────────────────────────────────────────────────── */
interface Conversation {
  id: string;
  listing_id: string | null;
  listing_title: string | null;
  listing_category: string | null;
  other_user_id: string;
  other_user_name: string;
  other_user_avatar: string | null;
  last_message: string | null;
  unread_count: number;
  last_message_at: string | null;
}
interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  attachment_url: string | null;
  read_at: string | null;
  created_at: string;
  sender_name?: string | null;
  sender_avatar?: string | null;
}
interface UserResult {
  id: string;
  name: string;
  email?: string;
  avatar_url: string | null;
}

/* ─── Avatar ─────────────────────────────────────────────────────────────── */
const AV_COLORS = ['#4f46e5','#7c3aed','#db2777','#0891b2','#059669','#d97706'];

function Avatar({ name, url, px, index = 0 }: { name: string; url?: string | null; px: number; index?: number }) {
  const style: React.CSSProperties = { width: px, height: px, borderRadius: '50%', flexShrink: 0 };
  if (url) return <img src={url} alt={name} style={{ ...style, objectFit: 'cover' }} />;
  return (
    <div style={{ ...style, background: AV_COLORS[index % AV_COLORS.length], display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: Math.round(px * 0.36) }}>
      {name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
    </div>
  );
}

/* ─── Time helpers ───────────────────────────────────────────────────────── */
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

/* ─── Component ──────────────────────────────────────────────────────────── */
export default function Messages() {
  const { isLoggedIn, isReady, user } = useAuth();

  const [conversations, setConversations]   = useState<Conversation[]>([]);
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [messages, setMessages]             = useState<Message[]>([]);
  const [newMessage, setNewMessage]         = useState('');
  const [showMobileList, setShowMobileList] = useState(true);
  const [loadingConvs, setLoadingConvs]     = useState(true);
  const [loadingMsgs, setLoadingMsgs]       = useState(false);
  const [sending, setSending]               = useState(false);
  const [uploading, setUploading]           = useState(false);
  const [searchQ, setSearchQ]               = useState('');
  const [peopleResults, setPeopleResults]   = useState<UserResult[]>([]);
  const [peopleLoading, setPeopleLoading]   = useState(false);
  const [startingWith, setStartingWith]     = useState<string | null>(null);
  const [lightbox, setLightbox]             = useState<string | null>(null);
  const [hasMore, setHasMore]               = useState(false);
  const [loadingMore, setLoadingMore]       = useState(false);

  const messagesEndRef  = useRef<HTMLDivElement>(null);
  const scrollAreaRef   = useRef<HTMLDivElement>(null);
  const pollRef         = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastAtRef       = useRef<string | null>(null);
  const firstAtRef      = useRef<string | null>(null);
  const searchTimer     = useRef<ReturnType<typeof setTimeout> | null>(null);
  const textareaRef     = useRef<HTMLTextAreaElement>(null);

  /* conversations */
  const loadConversations = useCallback(async () => {
    try {
      const res = await api.get<{ data: Conversation[] }>('/api/conversations');
      setConversations(res.data);
    } catch {/* silent */} finally { setLoadingConvs(false); }
  }, []);

  const stopPolling = useCallback(() => {
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
  }, []);

  const openConversation = useCallback(async (convId: string) => {
    stopPolling(); setLoadingMsgs(true); setMessages([]); setHasMore(false);
    lastAtRef.current = null; firstAtRef.current = null;
    try {
      const res = await api.get<{ data: Message[] }>(`/api/conversations/${convId}/messages?limit=100`);
      setMessages(res.data);
      if (res.data.length) {
        firstAtRef.current = res.data[0].created_at;
        lastAtRef.current  = res.data[res.data.length - 1].created_at;
        setHasMore(res.data.length >= 100);
      }
    } catch {/* silent */} finally { setLoadingMsgs(false); }

    pollRef.current = setInterval(async () => {
      try {
        const since = lastAtRef.current;
        const url = since ? `/api/conversations/${convId}/messages?since=${encodeURIComponent(since)}` : `/api/conversations/${convId}/messages`;
        const res = await api.get<{ data: Message[] }>(url);
        if (res.data.length) {
          setMessages(prev => {
            const ids = new Set(prev.map(m => m.id));
            const fresh = res.data.filter(m => !ids.has(m.id));
            if (!fresh.length) return prev;
            lastAtRef.current = fresh[fresh.length - 1].created_at;
            setConversations(pc => pc.map(c => c.id === convId ? { ...c, last_message: fresh[fresh.length - 1].body, last_message_at: fresh[fresh.length - 1].created_at } : c));
            return [...prev, ...fresh];
          });
        }
      } catch {/* retry */}
    }, 4000);
  }, [stopPolling]);

  const loadMoreMessages = useCallback(async () => {
    if (!selectedConvId || !firstAtRef.current || loadingMore) return;
    setLoadingMore(true);
    const scrollEl = scrollAreaRef.current;
    const prevScrollHeight = scrollEl?.scrollHeight ?? 0;
    try {
      const res = await api.get<{ data: Message[] }>(
        `/api/conversations/${selectedConvId}/messages?before=${encodeURIComponent(firstAtRef.current)}&limit=100`,
      );
      if (res.data.length) {
        firstAtRef.current = res.data[0].created_at;
        setHasMore(res.data.length >= 100);
        setMessages(prev => [...res.data, ...prev]);
        // Restore scroll position after prepend
        requestAnimationFrame(() => {
          if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight - prevScrollHeight;
        });
      } else {
        setHasMore(false);
      }
    } catch {/* silent */} finally { setLoadingMore(false); }
  }, [selectedConvId, loadingMore]);

  useEffect(() => () => stopPolling(), [stopPolling]);
  useEffect(() => { if (isLoggedIn) loadConversations(); }, [isLoggedIn, loadConversations]);
  useEffect(() => {
    if (selectedConvId) {
      openConversation(selectedConvId);
      setConversations(prev => prev.map(c => c.id === selectedConvId ? { ...c, unread_count: 0 } : c));
    }
  }, [selectedConvId, openConversation]);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  /* unified search */
  const handleSearch = (q: string) => {
    setSearchQ(q);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    if (q.trim().length < 2) { setPeopleResults([]); return; }
    searchTimer.current = setTimeout(async () => {
      setPeopleLoading(true);
      try {
        const res = await api.get<{ data: UserResult[] }>(`/api/users/search?q=${encodeURIComponent(q.trim())}`);
        const existing = new Set(conversations.map(c => c.other_user_id));
        setPeopleResults(res.data.filter(u => !existing.has(u.id)));
      } catch { setPeopleResults([]); } finally { setPeopleLoading(false); }
    }, 300);
  };

  const filteredConvs = searchQ.trim().length > 0
    ? conversations.filter(c => c.other_user_name.toLowerCase().includes(searchQ.toLowerCase()) || c.listing_title?.toLowerCase().includes(searchQ.toLowerCase()))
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

  /* send text */
  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConvId || sending || !user) return;
    const body = newMessage.trim();
    setNewMessage('');
    if (textareaRef.current) textareaRef.current.style.height = '24px';
    setSending(true);
    try {
      const msg = await api.post<Message>(`/api/conversations/${selectedConvId}/messages`, { body });
      lastAtRef.current = msg.created_at;
      setMessages(prev => [...prev, msg]);
      setConversations(prev => prev.map(c => c.id === selectedConvId ? { ...c, last_message: body, last_message_at: msg.created_at } : c));
    } catch { setNewMessage(body); } finally { setSending(false); }
  };

  /* image upload */
  const handleImageSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedConvId) return;
    e.target.value = '';
    if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) { toast.error('Only JPG and PNG images are allowed.'); return; }
    if (file.size > 10 * 1024 * 1024) { toast.error('Image too large — max 10 MB.'); return; }
    setUploading(true);
    try {
      const fd = new FormData(); fd.append('file', file);
      const res = await fetch('/api/upload/message', { method: 'POST', body: fd, credentials: 'include' });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((json as any)?.error?.message ?? `Upload failed (${res.status})`);
      const { public_url } = json as { public_url: string };
      const msg = await api.post<Message>(`/api/conversations/${selectedConvId}/messages`, { body: '', attachment_url: public_url });
      lastAtRef.current = msg.created_at;
      setMessages(prev => [...prev, msg]);
      setConversations(prev => prev.map(c => c.id === selectedConvId ? { ...c, last_message: '📷 Image', last_message_at: msg.created_at } : c));
    } catch (err: any) {
      toast.error(err?.message ?? 'Image upload failed.');
    } finally { setUploading(false); }
  }, [selectedConvId]);

  const activeConv = conversations.find(c => c.id === selectedConvId);

  /* guard screens */
  if (!isReady) return (
    <div className="min-h-screen bg-background"><Header />
      <div className="flex items-center justify-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
    <Footer /></div>
  );
  if (!isLoggedIn) return (
    <div className="min-h-screen bg-background"><Header />
      <div className="flex flex-col items-center justify-center py-24 px-4 text-center">
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-5"><Send className="h-8 w-8 text-primary" /></div>
        <h2 className="text-2xl font-bold mb-2">Sign in to view messages</h2>
        <p className="text-muted-foreground mb-6">Connect and communicate with hosts and other users.</p>
        <Link href="/login" className="px-6 py-3 bg-primary text-white rounded-xl hover:bg-accent transition-colors">Sign In</Link>
      </div>
    <Footer /></div>
  );

  /* ── Main ─────────────────────────────────────────────────────────────── */
  return (
    <>
      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 p-4" onClick={() => setLightbox(null)}>
          <button className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white" onClick={() => setLightbox(null)}>
            <X className="h-5 w-5" />
          </button>
          <img src={lightbox} alt="" className="max-w-[90vw] max-h-[90vh] object-contain rounded-xl shadow-2xl" onClick={e => e.stopPropagation()} />
          <a href={lightbox} target="_blank" rel="noopener noreferrer" className="absolute bottom-6 px-4 py-2 bg-white/20 hover:bg-white/30 text-white text-sm rounded-full" onClick={e => e.stopPropagation()}>
            Open full size ↗
          </a>
        </div>
      )}

      <div className="min-h-screen bg-gray-100 flex flex-col">
        <Header />

        <div className="flex-1 flex items-stretch px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto w-full">
          {/* ── Shell ───────────────────────────────────────────────── */}
          <div className="flex w-full rounded-2xl overflow-hidden shadow-xl border border-gray-200 bg-white" style={{ height: 'calc(100vh - 160px)' }}>

            {/* ══ LEFT PANEL — fixed 300 px ══════════════════════════ */}
            <div
              className={selectedConvId && !showMobileList ? 'hidden md:flex' : 'flex'}
              style={{ width: 300, minWidth: 300, flexShrink: 0, flexDirection: 'column', borderRight: '1px solid #e5e7eb', background: '#ffffff' }}
            >
              {/* Panel header */}
              <div style={{ padding: '18px 16px 12px', borderBottom: '1px solid #f0f0f0' }}>
                <p style={{ fontWeight: 700, fontSize: 16, color: '#111827', marginBottom: 12 }}>Messages</p>
                <div style={{ position: 'relative' }}>
                  <Search style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 15, height: 15, color: '#9ca3af' }} />
                  <input
                    type="text"
                    placeholder="Search or find by email…"
                    value={searchQ}
                    onChange={e => handleSearch(e.target.value)}
                    style={{ width: '100%', paddingLeft: 32, paddingRight: searchQ ? 32 : 12, paddingTop: 9, paddingBottom: 9, background: '#f3f4f6', border: 'none', borderRadius: 10, fontSize: 13, color: '#111827', outline: 'none', boxSizing: 'border-box' }}
                  />
                  {peopleLoading && <Loader2 style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', width: 14, height: 14, color: '#9ca3af', animation: 'spin 1s linear infinite' }} />}
                  {searchQ && !peopleLoading && (
                    <button onClick={() => { setSearchQ(''); setPeopleResults([]); }} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', display: 'flex' }}>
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
                    {/* Existing chats */}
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
                            <span style={{ width: 20, height: 20, background: '#10b981', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 10, fontWeight: 700, flexShrink: 0 }}>{conv.unread_count}</span>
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
                              {startingWith === u.id ? <Loader2 className="animate-spin" style={{ width: 14, height: 14 }} /> : 'Message →'}
                            </span>
                          </button>
                        ))}
                      </>
                    )}

                    {/* Empty state */}
                    {filteredConvs.length === 0 && (!isSearching || peopleResults.length === 0) && (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 24px', textAlign: 'center' }}>
                        <MessageSquarePlus style={{ width: 36, height: 36, color: '#d1d5db', marginBottom: 12 }} />
                        <p style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 4 }}>
                          {isSearching ? `No results for "${searchQ}"` : 'No conversations yet'}
                        </p>
                        <p style={{ fontSize: 12, color: '#9ca3af' }}>
                          {isSearching ? 'Try a different name or email.' : 'Search a name or email above.'}
                        </p>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* ══ RIGHT PANEL — chat window ════════════════════════════ */}
            {activeConv ? (
              <div className={showMobileList ? 'hidden md:flex' : 'flex'} style={{ flex: 1, minWidth: 0, flexDirection: 'column', background: '#f9fafb' }}>

                {/* Chat header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 20px', background: '#ffffff', borderBottom: '1px solid #e5e7eb', flexShrink: 0 }}>
                  <button onClick={() => setShowMobileList(true)} className="md:hidden" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
                    <ArrowLeft style={{ width: 20, height: 20, color: '#374151' }} />
                  </button>
                  <Avatar name={activeConv.other_user_name} url={activeConv.other_user_avatar} px={38} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 700, fontSize: 15, color: '#111827' }}>{activeConv.other_user_name}</p>
                    {activeConv.listing_title && <p style={{ fontSize: 11, color: '#6b7280' }}>Re: {activeConv.listing_title}</p>}
                  </div>
                  <button style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, borderRadius: 8 }}>
                    <Info style={{ width: 18, height: 18, color: '#9ca3af' }} />
                  </button>
                  <button style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, borderRadius: 8 }}>
                    <MoreVertical style={{ width: 18, height: 18, color: '#9ca3af' }} />
                  </button>
                </div>

                {/* Messages */}
                <div ref={scrollAreaRef} style={{ flex: 1, overflowY: 'auto', padding: '20px 20px 8px' }}>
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
                    <>
                      {/* Load More button — messages persist for at least 3 months */}
                      {hasMore && (
                        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
                          <button
                            onClick={() => void loadMoreMessages()}
                            disabled={loadingMore}
                            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 16px', background: '#f3f4f6', border: '1px solid #e5e7eb', borderRadius: 20, cursor: loadingMore ? 'default' : 'pointer', fontSize: 12, color: '#6b7280', fontWeight: 600 }}
                          >
                            {loadingMore
                              ? <Loader2 className="animate-spin" style={{ width: 13, height: 13 }} />
                              : <ArrowLeft style={{ width: 13, height: 13, transform: 'rotate(90deg)' }} />}
                            {loadingMore ? 'Loading…' : 'Load older messages'}
                          </button>
                        </div>
                      )}
                    {(() => {
                      // Group by date
                      const groups: { label: string; msgs: Message[] }[] = [];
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
                            const isMe = msg.sender_id === user?.id;
                            const isImg = !!msg.attachment_url;
                            const prevSame = idx > 0 && gMsgs[idx - 1].sender_id === msg.sender_id;
                            const nextSame = idx < gMsgs.length - 1 && gMsgs[idx + 1].sender_id === msg.sender_id;
                            const showTime = isImg || !nextSame;

                            return (
                              <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start', marginBottom: showTime ? 6 : 2 }}>
                                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, flexDirection: isMe ? 'row-reverse' : 'row' }}>
                                  {/* Avatar — only for other user, only at last in run */}
                                  {!isMe && (
                                    <div style={{ width: 28, flexShrink: 0 }}>
                                      {!nextSame && <Avatar name={activeConv.other_user_name} url={activeConv.other_user_avatar} px={28} />}
                                    </div>
                                  )}

                                  {isImg ? (
                                    /* Image bubble */
                                    <div
                                      onClick={() => setLightbox(msg.attachment_url!)}
                                      style={{ position: 'relative', cursor: 'zoom-in', borderRadius: 16, overflow: 'hidden', maxWidth: 260, boxShadow: '0 2px 8px rgba(0,0,0,0.12)' }}
                                      className="group"
                                    >
                                      <img src={msg.attachment_url!} alt="" style={{ display: 'block', maxWidth: 260, maxHeight: 220, objectFit: 'cover' }} />
                                      <div className="group-hover:opacity-100" style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s' }}
                                        onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background = 'rgba(0,0,0,0.2)'; }}
                                        onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = 'rgba(0,0,0,0)'; }}
                                      >
                                        <ZoomIn style={{ width: 22, height: 22, color: '#fff', opacity: 0, transition: 'opacity 0.2s' }}
                                          ref={el => { if (el) el.style.opacity = '0'; }}
                                        />
                                      </div>
                                    </div>
                                  ) : (
                                    /* Text bubble */
                                    <div style={{
                                      padding: '10px 14px',
                                      borderRadius: isMe ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                                      background: isMe ? '#10b981' : '#ffffff',
                                      color: isMe ? '#ffffff' : '#111827',
                                      fontSize: 14,
                                      lineHeight: 1.5,
                                      boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                                      maxWidth: 340,
                                      wordBreak: 'break-word',
                                      border: isMe ? 'none' : '1px solid #e5e7eb',
                                    }}>
                                      {msg.body}
                                    </div>
                                  )}
                                </div>

                                {/* Timestamp */}
                                {showTime && (
                                  <p style={{ fontSize: 10, color: '#9ca3af', marginTop: 3, paddingLeft: isMe ? 0 : 36, paddingRight: 0, textAlign: isMe ? 'right' : 'left' }}>
                                    {msgTime(msg.created_at)}
                                    {isMe && msg.read_at && <span style={{ marginLeft: 4, color: '#10b981' }}>· Seen</span>}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      ));
                    })()}
                    </>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input bar */}
                <div style={{ background: '#ffffff', borderTop: '1px solid #e5e7eb', padding: '12px 16px', flexShrink: 0 }}>
                  <input id="chat-img-input" type="file" accept="image/jpeg,image/jpg,image/png" className="sr-only" onChange={handleImageSelect} disabled={uploading} />
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, background: '#f3f4f6', borderRadius: 24, padding: '8px 8px 8px 14px' }}>
                    <label
                      htmlFor="chat-img-input"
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
                      onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                      style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', fontSize: 14, color: '#111827', resize: 'none', lineHeight: 1.5, minHeight: 24, maxHeight: 120, fontFamily: 'inherit' }}
                    />
                    <button
                      onClick={sendMessage}
                      disabled={!newMessage.trim() || sending}
                      style={{ flexShrink: 0, width: 36, height: 36, borderRadius: '50%', background: newMessage.trim() && !sending ? '#10b981' : '#d1d5db', border: 'none', cursor: newMessage.trim() && !sending ? 'pointer' : 'default', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s' }}
                    >
                      {sending ? <Loader2 className="animate-spin" style={{ width: 16, height: 16, color: '#fff' }} /> : <Send style={{ width: 16, height: 16, color: '#fff' }} />}
                    </button>
                  </div>
                  <p style={{ fontSize: 10, color: '#d1d5db', textAlign: 'center', marginTop: 6 }}>Enter to send · Shift+Enter for new line · JPG / PNG only</p>
                </div>
              </div>
            ) : (
              /* No conversation selected */
              <div className={`${showMobileList ? 'hidden md:flex' : 'flex'} flex-col items-center justify-center`} style={{ flex: 1, background: '#f9fafb' }}>
                <MessageSquarePlus style={{ width: 48, height: 48, color: '#d1d5db', marginBottom: 16 }} />
                <p style={{ fontWeight: 600, fontSize: 16, color: '#374151', marginBottom: 6 }}>Your Messages</p>
                <p style={{ fontSize: 13, color: '#9ca3af', textAlign: 'center', maxWidth: 260 }}>
                  Select a conversation or search for someone by name or email to start chatting.
                </p>
              </div>
            )}
          </div>
        </div>

        <Footer />
      </div>
    </>
  );
}
