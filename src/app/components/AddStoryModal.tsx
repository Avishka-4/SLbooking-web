'use client'

import { useState, useRef, useCallback, useEffect } from 'react';
import {
  X, Bold, Italic, Upload, Loader2, BookOpen,
  CheckCircle2, PenLine, Film, ImageIcon, Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';

/* ─── Constants ─────────────────────────────────────────────────────────── */
const CATEGORIES = ['Travel', 'Rentals', 'Lifestyle', 'Weddings', 'Guide', 'Food', 'Adventure'];
const MAX_MEDIA   = 5;
const MAX_BYTES   = 5 * 1024 * 1024;
const AV_COLORS   = ['#4f46e5','#7c3aed','#db2777','#0891b2','#059669','#d97706'];

/* ─── Types ──────────────────────────────────────────────────────────────── */
interface MediaItem {
  id: string;
  url: string;
  type: 'image' | 'video';
  previewUrl: string;
  uploading: boolean;
  progress: number;
}

interface Props {
  onClose: () => void;
  onSuccess: () => void;
}

/* ─── Helpers ────────────────────────────────────────────────────────────── */
function formatNow() {
  const d = new Date();
  return {
    date: d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
    time: d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
  };
}

/* ─── Component ──────────────────────────────────────────────────────────── */
export default function AddStoryModal({ onClose, onSuccess }: Props) {
  const { user } = useAuth();
  const [title, setTitle]         = useState('');
  const [category, setCategory]   = useState('Travel');
  const [media, setMedia]         = useState<MediaItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [dragOver, setDragOver]   = useState(false);
  const [editorEmpty, setEditorEmpty] = useState(true);
  const [visible, setVisible]     = useState(false);
  const [boldActive, setBoldActive]   = useState(false);
  const [italicActive, setItalicActive] = useState(false);

  const editorRef   = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { date, time } = formatNow();

  /* animate in */
  useEffect(() => { requestAnimationFrame(() => setVisible(true)); }, []);

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 220);
  };

  /* track bold/italic state on selection change */
  useEffect(() => {
    const check = () => {
      setBoldActive(document.queryCommandState('bold'));
      setItalicActive(document.queryCommandState('italic'));
    };
    document.addEventListener('selectionchange', check);
    return () => document.removeEventListener('selectionchange', check);
  }, []);

  const execFormat = (cmd: string) => {
    const sel = typeof window !== 'undefined' ? window.getSelection() : null;
    const isInside = sel && sel.anchorNode && editorRef.current?.contains(sel.anchorNode);
    if (!isInside) {
      editorRef.current?.focus();
    }
    document.execCommand(cmd, false);
    setBoldActive(document.queryCommandState('bold'));
    setItalicActive(document.queryCommandState('italic'));
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    if (!text) return;
    if (document.queryCommandSupported && document.queryCommandSupported('insertText')) {
      document.execCommand('insertText', false, text);
    } else {
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount) return;
      sel.deleteFromDocument();
      const node = document.createTextNode(text);
      sel.getRangeAt(0).insertNode(node);
      sel.collapseToEnd();
    }
    const txt = editorRef.current?.textContent?.trim() ?? '';
    setEditorEmpty(txt === '');
  };

  const checkEmpty = () => {
    const txt = editorRef.current?.textContent?.trim() ?? '';
    setEditorEmpty(txt === '');
  };

  /* ── Media upload ──────────────────────────────────────────────────── */
  const uploadFile = useCallback(async (file: File): Promise<void> => {
    const mime    = file.type.toLowerCase();
    const isImage = mime.startsWith('image/');
    const isVideo = mime.startsWith('video/');

    if (!isImage && !isVideo) { toast.error('Only images and videos are allowed.'); return; }
    if (file.size > MAX_BYTES)  { toast.error('File too large — max 5 MB per file.'); return; }

    const tempId     = Math.random().toString(36).slice(2);
    const previewUrl = URL.createObjectURL(file);

    setMedia(prev => [...prev, { id: tempId, url: '', type: isImage ? 'image' : 'video', previewUrl, uploading: true, progress: 0 }]);

    /* fake progress ticks */
    let prog = 0;
    const ticker = setInterval(() => {
      prog = Math.min(prog + Math.random() * 18 + 4, 82);
      setMedia(prev => prev.map(m => m.id === tempId ? { ...m, progress: prog } : m));
    }, 120);

    try {
      const fd = new FormData();
      fd.append('file', file);
      const res  = await fetch('/api/upload/story-media', { method: 'POST', body: fd, credentials: 'include' });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((json as any)?.error?.message ?? 'Upload failed');

      clearInterval(ticker);
      const { public_url, type } = json as { public_url: string; type: 'image' | 'video' };
      setMedia(prev => prev.map(m => m.id === tempId
        ? { ...m, url: public_url, type, uploading: false, progress: 100 }
        : m,
      ));
    } catch (err: any) {
      clearInterval(ticker);
      setMedia(prev => { const item = prev.find(m => m.id === tempId); if (item) URL.revokeObjectURL(item.previewUrl); return prev.filter(m => m.id !== tempId); });
      toast.error(err?.message ?? 'Upload failed.');
    }
  }, []);

  const handleFiles = useCallback((files: FileList | File[]) => {
    const arr   = Array.from(files);
    const done  = media.filter(m => !m.uploading).length;
    const slots = MAX_MEDIA - media.length;
    if (slots <= 0) { toast.error(`Maximum ${MAX_MEDIA} files allowed.`); return; }
    arr.slice(0, slots).forEach(f => uploadFile(f));
  }, [media, uploadFile]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const removeMedia = (id: string) => {
    setMedia(prev => {
      const item = prev.find(m => m.id === id);
      if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl);
      return prev.filter(m => m.id !== id);
    });
  };

  /* ── Submit ────────────────────────────────────────────────────────── */
  const handleSubmit = async () => {
    if (!title.trim()) { toast.error('Please add a title for your story.'); return; }
    const html = editorRef.current?.innerHTML ?? '';
    const text = editorRef.current?.textContent?.trim() ?? '';
    if (!text) { toast.error('Please write your story in the description.'); return; }
    if (media.some(m => m.uploading)) { toast.error('Please wait for uploads to finish.'); return; }

    setSubmitting(true);
    try {
      const res = await fetch('/api/stories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          title: title.trim(),
          description: html,
          category,
          media_urls: media.map(m => ({ url: m.url, type: m.type })),
        }),
      });
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error((e as any)?.error?.message ?? 'Failed to publish');
      }
      setSubmitted(true);
      toast.success('Your story has been published!');
      setTimeout(() => { onSuccess(); handleClose(); }, 1400);
    } catch (err: any) {
      toast.error(err?.message ?? 'Failed to publish story.');
    } finally {
      setSubmitting(false);
    }
  };

  const initials = user?.name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() ?? '?';
  const avatarBg = AV_COLORS[user?.name?.charCodeAt(0) ?? 0 % AV_COLORS.length];
  const uploading = media.some(m => m.uploading);
  const canSubmit = !submitting && !submitted && !uploading;

  /* ── Render ──────────────────────────────────────────────────────────── */
  return (
    <div
      className="fixed inset-0 z-[300] flex items-end sm:items-center justify-center p-0 sm:p-4"
      style={{ background: visible ? 'rgba(0,0,0,0.55)' : 'transparent', backdropFilter: visible ? 'blur(4px)' : 'none', transition: 'background 0.22s, backdrop-filter 0.22s' }}
      onClick={handleClose}
    >
      {/* ── Card ── */}
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: 680,
          maxHeight: '92vh',
          background: '#fff',
          borderRadius: '24px 24px 24px 24px',
          overflow: 'hidden',
          display: 'flex', flexDirection: 'column',
          transform: visible ? 'translateY(0) scale(1)' : 'translateY(60px) scale(0.96)',
          opacity: visible ? 1 : 0,
          transition: 'transform 0.25s cubic-bezier(0.34,1.4,0.64,1), opacity 0.22s',
          boxShadow: '0 40px 100px rgba(0,0,0,0.22)',
        }}
      >
        {/* ── Top gradient bar ── */}
        <div style={{ height: 4, background: 'linear-gradient(90deg, #10b981, #3b82f6, #8b5cf6)', flexShrink: 0 }} />

        {/* ── Author header ── */}
        <div style={{ padding: '18px 24px 14px', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <div style={{ width: 46, height: 46, borderRadius: '50%', background: avatarBg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 17, flexShrink: 0, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
            {user?.avatar
              ? <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : initials}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontWeight: 700, fontSize: 15, color: '#111827', margin: 0 }}>{user?.name ?? 'You'}</p>
            <p style={{ fontSize: 12, color: '#9ca3af', margin: 0, marginTop: 2 }}>
              {date} · {time}
            </p>
          </div>
          <button
            onClick={handleClose}
            style={{ width: 34, height: 34, borderRadius: '50%', background: '#f3f4f6', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6b7280', flexShrink: 0, transition: 'background 0.15s' }}
            onMouseEnter={e => (e.currentTarget.style.background = '#e5e7eb')}
            onMouseLeave={e => (e.currentTarget.style.background = '#f3f4f6')}
          >
            <X style={{ width: 16, height: 16 }} />
          </button>
        </div>

        {/* ── Scrollable body ── */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '22px 24px 8px' }}>

          {/* Title */}
          <div style={{ marginBottom: 18, position: 'relative' }}>
            <input
              placeholder="Give your story a catchy title…"
              value={title}
              maxLength={200}
              onChange={e => setTitle(e.target.value)}
              style={{ width: '100%', border: 'none', borderBottom: '2px solid #f0f0f0', outline: 'none', fontSize: 22, fontWeight: 700, color: '#111827', background: 'transparent', fontFamily: 'inherit', paddingBottom: 8, boxSizing: 'border-box', lineHeight: 1.3, transition: 'border-color 0.2s' }}
              onFocus={e => (e.currentTarget.style.borderBottomColor = '#10b981')}
              onBlur={e => (e.currentTarget.style.borderBottomColor = '#f0f0f0')}
            />
            <span style={{ position: 'absolute', bottom: 10, right: 4, fontSize: 11, color: '#d1d5db' }}>{title.length}/200</span>
          </div>

          {/* Category pills */}
          <div style={{ marginBottom: 20 }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>Category</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
              {CATEGORIES.map(c => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  style={{
                    padding: '6px 15px', borderRadius: 20, fontSize: 13, fontWeight: 500, border: '1.5px solid', cursor: 'pointer', transition: 'all 0.15s',
                    borderColor: category === c ? '#10b981' : '#e5e7eb',
                    background: category === c ? '#ecfdf5' : 'transparent',
                    color: category === c ? '#059669' : '#6b7280',
                    transform: category === c ? 'scale(1.04)' : 'scale(1)',
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* ── Rich text editor ── */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0 }}>Your Story</p>
              {/* Format toolbar */}
              <div style={{ display: 'flex', gap: 4, background: '#f9fafb', borderRadius: 10, padding: '3px 4px', border: '1px solid #e5e7eb' }}>
                <button
                  onMouseDown={e => { e.preventDefault(); execFormat('bold'); }}
                  title="Bold"
                  style={{ width: 30, height: 28, borderRadius: 7, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.12s', background: boldActive ? '#10b981' : 'transparent', color: boldActive ? '#fff' : '#374151', fontWeight: 800 }}
                >
                  <Bold style={{ width: 13, height: 13 }} />
                </button>
                <button
                  onMouseDown={e => { e.preventDefault(); execFormat('italic'); }}
                  title="Italic"
                  style={{ width: 30, height: 28, borderRadius: 7, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.12s', background: italicActive ? '#10b981' : 'transparent', color: italicActive ? '#fff' : '#374151', fontStyle: 'italic' }}
                >
                  <Italic style={{ width: 13, height: 13 }} />
                </button>
                <div style={{ width: 1, background: '#e5e7eb', margin: '4px 2px' }} />
                <span style={{ fontSize: 10, color: '#d1d5db', alignSelf: 'center', paddingRight: 4, whiteSpace: 'nowrap' }}>Ctrl+B / Ctrl+I</span>
              </div>
            </div>

            {/* ContentEditable editor */}
            <div style={{ position: 'relative' }} onClick={() => editorRef.current?.focus()}>
              {editorEmpty && (
                <p style={{ position: 'absolute', top: 14, left: 16, right: 16, color: '#9ca3af', fontSize: 15, lineHeight: 1.7, pointerEvents: 'none', margin: 0, userSelect: 'none' }}>
                  Share your experience, tips, or story with the SLbooking community…
                </p>
              )}
              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                spellCheck
                onInput={checkEmpty}
                onKeyUp={checkEmpty}
                onBlur={checkEmpty}
                onPaste={handlePaste}
                style={{
                  minHeight: 160, padding: '14px 16px',
                  border: '1.5px solid #e5e7eb', borderRadius: 14,
                  outline: 'none', fontSize: 15, color: '#111827', lineHeight: 1.75,
                  background: '#fafafa', fontFamily: 'inherit', wordBreak: 'break-word',
                  transition: 'border-color 0.2s',
                }}
                onFocus={e => (e.currentTarget.style.borderColor = '#10b981')}
                onBlurCapture={e => (e.currentTarget.style.borderColor = '#e5e7eb')}
              />
            </div>
          </div>

          {/* ── Media zone ── */}
          <div style={{ marginBottom: 8 }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
              Photos & Videos
              <span style={{ fontSize: 11, color: '#d1d5db', fontWeight: 400, textTransform: 'none', letterSpacing: 0, marginLeft: 6 }}>up to {MAX_MEDIA} files · 5 MB each</span>
            </p>

            {/* Preview grid */}
            {media.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', gap: 8, marginBottom: 10 }}>
                {media.map(item => (
                  <div key={item.id} style={{ position: 'relative', aspectRatio: '1', borderRadius: 12, overflow: 'hidden', background: '#f3f4f6', boxShadow: '0 1px 4px rgba(0,0,0,0.1)' }}>
                    {item.type === 'image' ? (
                      <img src={item.previewUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1f2937', position: 'relative' }}>
                        <video src={item.previewUrl} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.7 }} muted playsInline />
                        <Film style={{ position: 'absolute', width: 20, height: 20, color: '#fff' }} />
                      </div>
                    )}

                    {/* Upload overlay */}
                    {item.uploading && (
                      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                        <Loader2 style={{ width: 18, height: 18, color: '#fff', animation: 'spin 0.8s linear infinite' }} />
                        <div style={{ width: 54, height: 3, background: 'rgba(255,255,255,0.25)', borderRadius: 2, overflow: 'hidden' }}>
                          <div style={{ height: '100%', background: '#10b981', borderRadius: 2, width: `${item.progress}%`, transition: 'width 0.15s' }} />
                        </div>
                        <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.8)' }}>{Math.round(item.progress)}%</span>
                      </div>
                    )}

                    {/* Remove button */}
                    {!item.uploading && (
                      <button
                        onClick={() => removeMedia(item.id)}
                        style={{ position: 'absolute', top: 4, right: 4, width: 22, height: 22, borderRadius: '50%', background: 'rgba(0,0,0,0.65)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', transition: 'background 0.15s' }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(239,68,68,0.9)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'rgba(0,0,0,0.65)')}
                      >
                        <Trash2 style={{ width: 11, height: 11 }} />
                      </button>
                    )}

                    {/* Done checkmark */}
                    {!item.uploading && item.url && (
                      <div style={{ position: 'absolute', bottom: 4, left: 4, width: 18, height: 18, background: '#10b981', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <CheckCircle2 style={{ width: 12, height: 12, color: '#fff' }} />
                      </div>
                    )}
                  </div>
                ))}

                {/* Add more slot */}
                {media.length < MAX_MEDIA && (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    style={{ aspectRatio: '1', borderRadius: 12, border: '2px dashed #d1d5db', background: 'transparent', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, color: '#9ca3af', transition: 'border-color 0.2s, background 0.2s', minHeight: 90 }}
                    onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = '#10b981'; (e.currentTarget as HTMLButtonElement).style.background = '#f0fdf4'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = '#d1d5db'; (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
                  >
                    <span style={{ fontSize: 22, lineHeight: 1 }}>+</span>
                    <span style={{ fontSize: 10 }}>Add more</span>
                  </button>
                )}
              </div>
            )}

            {/* Drop zone — shown when no media yet */}
            {media.length === 0 && (
              <div
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={e => { e.preventDefault(); setDragOver(false); }}
                onDrop={onDrop}
                onClick={() => fileInputRef.current?.click()}
                style={{
                  border: `2px dashed ${dragOver ? '#10b981' : '#e5e7eb'}`,
                  borderRadius: 16, padding: '32px 24px', textAlign: 'center', cursor: 'pointer',
                  background: dragOver ? '#f0fdf4' : '#fafafa',
                  transition: 'border-color 0.2s, background 0.2s',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginBottom: 12 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ImageIcon style={{ width: 20, height: 20, color: '#10b981' }} />
                  </div>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Film style={{ width: 20, height: 20, color: '#3b82f6' }} />
                  </div>
                </div>
                <p style={{ fontSize: 14, fontWeight: 600, color: '#374151', margin: '0 0 4px' }}>
                  {dragOver ? 'Drop to upload' : 'Drag photos & videos here'}
                </p>
                <p style={{ fontSize: 12, color: '#9ca3af', margin: 0 }}>
                  or click to browse — JPG, PNG, WebP, MP4, MOV · max 5 MB · up to {MAX_MEDIA} files
                </p>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm"
              multiple
              className="sr-only"
              onChange={e => { if (e.target.files) { handleFiles(e.target.files); e.target.value = ''; } }}
            />
          </div>
        </div>

        {/* ── Footer ── */}
        <div style={{ padding: '14px 24px 18px', borderTop: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0, background: '#fff' }}>
          <p style={{ fontSize: 12, color: '#9ca3af', margin: 0 }}>
            {uploading
              ? `Uploading ${media.filter(m => m.uploading).length} file${media.filter(m => m.uploading).length !== 1 ? 's' : ''}…`
              : `${media.filter(m => !m.uploading && m.url).length} / ${MAX_MEDIA} media attached`}
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={handleClose}
              disabled={submitting}
              style={{ padding: '10px 20px', borderRadius: 12, border: '1.5px solid #e5e7eb', background: 'transparent', cursor: 'pointer', fontSize: 14, color: '#374151', fontWeight: 500, transition: 'background 0.15s' }}
              onMouseEnter={e => (e.currentTarget.style.background = '#f9fafb')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!canSubmit}
              style={{
                padding: '10px 28px', borderRadius: 12, border: 'none', cursor: canSubmit ? 'pointer' : 'default',
                background: submitted ? '#10b981' : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                fontSize: 14, color: '#fff', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8,
                opacity: !canSubmit && !submitted ? 0.6 : 1, transition: 'opacity 0.2s, transform 0.15s',
                minWidth: 148, justifyContent: 'center',
                boxShadow: canSubmit ? '0 4px 14px rgba(16,185,129,0.35)' : 'none',
              }}
              onMouseEnter={e => { if (canSubmit) (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'; }}
            >
              {submitted ? (
                <><CheckCircle2 style={{ width: 16, height: 16 }} /> Published!</>
              ) : submitting ? (
                <><Loader2 style={{ width: 16, height: 16, animation: 'spin 0.8s linear infinite' }} /> Publishing…</>
              ) : (
                <><PenLine style={{ width: 16, height: 16 }} /> Publish Story</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
