'use client'

import { useState } from 'react';
import { Sparkles, ExternalLink, TrendingUp, Zap } from 'lucide-react';
import { useRouter } from 'next/navigation';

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
  const [rippleKey, setRippleKey] = useState(0);
  const [ripplePos, setRipplePos] = useState({ x: 0, y: 0 });
  const [showRipple, setShowRipple] = useState(false);
  const router = useRouter();

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setRipplePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    setRippleKey((k) => k + 1);
    setShowRipple(true);
    setTimeout(() => setShowRipple(false), 600);

    if (ad.link) {
      setTimeout(() => router.push(ad.link!), 120);
    }
  };

  return (
    <div
      className="group cursor-pointer listing-card-enter"
      style={style}
      onClick={handleClick}
    >
      {/* Animated gradient border */}
      <div className="ad-border-glow rounded-2xl transition-all duration-300" style={{ padding: '2px' }}>
        <div className="bg-white rounded-[14px] overflow-hidden transition-all duration-300 group-hover:-translate-y-1 active:scale-[0.98]">

          {/* Image area */}
          <div className="relative overflow-hidden bg-muted" style={{ aspectRatio: '1/1' }}>
            {/* Shimmer on hover */}
            <div className="ad-shimmer-overlay" />

            {/* Click ripple */}
            {showRipple && (
              <span
                key={rippleKey}
                className="ripple-ad"
                style={{ left: ripplePos.x, top: ripplePos.y }}
              />
            )}

            <img
              src={ad.imageUrl}
              alt={ad.headline}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />

            {/* Bottom gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            {/* Sponsored badge */}
            <div
              className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full shadow-lg shadow-amber-500/30"
              style={{
                padding: '5px 11px',
                background: 'linear-gradient(135deg, #f59e0b 0%, #f97316 100%)',
              }}
            >
              <Sparkles className="h-3 w-3 text-white flex-shrink-0" />
              <span className="text-white text-[10px] font-bold tracking-widest uppercase">Sponsored</span>
            </div>

            {/* Category badge */}
            {ad.category && (
              <div className="absolute top-3 right-3 px-2.5 py-1 bg-white/90 backdrop-blur-md rounded-full text-xs font-semibold text-gray-700 border border-white/50 shadow-sm">
                {ad.category}
              </div>
            )}

            {/* CTA overlay — slides up on hover */}
            <div className="absolute inset-0 flex items-end justify-center pb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <div className="translate-y-4 group-hover:translate-y-0 transition-transform duration-300 ease-out">
                <div
                  className="flex items-center gap-2 rounded-full text-white font-bold text-sm"
                  style={{
                    padding: '10px 22px',
                    background: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
                    boxShadow: '0 6px 24px rgba(245,158,11,0.6)',
                  }}
                >
                  <Zap className="h-4 w-4 fill-white text-white" />
                  <span>{ad.ctaText}</span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-80" />
                </div>
              </div>
            </div>
          </div>

          {/* Text content */}
          <div
            className="p-3 space-y-1"
            style={{ background: 'linear-gradient(180deg, #fffbeb 0%, #ffffff 70%)' }}
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-bold text-gray-900 line-clamp-1 flex-1 text-[0.9rem] leading-snug">
                {ad.headline}
              </h3>
              {/* AD pill */}
              <div
                className="flex items-center gap-0.5 flex-shrink-0 rounded-full px-2 py-0.5"
                style={{
                  background: 'linear-gradient(135deg, #fef3c7, #fde68a)',
                  border: '1px solid #f59e0b',
                }}
              >
                <TrendingUp className="h-2.5 w-2.5 text-amber-600" />
                <span className="text-amber-700 text-[9px] font-extrabold tracking-wider">AD</span>
              </div>
            </div>

            <p className="text-gray-500 text-xs line-clamp-2 leading-relaxed">{ad.description}</p>

            <p className="text-[10px] text-gray-400 font-medium truncate">{ad.advertiserName}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
