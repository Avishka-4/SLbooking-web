'use client'

import { useState } from 'react';
import { Sparkles, ExternalLink, Zap, TrendingUp } from 'lucide-react';

export interface Ad {
  id: string;
  isAd: true;
  headline: string;
  description: string;
  imageUrl: string;
  ctaText: string;
  advertiserName: string;
  category?: string;
  link?: string;
}

interface AdCardProps {
  ad: Ad;
  style?: React.CSSProperties;
}

export function AdCard({ ad, style }: AdCardProps) {
  const [hovered, setHovered] = useState(false);

  const handleClick = () => {
    if (ad.link) window.open(ad.link, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      onClick={handleClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...style,
        cursor: ad.link ? 'pointer' : 'default',
        position: 'relative',
        borderRadius: 20,
        /* Glowing animated border via box-shadow */
        boxShadow: hovered
          ? '0 0 0 3px #f59e0b, 0 24px 56px rgba(245,158,11,0.45), 0 8px 20px rgba(0,0,0,0.18)'
          : '0 0 0 2.5px #fbbf24, 0 8px 24px rgba(245,158,11,0.2)',
        transform: hovered ? 'translateY(-8px) scale(1.03)' : 'translateY(0) scale(1)',
        transition: 'all 0.35s cubic-bezier(0.34,1.56,0.64,1)',
        overflow: 'hidden',
        background: '#fff',
      }}
    >
      {/* Top ribbon — full-width "SPONSORED AD" bar */}
      <div style={{
        background: 'linear-gradient(90deg, #f59e0b 0%, #ef4444 50%, #f59e0b 100%)',
        backgroundSize: '200% 100%',
        animation: 'shimmer-ribbon 3s linear infinite',
        padding: '5px 0',
        textAlign: 'center',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
      }}>
        <Sparkles style={{ width: 11, height: 11, color: '#fff' }} />
        <span style={{ fontSize: 9, fontWeight: 900, color: '#fff', letterSpacing: '0.18em', textTransform: 'uppercase' }}>
          Sponsored Advertisement
        </span>
        <Sparkles style={{ width: 11, height: 11, color: '#fff' }} />
      </div>

      {/* Keep sponsored media aligned with the regular listing thumbnails. */}
      <div className="flex flex-col sm:flex-row">
        <div className="relative h-52 w-full flex-shrink-0 overflow-hidden bg-[#1a1a2e] sm:h-60 sm:w-52 md:w-64 lg:w-72">
          <img
            src={ad.imageUrl}
            alt={ad.headline}
            style={{
              width: '100%', height: '100%', objectFit: 'cover',
              transform: hovered ? 'scale(1.18)' : 'scale(1)',
              transition: 'transform 0.5s cubic-bezier(0.25,0.46,0.45,0.94)',
            }}
          />

        {/* Dark gradient overlay always visible */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(0deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.1) 50%, transparent 100%)',
        }} />

        {/* Category pill top-right */}
        {ad.category && (
          <div style={{
            position: 'absolute', top: 10, right: 10,
            background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(6px)',
            borderRadius: 20, padding: '3px 10px',
            fontSize: 10, fontWeight: 700, color: '#374151',
          }}>
            {ad.category}
          </div>
        )}

        {/* CTA button overlaid at bottom of image */}
        <div style={{
          position: 'absolute', bottom: 12, left: 0, right: 0,
          display: 'flex', justifyContent: 'center',
          opacity: hovered ? 1 : 0,
          transform: hovered ? 'translateY(0)' : 'translateY(8px)',
          transition: 'all 0.25s ease',
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '9px 20px', borderRadius: 30,
            background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
            color: '#fff', fontWeight: 800, fontSize: 12,
            boxShadow: '0 4px 20px rgba(239,68,68,0.5)',
          }}>
            <Zap style={{ width: 13, height: 13, fill: '#fff' }} />
            {ad.ctaText}
            <ExternalLink style={{ width: 11, height: 11, opacity: 0.8 }} />
          </div>
        </div>
      </div>

        {/* Text content — amber-tinted background to stand out from listings */}
        <div
          className="min-w-0 flex-1 border-t border-amber-200 sm:flex sm:flex-col sm:justify-center sm:border-l sm:border-t-0"
          style={{
            padding: '12px 14px 14px',
            background: hovered
              ? 'linear-gradient(180deg, #fffbeb 0%, #fef3c7 100%)'
              : 'linear-gradient(180deg, #fffdf7 0%, #fffbeb 100%)',
            transition: 'background 0.25s',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 5 }}>
          <h3 style={{
            fontWeight: 800, fontSize: 14, color: '#0f172a',
            lineHeight: 1.3, flex: 1,
            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
          }}>
            {ad.headline}
          </h3>
          {/* AD badge */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 3, flexShrink: 0,
            padding: '2px 7px', borderRadius: 8,
            background: 'linear-gradient(135deg, #fef3c7, #fde68a)',
            border: '1.5px solid #f59e0b',
          }}>
            <TrendingUp style={{ width: 9, height: 9, color: '#b45309' }} />
            <span style={{ fontSize: 9, fontWeight: 900, color: '#b45309', letterSpacing: '0.07em' }}>AD</span>
          </div>
          </div>

          <p style={{
            fontSize: 11, color: '#78716c', lineHeight: 1.5, marginBottom: 8,
            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
          }}>
            {ad.description}
          </p>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 10, color: '#92400e', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
              <Sparkles style={{ width: 9, height: 9, color: '#f59e0b' }} />
              {ad.advertiserName}
            </span>
            {ad.link && (
              <span style={{ fontSize: 10, color: '#f59e0b', fontWeight: 700 }}>View offer →</span>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes shimmer-ribbon {
          0%   { background-position: 200% center; }
          100% { background-position: -200% center; }
        }
      `}</style>
    </div>
  );
}
