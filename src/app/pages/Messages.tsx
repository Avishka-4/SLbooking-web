'use client'

import { useState, useEffect, useRef, useCallback } from 'react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { Search, Send, MoreVertical, Info, Paperclip, ArrowLeft, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/apiClient';
import Link from 'next/link';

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
  sender_name?: string;
  sender_avatar?: string | null;
}

const COLORS = ['bg-blue-500','bg-purple-500','bg-orange-500','bg-teal-500','bg-rose-500','bg-indigo-500'];

function avatarInitials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
}

function formatTime(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  if (diff < 86400000) return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  if (diff < 172800000) return 'Yesterday';
  return d.toLocaleDateString('en-US', { weekday: 'short' });
}

export default function Messages() {
  const { isLoggedIn, user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [showMobileList, setShowMobileList] = useState(true);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [sending, setSending] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastMessageAtRef = useRef<string | null>(null);

  // Load conversation list from PostgreSQL
  const loadConversations = useCallback(async () => {
    try {
      const res = await api.get<{ data: Conversation[] }>('/api/conversations');
      setConversations(res.data);
    } catch {
      // silently handle
    } finally {
      setLoadingConvs(false);
    }
  }, []);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const openConversation = useCallback(async (convId: string) => {
    stopPolling();
    setLoadingMsgs(true);
    setMessages([]);
    lastMessageAtRef.current = null;

    // Load history from PostgreSQL
    try {
      const res = await api.get<{ data: Message[] }>(`/api/conversations/${convId}/messages`);
      setMessages(res.data);
      if (res.data.length > 0) {
        lastMessageAtRef.current = res.data[res.data.length - 1].created_at;
      }
    } catch {
      // silently handle
    } finally {
      setLoadingMsgs(false);
    }

    // Poll for new messages every 4 seconds
    pollRef.current = setInterval(async () => {
      try {
        const since = lastMessageAtRef.current;
        const url = since
          ? `/api/conversations/${convId}/messages?since=${encodeURIComponent(since)}`
          : `/api/conversations/${convId}/messages`;
        const res = await api.get<{ data: Message[] }>(url);
        if (res.data.length > 0) {
          setMessages((prev) => {
            const existingIds = new Set(prev.map((m) => m.id));
            const fresh = res.data.filter((m) => !existingIds.has(m.id));
            if (fresh.length === 0) return prev;
            lastMessageAtRef.current = fresh[fresh.length - 1].created_at;
            setConversations((prevC) =>
              prevC.map((c) =>
                c.id === convId
                  ? { ...c, last_message: fresh[fresh.length - 1].body, last_message_at: fresh[fresh.length - 1].created_at }
                  : c,
              ),
            );
            return [...prev, ...fresh];
          });
        }
      } catch {
        // silently handle — polling will retry
      }
    }, 4000);
  }, [stopPolling]);

  // Cleanup on unmount
  useEffect(() => {
    return () => stopPolling();
  }, [stopPolling]);

  useEffect(() => {
    if (isLoggedIn) loadConversations();
  }, [isLoggedIn, loadConversations]);

  useEffect(() => {
    if (selectedConvId) {
      openConversation(selectedConvId);
      setConversations((prev) =>
        prev.map((c) => (c.id === selectedConvId ? { ...c, unread_count: 0 } : c)),
      );
    }
  }, [selectedConvId, openConversation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConvId || sending || !user) return;
    const body = newMessage.trim();
    setNewMessage('');
    setSending(true);

    try {
      // Save to PostgreSQL and get the persisted message back
      const msg = await api.post<Message>(`/api/conversations/${selectedConvId}/messages`, { body });

      // Append locally (sender sees it immediately)
      lastMessageAtRef.current = msg.created_at;
      setMessages((prev) => [...prev, msg]);
      setConversations((prev) =>
        prev.map((c) =>
          c.id === selectedConvId
            ? { ...c, last_message: body, last_message_at: msg.created_at }
            : c,
        ),
      );

    } catch {
      setNewMessage(body); // Restore on error
    } finally {
      setSending(false);
    }
  };

  const activeConv = conversations.find((c) => c.id === selectedConvId);
  const filteredConvs = searchQ
    ? conversations.filter(
        (c) =>
          c.other_user_name.toLowerCase().includes(searchQ.toLowerCase()) ||
          c.listing_title?.toLowerCase().includes(searchQ.toLowerCase()),
      )
    : conversations;

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex flex-col items-center justify-center py-24 px-4 text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-5">
            <Send className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Sign in to view messages</h2>
          <p className="text-muted-foreground mb-6">Connect and communicate with hosts and other users.</p>
          <Link href="/login" className="px-6 py-3 bg-primary text-white rounded-xl hover:bg-accent transition-colors">
            Sign In
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <div className="flex-1 flex max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 gap-0">
        <div className="flex w-full bg-white border border-border rounded-2xl overflow-hidden shadow-sm" style={{ height: 'calc(100vh - 160px)' }}>

          {/* Conversation List */}
          <div className={`w-full md:w-80 flex-shrink-0 border-r border-border flex flex-col ${!showMobileList && selectedConvId ? 'hidden md:flex' : 'flex'}`}>
            <div className="p-4 border-b border-border">
              <h2 className="text-lg font-bold text-foreground mb-3">Messages</h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search conversations..."
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-muted border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div className="overflow-y-auto flex-1">
              {loadingConvs ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : filteredConvs.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                  <p className="text-muted-foreground text-sm">No conversations yet.</p>
                  <p className="text-xs text-muted-foreground mt-1">Start a chat from any listing page.</p>
                </div>
              ) : (
                filteredConvs.map((conv, i) => (
                  <button
                    key={conv.id}
                    onClick={() => {
                      setSelectedConvId(conv.id);
                      setShowMobileList(false);
                    }}
                    className={`w-full flex items-start gap-3 px-4 py-3 hover:bg-muted/50 transition-colors text-left border-b border-border/50 ${
                      selectedConvId === conv.id ? 'bg-primary/5 border-l-2 border-l-primary' : ''
                    }`}
                  >
                    <div className="relative flex-shrink-0">
                      {conv.other_user_avatar ? (
                        <img src={conv.other_user_avatar} className="w-11 h-11 rounded-full object-cover" alt="" />
                      ) : (
                        <div className={`w-11 h-11 rounded-full ${COLORS[i % COLORS.length]} flex items-center justify-center text-white text-sm font-semibold`}>
                          {avatarInitials(conv.other_user_name)}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="font-semibold text-sm text-foreground truncate">{conv.other_user_name}</span>
                        {conv.last_message_at && (
                          <span className="text-xs text-muted-foreground flex-shrink-0 ml-2">{formatTime(conv.last_message_at)}</span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{conv.last_message ?? 'No messages yet'}</p>
                      {conv.listing_title && (
                        <p className="text-xs text-primary/70 truncate mt-0.5">Re: {conv.listing_title}</p>
                      )}
                    </div>
                    {conv.unread_count > 0 && (
                      <span className="flex-shrink-0 w-5 h-5 bg-primary rounded-full flex items-center justify-center text-white text-xs">
                        {conv.unread_count}
                      </span>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Chat Window */}
          {activeConv ? (
            <div className={`flex-1 flex flex-col ${showMobileList ? 'hidden md:flex' : 'flex'}`}>
              {/* Chat Header */}
              <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
                <button
                  onClick={() => setShowMobileList(true)}
                  className="md:hidden p-1.5 hover:bg-muted rounded-lg"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                {activeConv.other_user_avatar ? (
                  <img src={activeConv.other_user_avatar} className="w-10 h-10 rounded-full object-cover" alt="" />
                ) : (
                  <div className={`w-10 h-10 rounded-full ${COLORS[0]} flex items-center justify-center text-white text-sm font-semibold`}>
                    {avatarInitials(activeConv.other_user_name)}
                  </div>
                )}
                <div className="flex-1">
                  <p className="font-semibold text-foreground">{activeConv.other_user_name}</p>
                  {activeConv.listing_title && (
                    <p className="text-xs text-muted-foreground">Re: {activeConv.listing_title}</p>
                  )}
                </div>
                <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                  <Info className="h-4 w-4 text-muted-foreground" />
                </button>
                <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                  <MoreVertical className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {loadingMsgs ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex items-center justify-center py-12 text-center">
                    <div>
                      <p className="text-muted-foreground text-sm">No messages yet.</p>
                      <p className="text-xs text-muted-foreground mt-1">Send a message to start the conversation!</p>
                    </div>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMe = msg.sender_id === user?.id;
                    return (
                      <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        {!isMe && (
                          <div className={`w-8 h-8 rounded-full ${COLORS[0]} flex items-center justify-center text-white text-xs mr-2 flex-shrink-0 mt-1`}>
                            {avatarInitials(activeConv.other_user_name)}
                          </div>
                        )}
                        <div className="max-w-xs lg:max-w-md">
                          <div
                            className={`px-4 py-2.5 rounded-2xl text-sm ${
                              isMe
                                ? 'bg-primary text-white rounded-tr-sm'
                                : 'bg-muted text-foreground rounded-tl-sm'
                            }`}
                          >
                            {msg.body}
                          </div>
                          <p className={`text-xs text-muted-foreground mt-1 ${isMe ? 'text-right' : 'text-left'}`}>
                            {formatTime(msg.created_at)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="border-t border-border p-4">
                <div className="flex items-center gap-3 bg-muted rounded-xl px-4 py-2">
                  <button className="text-muted-foreground hover:text-foreground transition-colors">
                    <Paperclip className="h-5 w-5" />
                  </button>
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                    className="flex-1 bg-transparent focus:outline-none text-sm"
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!newMessage.trim() || sending}
                    className="p-2 bg-primary text-white rounded-lg hover:bg-accent transition-colors disabled:opacity-40"
                  >
                    {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className={`flex-1 flex items-center justify-center ${showMobileList ? 'hidden md:flex' : 'flex'}`}>
              <div className="text-center">
                <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Send className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground">Select a conversation to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
