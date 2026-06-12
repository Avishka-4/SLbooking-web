'use client'

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import {
  Tag, PenLine, BookOpen, Loader2, Play, ImageIcon,
  Sparkles, Users, X, ChevronLeft, ChevronRight,
  ThumbsUp, ThumbsDown, Search, Trash2, AlertTriangle, Heart,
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

/* ─── Story Reader Modal — Instagram-style ───────────────────────────────── */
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
  const [activeMedia, setActiveMedia] = useState(0);
  const [scrollPct, setScrollPct]     = useState(0);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [imgFading, setImgFading]     = useState(false);
  const [heartAnim, setHeartAnim]     = useState(false);
  const contentRef  = useRef<HTMLDivElement>(null);
  const activeRef   = useRef(0);

  const hasMedia = story.media_urls.length > 0;
  const gradient = CAT_GRADIENTS[story.category] ?? 'linear-gradient(135deg,#10b981,#3b82f6)';
  const isVoting = votingId === story.id;
  const cur      = story.media_urls[activeMedia];

  const changeMedia = useCallback((idx: number) => {
    if (idx < 0 || idx >= story.media_urls.length || idx === activeRef.current) return;
    setImgFading(true);
    setTimeout(() => { setActiveMedia(idx); activeRef.current = idx; setImgFading(false); }, 180);
  }, [story.media_urls.length]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft')  changeMedia(activeRef.current - 1);
      if (e.key === 'ArrowRight') changeMedia(activeRef.current + 1);
    };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [onClose, changeMedia]);

  const handleDoubleClick = () => {
    setHeartAnim(true);
    onVote('up');
    setTimeout(() => setHeartAnim(false), 900);
  };

  const onScroll = () => {
    const el = contentRef.current;
    if (!el) return;
    setScrollPct(Math.min(100, (el.scrollTop / (el.scrollHeight - el.clientHeight)) * 100));
  };

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.86)', backdropFilter: 'blur(16px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '12px', animation: 'bm-fade 0.22s ease forwards' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <style>{`
        @keyframes bm-fade  { from{opacity:0} to{opacity:1} }
        @keyframes bm-rise  { from{opacity:0;transform:translateY(28px) scale(0.97)} to{opacity:1;transform:none} }
        @keyframes bm-heart { 0%{opacity:0;transform:translate(-50%,-50%) scale(0.2)} 25%{opacity:1;transform:translate(-50%,-50%) scale(1.5)} 60%{opacity:1;transform:translate(-50%,-50%) scale(1.1)} 100%{opacity:0;transform:translate(-50%,-50%) scale(1.4)} }
        @keyframes bm-pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.08)} }
        .bm-scroll::-webkit-scrollbar{width:4px}
        .bm-scroll::-webkit-scrollbar-track{background:transparent}
        .bm-scroll::-webkit-scrollbar-thumb{background:#e5e7eb;border-radius:4px}
        .bm-body p{margin:0 0 16px;line-height:1.82}
        .bm-body b,.bm-body strong{font-weight:700;color:#111827}
        .bm-body i,.bm-body em{font-style:italic;color:#374151}
        .bm-body ul,.bm-body ol{margin:0 0 16px;padding-left:24px}
        .bm-body li{margin-bottom:6px;line-height:1.72}
        .bm-body h1,.bm-body h2,.bm-body h3{font-weight:700;color:#111827;margin:22px 0 8px}
        .bm-arrow{width:36px;height:36px;border-radius:50%;background:rgba(0,0,0,0.52);border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background 0.15s,transform 0.15s;backdrop-filter:blur(4px)}
        .bm-arrow:hover{background:rgba(0,0,0,0.82)!important;transform:scale(1.12)!important}
        .bm-thumb{flex-shrink:0;width:54px;height:54px;border-radius:8px;overflow:hidden;cursor:pointer;border:2.5px solid transparent;transition:all 0.16s;padding:0;background:none}
        .bm-thumb:hover{transform:scale(1.08)}
        .bm-close-btn{width:34px;height:34px;border-radius:50%;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background 0.15s,transform 0.15s;flex-shrink:0}
        .bm-close-btn:hover{transform:scale(1.12)}
        @media (max-width:720px){
          .bm-modal{flex-direction:column!important;height:95vh!important;width:98vw!important;}
          .bm-media-panel{flex:0 0 46%!important;max-height:46%!important;}
        }
      `}</style>

      <div
        className="bm-modal"
        style={{ display: 'flex', borderRadius: 20, overflow: 'hidden', width: '94vw', maxWidth: 1080, height: '90vh', boxShadow: '0 48px 130px rgba(0,0,0,0.65)', animation: 'bm-rise 0.34s cubic-bezier(0.34,1.22,0.64,1) forwards' }}
      >

        {/* ══ LEFT: Media panel ══════════════════════════════════════════════ */}
        <div
          className="bm-media-panel"
          style={{ flex: '0 0 54%', background: '#07090f', position: 'relative', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
        >
          {hasMedia ? (
            <>
              {/* Main viewer */}
              <div
                style={{ flex: 1, position: 'relative', overflow: 'hidden', cursor: 'pointer', minHeight: 0 }}
                onDoubleClick={handleDoubleClick}
              >
                {cur.type === 'image' ? (
                  <img
                    key={cur.url}
                    src={cur.url}
                    alt=""
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', opacity: imgFading ? 0 : 1, transition: 'opacity 0.18s ease' }}
                  />
                ) : (
                  <video
                    key={cur.url}
                    src={cur.url}
                    controls
                    style={{ width: '100%', height: '100%', objectFit: 'contain', opacity: imgFading ? 0 : 1, transition: 'opacity 0.18s ease' }}
                  />
                )}

                {/* Gradient overlay (bottom) */}
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 120, background: 'linear-gradient(to top,rgba(0,0,0,0.62),transparent)', pointerEvents: 'none' }} />

                {/* Heart burst on double-click */}
                {heartAnim && (
                  <div style={{ position: 'absolute', top: '50%', left: '50%', pointerEvents: 'none', zIndex: 20 }}>
                    <Heart style={{ width: 86, height: 86, color: '#ef4444', fill: '#ef4444', filter: 'drop-shadow(0 0 18px rgba(239,68,68,0.7))', animation: 'bm-heart 0.9s ease forwards' }} />
                  </div>
                )}

                {/* Image counter */}
                {story.media_urls.length > 1 && (
                  <div style={{ position: 'absolute', top: 14, right: 14, background: 'rgba(0,0,0,0.58)', backdropFilter: 'blur(6px)', borderRadius: 20, padding: '4px 13px', fontSize: 12, color: '#fff', fontWeight: 700, letterSpacing: '0.06em' }}>
                    {activeMedia + 1} / {story.media_urls.length}
                  </div>
                )}

                {/* Category badge */}
                <div style={{ position: 'absolute', bottom: story.media_urls.length > 1 ? 82 : 16, left: 16, display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.14)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.26)', borderRadius: 20, padding: '5px 14px' }}>
                  <Tag style={{ width: 11, height: 11, color: '#fff' }} />
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#fff', letterSpacing: '0.05em' }}>{story.category}</span>
                </div>

                {/* Double-tap hint */}
                {story.media_urls.length > 0 && (
                  <div style={{ position: 'absolute', bottom: story.media_urls.length > 1 ? 82 : 16, right: 14, fontSize: 10, color: 'rgba(255,255,255,0.44)', fontWeight: 500, letterSpacing: '0.04em' }}>
                    double-tap to like ♥
                  </div>
                )}

                {/* Arrow nav */}
                {activeMedia > 0 && (
                  <button className="bm-arrow" onClick={() => changeMedia(activeMedia - 1)} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}>
                    <ChevronLeft style={{ width: 20, height: 20, color: '#fff' }} />
                  </button>
                )}
                {activeMedia < story.media_urls.length - 1 && (
                  <button className="bm-arrow" onClick={() => changeMedia(activeMedia + 1)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)' }}>
                    <ChevronRight style={{ width: 20, height: 20, color: '#fff' }} />
                  </button>
                )}
              </div>

              {/* Thumbnail strip */}
              {story.media_urls.length > 1 && (
                <div style={{ height: 70, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', gap: 7, padding: '0 14px', overflowX: 'auto', flexShrink: 0 }}>
                  {story.media_urls.map((m, i) => (
                    <button
                      key={i}
                      className="bm-thumb"
                      onClick={() => changeMedia(i)}
                      style={{ borderColor: i === activeMedia ? '#10b981' : 'rgba(255,255,255,0.18)', opacity: i === activeMedia ? 1 : 0.55 }}
                    >
                      {m.type === 'image' ? (
                        <img src={m.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                      ) : (
                        <div style={{ width: '100%', height: '100%', background: '#1a2035', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Play style={{ width: 16, height: 16, color: '#fff' }} />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            /* No media — decorative gradient panel */
            <div style={{ flex: 1, background: gradient, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', gap: 20 }}>
              <div style={{ position: 'absolute', width: 340, height: 340, borderRadius: '50%', background: 'rgba(255,255,255,0.07)', top: -110, left: -80 }} />
              <div style={{ position: 'absolute', width: 240, height: 240, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', bottom: -90, right: -50 }} />
              <div style={{ position: 'absolute', width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,0.04)', top: '35%', right: -50 }} />
              <div style={{ width: 92, height: 92, background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(10px)', borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.3)' }}>
                <BookOpen style={{ width: 46, height: 46, color: '#fff' }} />
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 24, padding: '8px 20px' }}>
                <Tag style={{ width: 13, height: 13, color: '#fff' }} />
                <span style={{ fontSize: 14, fontWeight: 700, color: '#fff', letterSpacing: '0.06em' }}>{story.category}</span>
              </div>
            </div>
          )}
        </div>

        {/* ══ RIGHT: Content panel ══════════════════════════════════════════ */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#fff', minWidth: 0, position: 'relative' }}>

          {/* Reading progress bar */}
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, zIndex: 20, background: 'rgba(0,0,0,0.05)', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${scrollPct}%`, background: gradient, transition: 'width 0.12s linear' }} />
          </div>

          {/* ── Author header ── */}
          <div style={{ padding: '18px 20px 14px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
            <div style={{ position: 'relative' }}>
              <AuthorAvatar name={story.author_name} url={story.author_avatar} px={46} />
              {/* Story ring (Instagram-style) */}
              <div style={{ position: 'absolute', inset: -3, borderRadius: '50%', background: gradient, zIndex: -1, opacity: 0.8 }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: 14, fontWeight: 700, color: '#111827', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{story.author_name}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 2, flexWrap: 'wrap' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 700, color: '#059669', background: '#ecfdf5', padding: '2px 9px', borderRadius: 10 }}>
                  <Tag style={{ width: 9, height: 9 }} />{story.category}
                </span>
                <span style={{ fontSize: 11, color: '#d1d5db' }}>·</span>
                <span style={{ fontSize: 11, color: '#9ca3af', display: 'flex', alignItems: 'center', gap: 3 }}><BookOpen style={{ width: 10, height: 10 }} />{readingTime(story.description)}</span>
                <span style={{ fontSize: 11, color: '#d1d5db' }}>·</span>
                <span style={{ fontSize: 11, color: '#9ca3af' }}>{storyAge(story.created_at)}</span>
              </div>
            </div>
            <button
              className="bm-close-btn"
              onClick={onClose}
              style={{ background: '#f1f5f9', color: '#374151' }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = '#e5e7eb'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = '#f1f5f9'; }}
            >
              <X style={{ width: 16, height: 16 }} />
            </button>
          </div>

          {/* ── Scrollable body ── */}
          <div
            ref={contentRef}
            className="bm-scroll"
            onScroll={onScroll}
            style={{ flex: 1, overflowY: 'auto', padding: '24px 26px 12px', minHeight: 0 }}
          >
            <h1 style={{ fontSize: 'clamp(17px,2.4vw,24px)', fontWeight: 800, color: '#0f172a', lineHeight: 1.28, marginBottom: 18, letterSpacing: '-0.02em' }}>
              {story.title}
            </h1>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 22 }}>
              <div style={{ flex: 1, height: 1, background: '#f1f5f9' }} />
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: gradient }} />
              <div style={{ flex: 1, height: 1, background: '#f1f5f9' }} />
            </div>

            <div
              className="bm-body"
              style={{ fontSize: 15, color: '#374151', lineHeight: 1.82, letterSpacing: '0.01em' }}
              dangerouslySetInnerHTML={{ __html: story.description }}
            />

            <div style={{ height: 12 }} />
          </div>

          {/* ── Sticky footer: votes + actions ── */}
          <div style={{ padding: '12px 20px', borderTop: '1px solid #f1f5f9', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0, gap: 10, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 12, color: '#9ca3af', fontWeight: 500 }}>Helpful?</span>
              <VoteButtons story={story} userVote={userVote} onVote={onVote} voting={isVoting} size="lg" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {canDelete && (
                deleteConfirm ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 12px', borderRadius: 12, background: '#fef2f2', border: '1.5px solid #fca5a5', animation: 'bm-rise 0.18s ease' }}>
                    <AlertTriangle style={{ width: 13, height: 13, color: '#ef4444', flexShrink: 0 }} />
                    <span style={{ fontSize: 12, color: '#dc2626', fontWeight: 600 }}>Delete permanently?</span>
                    <button
                      onClick={onDelete}
                      style={{ padding: '4px 12px', borderRadius: 8, background: '#ef4444', border: 'none', cursor: 'pointer', fontSize: 12, color: '#fff', fontWeight: 700, transition: 'background 0.15s' }}
                      onMouseEnter={e => (e.currentTarget.style.background = '#dc2626')}
                      onMouseLeave={e => (e.currentTarget.style.background = '#ef4444')}
                    >Yes</button>
                    <button
                      onClick={() => setDeleteConfirm(false)}
                      style={{ padding: '4px 10px', borderRadius: 8, background: 'transparent', border: '1px solid #fca5a5', cursor: 'pointer', fontSize: 12, color: '#6b7280', fontWeight: 500 }}
                    >Cancel</button>
                  </div>
                ) : (
                  <button
                    onClick={() => setDeleteConfirm(true)}
                    style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '8px 14px', borderRadius: 10, border: '1.5px solid #fca5a5', background: '#fff', cursor: 'pointer', fontSize: 12, color: '#ef4444', fontWeight: 600, transition: 'all 0.15s' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = '#fef2f2'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = '#fff'; }}
                  >
                    <Trash2 style={{ width: 13, height: 13 }} />Delete
                  </button>
                )
              )}

              <button
                onClick={onClose}
                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 18px', borderRadius: 10, border: '1.5px solid #e5e7eb', background: 'transparent', cursor: 'pointer', fontSize: 13, color: '#374151', fontWeight: 500, transition: 'background 0.15s' }}
                onMouseEnter={e => (e.currentTarget.style.background = '#f9fafb')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                Close
              </button>
            </div>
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
