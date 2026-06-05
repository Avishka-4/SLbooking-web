'use client'

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import {
  Tag, PenLine, BookOpen, Loader2, Play, ImageIcon,
  Sparkles, Users, X, ChevronLeft, ChevronRight,
  ThumbsUp, ThumbsDown, Search, Trash2, AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

const AddStoryModal = dynamic(() => import('../components/AddStoryModal'), { ssr: false });

const CATEGORIES = ['All', 'Travel', 'Rentals', 'Lifestyle', 'Weddings', 'Guide', 'Food', 'Adventure'];
const AV_COLORS  = ['#4f46e5','#7c3aed','#db2777','#0891b2','#059669','#d97706'];

const CAT_GRADIENTS: Record<string, string> = {
  Travel:    'linear-gradient(135deg, #0ea5e9 0%, #38bdf8 100%)',
  Rentals:   'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
  Lifestyle: 'linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%)',
  Weddings:  'linear-gradient(135deg, #f43f5e 0%, #fb7185 100%)',
  Guide:     'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
  Food:      'linear-gradient(135deg, #f97316 0%, #fb923c 100%)',
  Adventure: 'linear-gradient(135deg, #06b6d4 0%, #22d3ee 100%)',
};

/* ─── Types ──────────────────────────────────────────────────────────────── */
interface Story {
  id: string;
  user_id: string;
  author_name: string;
  author_avatar: string | null;
  title: string;
  description: string;
  category: string;
  media_urls: { url: string; type: 'image' | 'video' }[];
  created_at: string;
  upvotes: number;
  downvotes: number;
}

/* ─── Helpers ────────────────────────────────────────────────────────────── */
function stripHtml(html: string): string {
  if (typeof window === 'undefined') return html;
  const d = document.createElement('div');
  d.innerHTML = html;
  return d.textContent ?? d.innerText ?? '';
}

function storyAge(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 3_600_000)      return `${Math.max(1, Math.floor(diff / 60_000))}m ago`;
  if (diff < 86_400_000)     return `${Math.floor(diff / 3_600_000)}h ago`;
  if (diff < 7 * 86_400_000) return `${Math.floor(diff / 86_400_000)}d ago`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function authorInitials(name: string) {
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
}

function avatarColor(name: string) {
  return AV_COLORS[name.charCodeAt(0) % AV_COLORS.length];
}

function readingTime(html: string): string {
  const words = stripHtml(html).split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
}

/* ─── Sub-components ─────────────────────────────────────────────────────── */
function AuthorAvatar({ name, url, px }: { name: string; url?: string | null; px: number }) {
  if (url) return (
    <img src={url} alt={name} style={{ width: px, height: px, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
  );
  return (
    <div style={{ width: px, height: px, borderRadius: '50%', background: avatarColor(name), display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: Math.round(px * 0.35), flexShrink: 0 }}>
      {authorInitials(name)}
    </div>
  );
}

/* ─── Vote Buttons ───────────────────────────────────────────────────────── */
function VoteButtons({
  story,
  userVote,
  onVote,
  voting,
  size = 'sm',
}: {
  story: Pick<Story, 'id' | 'upvotes' | 'downvotes'>;
  userVote?: 'up' | 'down';
  onVote: (vote: 'up' | 'down') => void;
  voting: boolean;
  size?: 'sm' | 'lg';
}) {
  const px = size === 'lg' ? 15 : 12;
  const pad = size === 'lg' ? '8px 18px' : '5px 12px';
  const fs = size === 'lg' ? 14 : 12;

  return (
    <div style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
      <button
        onClick={e => { e.stopPropagation(); onVote('up'); }}
        disabled={voting}
        title="Helpful"
        style={{
          display: 'flex', alignItems: 'center', gap: 5,
          padding: pad, borderRadius: 20, border: '1.5px solid',
          cursor: voting ? 'default' : 'pointer',
          fontSize: fs, fontWeight: 700,
          transition: 'all 0.18s',
          borderColor: userVote === 'up' ? '#10b981' : '#e5e7eb',
          background:  userVote === 'up' ? '#ecfdf5' : '#fff',
          color:       userVote === 'up' ? '#059669' : '#9ca3af',
          boxShadow:   userVote === 'up' ? '0 2px 8px rgba(16,185,129,0.22)' : 'none',
          transform: voting ? 'scale(0.95)' : 'scale(1)',
        }}
        onMouseEnter={e => { if (!voting && userVote !== 'up') { (e.currentTarget as HTMLButtonElement).style.borderColor = '#10b981'; (e.currentTarget as HTMLButtonElement).style.color = '#059669'; (e.currentTarget as HTMLButtonElement).style.background = '#f0fdf4'; } }}
        onMouseLeave={e => { if (userVote !== 'up') { (e.currentTarget as HTMLButtonElement).style.borderColor = '#e5e7eb'; (e.currentTarget as HTMLButtonElement).style.color = '#9ca3af'; (e.currentTarget as HTMLButtonElement).style.background = '#fff'; } }}
      >
        <ThumbsUp style={{ width: px, height: px, transition: 'transform 0.15s' }} />
        <span>{story.upvotes ?? 0}</span>
      </button>

      <button
        onClick={e => { e.stopPropagation(); onVote('down'); }}
        disabled={voting}
        title="Not helpful"
        style={{
          display: 'flex', alignItems: 'center', gap: 5,
          padding: pad, borderRadius: 20, border: '1.5px solid',
          cursor: voting ? 'default' : 'pointer',
          fontSize: fs, fontWeight: 700,
          transition: 'all 0.18s',
          borderColor: userVote === 'down' ? '#f87171' : '#e5e7eb',
          background:  userVote === 'down' ? '#fef2f2' : '#fff',
          color:       userVote === 'down' ? '#ef4444' : '#9ca3af',
          boxShadow:   userVote === 'down' ? '0 2px 8px rgba(239,68,68,0.22)' : 'none',
          transform: voting ? 'scale(0.95)' : 'scale(1)',
        }}
        onMouseEnter={e => { if (!voting && userVote !== 'down') { (e.currentTarget as HTMLButtonElement).style.borderColor = '#f87171'; (e.currentTarget as HTMLButtonElement).style.color = '#ef4444'; (e.currentTarget as HTMLButtonElement).style.background = '#fef2f2'; } }}
        onMouseLeave={e => { if (userVote !== 'down') { (e.currentTarget as HTMLButtonElement).style.borderColor = '#e5e7eb'; (e.currentTarget as HTMLButtonElement).style.color = '#9ca3af'; (e.currentTarget as HTMLButtonElement).style.background = '#fff'; } }}
      >
        <ThumbsDown style={{ width: px, height: px, transition: 'transform 0.15s' }} />
        <span>{story.downvotes ?? 0}</span>
      </button>
    </div>
  );
}

/* ─── Story Reader Modal ─────────────────────────────────────────────────── */
function BlogModal({
  story, onClose, userVote, onVote, votingId, canDelete, onDelete,
}: {
  story: Story;
  onClose: () => void;
  userVote?: 'up' | 'down';
  onVote: (vote: 'up' | 'down') => void;
  votingId: string | null;
  canDelete: boolean;
  onDelete: () => void;
}) {
  const [activeMedia, setActiveMedia]       = useState(0);
  const [scrollPct, setScrollPct]           = useState(0);
  const [deleteConfirm, setDeleteConfirm]   = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const hasMedia   = story.media_urls.length > 0;
  const gradient   = CAT_GRADIENTS[story.category] ?? 'linear-gradient(135deg, #10b981, #3b82f6)';
  const isVoting   = votingId === story.id;

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [onClose]);

  const onScroll = () => {
    const el = contentRef.current;
    if (!el) return;
    setScrollPct(Math.min(100, Math.max(0, el.scrollTop / (el.scrollHeight - el.clientHeight) * 100)));
  };

  const goMedia = (dir: number) =>
    setActiveMedia(i => Math.min(Math.max(0, i + dir), story.media_urls.length - 1));

  const jumpToMedia = (idx: number) => {
    setActiveMedia(idx);
    contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cur = story.media_urls[activeMedia];

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.78)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', animation: 'bm-backdrop 0.25s ease forwards' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <style>{`
        @keyframes bm-backdrop { from{opacity:0} to{opacity:1} }
        @keyframes bm-rise { from{opacity:0;transform:translateY(48px) scale(0.95)} to{opacity:1;transform:translateY(0) scale(1)} }
        .bm-scroll::-webkit-scrollbar{width:5px}
        .bm-scroll::-webkit-scrollbar-track{background:transparent}
        .bm-scroll::-webkit-scrollbar-thumb{background:#e5e7eb;border-radius:4px}
        .bm-body p{margin:0 0 18px;line-height:1.82}
        .bm-body b,.bm-body strong{font-weight:700;color:#111827}
        .bm-body i,.bm-body em{font-style:italic;color:#374151}
        .bm-body ul,.bm-body ol{margin:0 0 18px;padding-left:26px}
        .bm-body li{margin-bottom:8px;line-height:1.7}
        .bm-body h1,.bm-body h2,.bm-body h3{font-weight:700;color:#111827;margin:24px 0 10px}
        .bm-close:hover{background:rgba(0,0,0,0.72)!important;transform:scale(1.1)}
        .bm-arrow:hover{background:rgba(0,0,0,0.7)!important}
      `}</style>

      <div style={{ background: '#fff', borderRadius: 28, width: '100%', maxWidth: 800, maxHeight: '92vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 40px 120px rgba(0,0,0,0.5)', position: 'relative', animation: 'bm-rise 0.38s cubic-bezier(0.34,1.42,0.64,1) forwards' }}>

        {/* Reading progress */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, zIndex: 20, background: 'rgba(0,0,0,0.08)', borderRadius: '28px 28px 0 0', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${scrollPct}%`, background: gradient, transition: 'width 0.1s linear', borderRadius: 3 }} />
        </div>

        {/* Close */}
        <button
          className="bm-close"
          onClick={onClose}
          style={{ position: 'absolute', top: 14, right: 14, zIndex: 30, width: 40, height: 40, borderRadius: '50%', background: hasMedia ? 'rgba(0,0,0,0.48)' : 'rgba(0,0,0,0.07)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(6px)', transition: 'background 0.15s, transform 0.15s' }}
        >
          <X style={{ width: 18, height: 18, color: hasMedia ? '#fff' : '#374151' }} />
        </button>

        {/* Hero */}
        {hasMedia ? (
          <div style={{ position: 'relative', height: 300, background: '#0f172a', flexShrink: 0, overflow: 'hidden' }}>
            {cur.type === 'image' ? (
              <img src={cur.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            ) : (
              <video src={cur.url} controls style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            )}
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 100, background: 'linear-gradient(to top, rgba(0,0,0,0.55), transparent)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', bottom: 16, left: 20, display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.28)', borderRadius: 20, padding: '5px 14px' }}>
              <Tag style={{ width: 11, height: 11, color: '#fff' }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: '#fff', letterSpacing: '0.05em' }}>{story.category}</span>
            </div>
            {story.media_urls.length > 1 && (
              <>
                {activeMedia > 0 && (
                  <button className="bm-arrow" onClick={() => goMedia(-1)} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', width: 36, height: 36, borderRadius: '50%', background: 'rgba(0,0,0,0.45)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)', transition: 'background 0.15s' }}>
                    <ChevronLeft style={{ width: 20, height: 20, color: '#fff' }} />
                  </button>
                )}
                {activeMedia < story.media_urls.length - 1 && (
                  <button className="bm-arrow" onClick={() => goMedia(1)} style={{ position: 'absolute', right: 58, top: '50%', transform: 'translateY(-50%)', width: 36, height: 36, borderRadius: '50%', background: 'rgba(0,0,0,0.45)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)', transition: 'background 0.15s' }}>
                    <ChevronRight style={{ width: 20, height: 20, color: '#fff' }} />
                  </button>
                )}
                <div style={{ position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 6 }}>
                  {story.media_urls.map((_, idx) => (
                    <button key={idx} onClick={() => jumpToMedia(idx)} style={{ width: activeMedia === idx ? 22 : 7, height: 7, borderRadius: 4, background: activeMedia === idx ? '#fff' : 'rgba(255,255,255,0.45)', border: 'none', cursor: 'pointer', padding: 0, transition: 'width 0.22s, background 0.22s' }} />
                  ))}
                </div>
              </>
            )}
          </div>
        ) : (
          <div style={{ height: 150, flexShrink: 0, background: gradient, position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ position: 'absolute', width: 260, height: 260, borderRadius: '50%', background: 'rgba(255,255,255,0.08)', top: -90, left: -60 }} />
            <div style={{ position: 'absolute', width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', bottom: -100, right: 30 }} />
            <div style={{ width: 56, height: 56, borderRadius: 18, background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.3)' }}>
              <BookOpen style={{ width: 28, height: 28, color: '#fff' }} />
            </div>
            <div style={{ position: 'absolute', bottom: 14, left: 20, display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 20, padding: '5px 14px' }}>
              <Tag style={{ width: 11, height: 11, color: '#fff' }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: '#fff', letterSpacing: '0.05em' }}>{story.category}</span>
            </div>
          </div>
        )}

        {/* Scrollable content */}
        <div ref={contentRef} className="bm-scroll" onScroll={onScroll} style={{ flex: 1, overflowY: 'auto', padding: '28px 40px 8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12, color: '#9ca3af', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 5 }}>
              <BookOpen style={{ width: 12, height: 12 }} />{readingTime(story.description)}
            </span>
            <span style={{ color: '#e5e7eb', fontSize: 12 }}>·</span>
            <span style={{ fontSize: 12, color: '#9ca3af' }}>{storyAge(story.created_at)}</span>
          </div>

          <h1 style={{ fontSize: 'clamp(22px, 4vw, 30px)', fontWeight: 800, color: '#0f172a', lineHeight: 1.22, marginBottom: 22, letterSpacing: '-0.02em' }}>
            {story.title}
          </h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', background: '#f8fafc', borderRadius: 16, marginBottom: 28, border: '1px solid #f1f5f9' }}>
            <AuthorAvatar name={story.author_name} url={story.author_avatar} px={44} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: 15, fontWeight: 700, color: '#111827', margin: 0 }}>{story.author_name}</p>
              <p style={{ fontSize: 12, color: '#9ca3af', margin: '2px 0 0' }}>Community Member</p>
            </div>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <PenLine style={{ width: 15, height: 15, color: '#fff' }} />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 26 }}>
            <div style={{ flex: 1, height: 1, background: '#f1f5f9' }} />
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: gradient }} />
            <div style={{ flex: 1, height: 1, background: '#f1f5f9' }} />
          </div>

          <div
            className="bm-body"
            style={{ fontSize: 16, color: '#374151', lineHeight: 1.82, letterSpacing: '0.01em' }}
            dangerouslySetInnerHTML={{ __html: story.description }}
          />

          {story.media_urls.length > 1 && (
            <div style={{ marginTop: 32, paddingTop: 24, borderTop: '1.5px solid #f1f5f9' }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 7 }}>
                <ImageIcon style={{ width: 13, height: 13 }} />{story.media_urls.length} media items
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {story.media_urls.map((media, idx) => (
                  <button key={idx} onClick={() => jumpToMedia(idx)} style={{ width: 80, height: 58, borderRadius: 10, overflow: 'hidden', cursor: 'pointer', border: '2.5px solid', transition: 'opacity 0.15s, transform 0.15s, border-color 0.15s', borderColor: activeMedia === idx ? '#10b981' : 'transparent', opacity: activeMedia === idx ? 1 : 0.62, padding: 0, background: 'none', flexShrink: 0 }}>
                    {media.type === 'image' ? (
                      <img src={media.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    ) : (
                      <div style={{ width: '100%', height: '100%', background: '#1e293b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Play style={{ width: 20, height: 20, color: '#fff' }} />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Bottom spacer so footer doesn't cut content */}
          <div style={{ height: 24 }} />
        </div>

        {/* ── Sticky footer: votes + delete + close ── */}
        <div style={{ padding: '12px 24px', borderTop: '1px solid #f1f5f9', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0, gap: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 12, color: '#9ca3af', fontWeight: 500 }}>Was this helpful?</span>
            <VoteButtons story={story} userVote={userVote} onVote={onVote} voting={isVoting} size="lg" />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {/* Delete — two-step confirmation */}
            {canDelete && (
              deleteConfirm ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 12, background: '#fef2f2', border: '1.5px solid #fca5a5', animation: 'bm-rise 0.18s ease forwards' }}>
                  <AlertTriangle style={{ width: 14, height: 14, color: '#ef4444', flexShrink: 0 }} />
                  <span style={{ fontSize: 12, color: '#dc2626', fontWeight: 600 }}>Delete permanently?</span>
                  <button
                    onClick={onDelete}
                    style={{ padding: '4px 12px', borderRadius: 8, background: '#ef4444', border: 'none', cursor: 'pointer', fontSize: 12, color: '#fff', fontWeight: 700, transition: 'background 0.15s' }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#dc2626')}
                    onMouseLeave={e => (e.currentTarget.style.background = '#ef4444')}
                  >
                    Yes, delete
                  </button>
                  <button
                    onClick={() => setDeleteConfirm(false)}
                    style={{ padding: '4px 10px', borderRadius: 8, background: 'transparent', border: '1px solid #fca5a5', cursor: 'pointer', fontSize: 12, color: '#6b7280', fontWeight: 500 }}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setDeleteConfirm(true)}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 16px', borderRadius: 12, border: '1.5px solid #fca5a5', background: '#fff', cursor: 'pointer', fontSize: 13, color: '#ef4444', fontWeight: 500, transition: 'all 0.15s' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = '#fef2f2'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = '#fff'; }}
                >
                  <Trash2 style={{ width: 14, height: 14 }} /> Delete
                </button>
              )
            )}

            <button
              onClick={onClose}
              style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 20px', borderRadius: 12, border: '1.5px solid #e5e7eb', background: 'transparent', cursor: 'pointer', fontSize: 13, color: '#374151', fontWeight: 500, transition: 'background 0.15s' }}
              onMouseEnter={e => (e.currentTarget.style.background = '#f9fafb')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Main page ──────────────────────────────────────────────────────────── */
export default function Blogs() {
  const { isLoggedIn, user } = useAuth();
  const [activeCategory, setActiveCategory] = useState('All');
  const [showModal, setShowModal]           = useState(false);
  const [stories, setStories]               = useState<Story[]>([]);
  const [storiesLoading, setStoriesLoading] = useState(true);
  const [selectedStory, setSelectedStory]  = useState<Story | null>(null);
  const [searchQuery, setSearchQuery]       = useState('');
  const [userVotes, setUserVotes]           = useState<Record<string, 'up' | 'down'>>({});
  const [votingId, setVotingId]             = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId]           = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const canDeleteStory = (story: Story) =>
    !!user && (user.id === story.user_id || user.role === 'admin');

  /* Filtered stories (client-side, instantaneous) */
  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return stories;
    return stories.filter(s =>
      s.title.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q) ||
      stripHtml(s.description).toLowerCase().includes(q),
    );
  }, [stories, searchQuery]);

  /* Fetch per-user votes after stories load */
  const fetchUserVotes = useCallback(async (ids: string[]) => {
    if (!isLoggedIn || ids.length === 0) return;
    try {
      const res = await fetch(`/api/stories/my-votes?ids=${ids.join(',')}`, { credentials: 'include' });
      if (res.ok) {
        const json = await res.json();
        setUserVotes(json.votes ?? {});
      }
    } catch {}
  }, [isLoggedIn]);

  const fetchStories = useCallback(async (cat: string) => {
    setStoriesLoading(true);
    try {
      const url = cat && cat !== 'All' ? `/api/stories?category=${encodeURIComponent(cat)}` : '/api/stories';
      const res  = await fetch(url);
      const json = await res.json();
      const data: Story[] = json.data ?? [];
      setStories(data);
      fetchUserVotes(data.map(s => s.id));
    } catch { setStories([]); }
    finally { setStoriesLoading(false); }
  }, [fetchUserVotes]);

  useEffect(() => { fetchStories(activeCategory); }, [activeCategory, fetchStories]);

  /* Voting — optimistic update + server sync */
  const handleVote = useCallback(async (storyId: string, vote: 'up' | 'down') => {
    if (!isLoggedIn) { toast.error('Sign in to vote on stories'); return; }
    if (votingId) return;

    const current   = userVotes[storyId];
    const story     = stories.find(s => s.id === storyId);
    if (!story) return;

    /* Calculate optimistic deltas */
    let ups   = story.upvotes   ?? 0;
    let downs = story.downvotes ?? 0;
    let newVote: 'up' | 'down' | null = vote;

    if (current === vote) {
      newVote = null;
      if (vote === 'up') ups   = Math.max(0, ups   - 1);
      else               downs = Math.max(0, downs - 1);
    } else if (current) {
      if (vote === 'up') { ups++; downs = Math.max(0, downs - 1); }
      else               { downs++; ups = Math.max(0, ups   - 1); }
    } else {
      if (vote === 'up') ups++;
      else               downs++;
    }

    /* Apply optimistically */
    const patch = (s: Story) => s.id === storyId ? { ...s, upvotes: ups, downvotes: downs } : s;
    setStories(prev => prev.map(patch));
    setSelectedStory(prev => prev?.id === storyId ? patch(prev) : prev);
    setUserVotes(prev => {
      const next = { ...prev };
      if (newVote === null) delete next[storyId];
      else next[storyId] = newVote;
      return next;
    });

    setVotingId(storyId);
    try {
      const res = await fetch(`/api/stories/${storyId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ vote }),
      });
      if (res.ok) {
        const data = await res.json();
        const sync = (s: Story) => s.id === storyId ? { ...s, upvotes: data.upvotes, downvotes: data.downvotes } : s;
        setStories(prev => prev.map(sync));
        setSelectedStory(prev => prev?.id === storyId ? sync(prev) : prev);
        setUserVotes(prev => {
          const next = { ...prev };
          if (!data.user_vote) delete next[storyId];
          else next[storyId] = data.user_vote;
          return next;
        });
      } else {
        /* Revert on failure */
        fetchStories(activeCategory);
      }
    } catch {
      fetchStories(activeCategory);
    } finally {
      setVotingId(null);
    }
  }, [isLoggedIn, votingId, userVotes, stories, activeCategory, fetchStories]);

  /* Delete a story */
  const handleDelete = useCallback(async (storyId: string) => {
    setDeletingId(storyId);
    try {
      const res = await fetch(`/api/stories/${storyId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        setStories(prev => prev.filter(s => s.id !== storyId));
        if (selectedStory?.id === storyId) setSelectedStory(null);
        toast.success('Story deleted successfully');
      } else {
        const data = await res.json().catch(() => ({}));
        toast.error((data as any)?.error?.message ?? 'Failed to delete story');
      }
    } catch {
      toast.error('Failed to delete story');
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  }, [selectedStory]);

  /* ── Render ────────────────────────────────────────────────────────────── */
  return (
    <div className="min-h-screen" style={{ background: '#f8fafc' }}>
      <Header />

      {/* ── Hero ── */}
      <section style={{ background: 'linear-gradient(135deg, #ecfdf5 0%, #ffffff 45%, #eff6ff 100%)', padding: '52px 24px 44px', borderBottom: '1px solid #e5e7eb' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 24 }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: 24, padding: '5px 14px', marginBottom: 14 }}>
              <BookOpen style={{ width: 14, height: 14, color: '#059669' }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: '#059669', textTransform: 'uppercase', letterSpacing: '0.07em' }}>SLbooking Stories</span>
            </div>
            <h1 style={{ fontSize: 'clamp(28px, 5vw, 44px)', fontWeight: 800, color: '#111827', marginBottom: 10, lineHeight: 1.15 }}>
              Travel Diaries &<br />Local Stories
            </h1>
            <p style={{ fontSize: 16, color: '#6b7280', maxWidth: 460, lineHeight: 1.6 }}>
              Insights from locals and travellers across Sri Lanka — real tips, personal stories, and hidden gems.
            </p>
          </div>

          {isLoggedIn ? (
            <button
              onClick={() => setShowModal(true)}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '15px 28px', background: 'linear-gradient(135deg, #10b981, #059669)', borderRadius: 18, border: 'none', cursor: 'pointer', color: '#fff', fontWeight: 700, fontSize: 15, boxShadow: '0 6px 22px rgba(16,185,129,0.38)', transition: 'transform 0.15s, box-shadow 0.15s' }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)'; (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 10px 30px rgba(16,185,129,0.48)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'; (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 6px 22px rgba(16,185,129,0.38)'; }}
            >
              <div style={{ width: 32, height: 32, background: 'rgba(255,255,255,0.2)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <PenLine style={{ width: 16, height: 16 }} />
              </div>
              Add a Story
            </button>
          ) : (
            <div style={{ padding: '14px 20px', background: '#fff', borderRadius: 16, border: '1.5px dashed #d1d5db', textAlign: 'center', maxWidth: 200 }}>
              <Sparkles style={{ width: 22, height: 22, color: '#10b981', margin: '0 auto 6px' }} />
              <p style={{ fontSize: 13, color: '#374151', fontWeight: 500, margin: '0 0 6px' }}>Sign in to share your story</p>
              <Link href="/login" style={{ fontSize: 13, color: '#10b981', fontWeight: 600, textDecoration: 'none' }}>Sign in →</Link>
            </div>
          )}
        </div>
      </section>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '36px 24px' }}>

        {/* ── Category filter ── */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, overflowX: 'auto', paddingBottom: 4 }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => { setActiveCategory(cat); setSearchQuery(''); }}
              style={{ padding: '8px 20px', borderRadius: 24, whiteSpace: 'nowrap', cursor: 'pointer', fontWeight: 600, fontSize: 13, border: '2px solid', transition: 'all 0.18s', borderColor: activeCategory === cat ? '#10b981' : '#e5e7eb', background: activeCategory === cat ? '#10b981' : '#fff', color: activeCategory === cat ? '#fff' : '#374151', boxShadow: activeCategory === cat ? '0 2px 10px rgba(16,185,129,0.3)' : 'none', transform: activeCategory === cat ? 'scale(1.04)' : 'scale(1)' }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* ── Search bar ── */}
        <div style={{ marginBottom: 32, position: 'relative' }}>
          <div
            style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#fff', borderRadius: 18, padding: '14px 20px', boxShadow: '0 2px 16px rgba(0,0,0,0.07)', border: '2px solid', borderColor: searchQuery ? '#10b981' : 'transparent', transition: 'border-color 0.2s, box-shadow 0.2s' }}
            onClick={() => searchRef.current?.focus()}
          >
            <Search style={{ width: 18, height: 18, color: searchQuery ? '#10b981' : '#9ca3af', flexShrink: 0, transition: 'color 0.2s' }} />
            <input
              ref={searchRef}
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search stories by title, topic, or keyword…"
              style={{ flex: 1, border: 'none', outline: 'none', fontSize: 15, color: '#111827', background: 'transparent', fontFamily: 'inherit' }}
            />
            {searchQuery && (
              <button
                onClick={() => { setSearchQuery(''); searchRef.current?.focus(); }}
                style={{ width: 26, height: 26, borderRadius: '50%', background: '#f1f5f9', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'background 0.15s' }}
                onMouseEnter={e => (e.currentTarget.style.background = '#e5e7eb')}
                onMouseLeave={e => (e.currentTarget.style.background = '#f1f5f9')}
              >
                <X style={{ width: 13, height: 13, color: '#6b7280' }} />
              </button>
            )}
            {searchQuery && (
              <span style={{ fontSize: 12, color: '#9ca3af', fontWeight: 500, whiteSpace: 'nowrap', flexShrink: 0 }}>
                {filteredStories.length} result{filteredStories.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>

        {/* ── Community Stories section ── */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 28 }}>
            <div style={{ width: 4, height: 24, background: 'linear-gradient(180deg, #8b5cf6, #db2777)', borderRadius: 2, marginRight: 10 }} />
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: '#111827', margin: 0 }}>Community Stories</h2>
              <p style={{ fontSize: 13, color: '#9ca3af', margin: '2px 0 0' }}>
                {searchQuery
                  ? `Showing ${filteredStories.length} result${filteredStories.length !== 1 ? 's' : ''} for "${searchQuery}"`
                  : 'Real experiences from our community — click any card to read'}
              </p>
            </div>
          </div>

          {storiesLoading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '64px 0', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
              <Loader2 style={{ width: 32, height: 32, color: '#10b981', animation: 'spin 0.8s linear infinite' }} />
              <p style={{ fontSize: 14, color: '#9ca3af' }}>Loading stories…</p>
            </div>
          ) : filteredStories.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '72px 24px', background: '#fff', borderRadius: 24, border: '2px dashed #e5e7eb' }}>
              <div style={{ width: 72, height: 72, background: 'linear-gradient(135deg, #f0fdf4, #eff6ff)', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px' }}>
                {searchQuery ? <Search style={{ width: 32, height: 32, color: '#9ca3af' }} /> : <Users style={{ width: 32, height: 32, color: '#10b981' }} />}
              </div>
              <h3 style={{ fontSize: 20, fontWeight: 700, color: '#111827', marginBottom: 8 }}>
                {searchQuery ? `No results for "${searchQuery}"` : 'No stories yet'}
              </h3>
              <p style={{ fontSize: 14, color: '#9ca3af', maxWidth: 340, margin: '0 auto 24px', lineHeight: 1.7 }}>
                {searchQuery
                  ? 'Try a different search term or browse by category.'
                  : `${activeCategory !== 'All' ? `No ${activeCategory} stories yet — ` : ''}Be the first to share your experience!`}
              </p>
              {searchQuery ? (
                <button onClick={() => setSearchQuery('')} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 24px', background: '#f1f5f9', borderRadius: 14, border: 'none', cursor: 'pointer', color: '#374151', fontWeight: 600, fontSize: 14 }}>
                  Clear search
                </button>
              ) : isLoggedIn ? (
                <button onClick={() => setShowModal(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '13px 28px', background: 'linear-gradient(135deg, #10b981, #059669)', borderRadius: 14, border: 'none', cursor: 'pointer', color: '#fff', fontWeight: 600, fontSize: 14, boxShadow: '0 4px 16px rgba(16,185,129,0.35)' }}>
                  <PenLine style={{ width: 16, height: 16 }} /> Write the First Story
                </button>
              ) : (
                <Link href="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '13px 28px', background: 'linear-gradient(135deg, #10b981, #059669)', borderRadius: 14, textDecoration: 'none', color: '#fff', fontWeight: 600, fontSize: 14 }}>
                  Sign in to Share →
                </Link>
              )}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}>
              {filteredStories.map((story, i) => {
                const firstMedia = story.media_urls?.[0];
                const plainText  = stripHtml(story.description);
                const excerpt    = plainText.length > 155 ? plainText.slice(0, 155) + '…' : plainText;
                const gradient   = CAT_GRADIENTS[story.category] ?? `linear-gradient(135deg, ${AV_COLORS[i % AV_COLORS.length]}, ${AV_COLORS[(i + 2) % AV_COLORS.length]})`;
                const uv         = userVotes[story.id];

                const isConfirming = confirmDeleteId === story.id;
                const isDeleting   = deletingId === story.id;
                const showDelete   = canDeleteStory(story);

                return (
                  <article
                    key={story.id}
                    onClick={() => { if (!isConfirming) setSelectedStory(story); }}
                    style={{ background: '#fff', borderRadius: 22, overflow: 'hidden', boxShadow: '0 2px 14px rgba(0,0,0,0.06)', transition: 'box-shadow 0.22s, transform 0.22s', cursor: isConfirming ? 'default' : 'pointer', display: 'flex', flexDirection: 'column', position: 'relative' }}
                    onMouseEnter={e => { if (!isConfirming) { (e.currentTarget as HTMLElement).style.boxShadow = '0 12px 40px rgba(0,0,0,0.13)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)'; } }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 14px rgba(0,0,0,0.06)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; }}
                  >
                    {/* Delete confirmation overlay */}
                    {isConfirming && (
                      <div
                        onClick={e => e.stopPropagation()}
                        style={{ position: 'absolute', inset: 0, zIndex: 10, background: 'rgba(255,255,255,0.96)', backdropFilter: 'blur(4px)', borderRadius: 22, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24, animation: 'bm-rise 0.18s ease forwards' }}
                      >
                        <div style={{ width: 52, height: 52, borderRadius: 16, background: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Trash2 style={{ width: 24, height: 24, color: '#ef4444' }} />
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <p style={{ fontSize: 15, fontWeight: 700, color: '#111827', margin: '0 0 4px' }}>Delete this story?</p>
                          <p style={{ fontSize: 12, color: '#9ca3af', margin: 0 }}>This action cannot be undone</p>
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            onClick={() => handleDelete(story.id)}
                            disabled={isDeleting}
                            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 20px', borderRadius: 12, background: '#ef4444', border: 'none', cursor: isDeleting ? 'default' : 'pointer', fontSize: 13, color: '#fff', fontWeight: 700, transition: 'background 0.15s', opacity: isDeleting ? 0.7 : 1 }}
                            onMouseEnter={e => { if (!isDeleting) (e.currentTarget as HTMLButtonElement).style.background = '#dc2626'; }}
                            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = '#ef4444'; }}
                          >
                            {isDeleting ? <Loader2 style={{ width: 13, height: 13, animation: 'spin 0.8s linear infinite' }} /> : <Trash2 style={{ width: 13, height: 13 }} />}
                            {isDeleting ? 'Deleting…' : 'Yes, delete'}
                          </button>
                          <button
                            onClick={e => { e.stopPropagation(); setConfirmDeleteId(null); }}
                            style={{ padding: '10px 18px', borderRadius: 12, border: '1.5px solid #e5e7eb', background: '#fff', cursor: 'pointer', fontSize: 13, color: '#374151', fontWeight: 500, transition: 'background 0.15s' }}
                            onMouseEnter={e => (e.currentTarget.style.background = '#f9fafb')}
                            onMouseLeave={e => (e.currentTarget.style.background = '#fff')}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                    {/* Media or gradient stripe */}
                    {firstMedia ? (
                      <div style={{ aspectRatio: '16/9', overflow: 'hidden', position: 'relative', background: '#1f2937', flexShrink: 0 }}>
                        {firstMedia.type === 'image' ? (
                          <img src={firstMedia.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s' }} />
                        ) : (
                          <>
                            <video src={firstMedia.url} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.7 }} muted playsInline />
                            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <div style={{ width: 46, height: 46, background: 'rgba(255,255,255,0.92)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.25)' }}>
                                <Play style={{ width: 18, height: 18, color: '#111827', marginLeft: 2 }} />
                              </div>
                            </div>
                          </>
                        )}
                        {story.media_urls.length > 1 && (
                          <div style={{ position: 'absolute', bottom: 8, right: 8, background: 'rgba(0,0,0,0.62)', borderRadius: 8, padding: '3px 9px', display: 'flex', alignItems: 'center', gap: 5 }}>
                            <ImageIcon style={{ width: 11, height: 11, color: '#fff' }} />
                            <span style={{ fontSize: 11, color: '#fff', fontWeight: 600 }}>{story.media_urls.length}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div style={{ height: 8, background: gradient, flexShrink: 0 }} />
                    )}

                    <div style={{ padding: '18px 20px 20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#059669', fontWeight: 700, background: '#ecfdf5', padding: '3px 10px', borderRadius: 12 }}>
                          <Tag style={{ width: 10, height: 10 }} />{story.category}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 11, color: '#9ca3af' }}>{storyAge(story.created_at)}</span>
                          {showDelete && (
                            <button
                              onClick={e => { e.stopPropagation(); setConfirmDeleteId(story.id); }}
                              title="Delete story"
                              style={{ width: 26, height: 26, borderRadius: 8, background: '#fef2f2', border: '1px solid #fecaca', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.15s, transform 0.15s', flexShrink: 0 }}
                              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = '#fee2e2'; (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.1)'; }}
                              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = '#fef2f2'; (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)'; }}
                            >
                              <Trash2 style={{ width: 12, height: 12, color: '#ef4444' }} />
                            </button>
                          )}
                        </div>
                      </div>

                      <h3 style={{ fontWeight: 700, fontSize: 16, color: '#111827', marginBottom: 8, lineHeight: 1.4 }} className="line-clamp-2">{story.title}</h3>
                      <p style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.65, marginBottom: 16, flex: 1 }} className="line-clamp-3">{excerpt}</p>

                      {/* Card footer: author + vote buttons + read arrow */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 14, borderTop: '1px solid #f3f4f6' }}>
                        <AuthorAvatar name={story.author_name} url={story.author_avatar} px={30} />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <p style={{ fontSize: 12, fontWeight: 600, color: '#374151', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{story.author_name}</p>
                          <p style={{ fontSize: 11, color: '#9ca3af', margin: 0 }}>{readingTime(story.description)}</p>
                        </div>
                        {/* Votes */}
                        <div onClick={e => e.stopPropagation()} style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                          <VoteButtons story={story} userVote={uv} onVote={v => handleVote(story.id, v)} voting={votingId === story.id} size="sm" />
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Footer />

      {showModal && (
        <AddStoryModal
          onClose={() => setShowModal(false)}
          onSuccess={() => fetchStories(activeCategory)}
        />
      )}

      {selectedStory && (
        <BlogModal
          story={selectedStory}
          onClose={() => setSelectedStory(null)}
          userVote={userVotes[selectedStory.id]}
          onVote={v => handleVote(selectedStory.id, v)}
          votingId={votingId}
          canDelete={canDeleteStory(selectedStory)}
          onDelete={() => handleDelete(selectedStory.id)}
        />
      )}
    </div>
  );
}
