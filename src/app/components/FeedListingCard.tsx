'use client'

import { Heart, Star, MapPin, ChevronRight } from 'lucide-react';
import { useLikedPosts } from '../contexts/LikedPostsContext';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ProfileGateDialog } from './ProfileGateDialog';
import { useProfileGate } from '../hooks/useProfileGate';

export type FeedTheme = 'emerald' | 'purple' | 'indigo' | 'amber' | 'teal' | 'blue' | 'green';

const themes: Record<FeedTheme, {
  badge: string;
  dot: string;
  price: string;
  btn: string;
  btnShadow: string;
  tag: string;
  accent: string;
}> = {
  green: {
    badge: 'bg-green-50 text-green-700 border border-green-200',
    dot: 'bg-green-500',
    price: 'text-green-600',
    btn: 'from-green-500 to-emerald-600',
    btnShadow: 'shadow-green-500/30',
    tag: 'bg-green-50 text-green-700',
    accent: 'from-green-400 to-emerald-500',
  },
  emerald: {
    badge: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    dot: 'bg-emerald-500',
    price: 'text-emerald-600',
    btn: 'from-emerald-500 to-green-600',
    btnShadow: 'shadow-emerald-500/30',
    tag: 'bg-emerald-50 text-emerald-700',
    accent: 'from-emerald-400 to-green-500',
  },
  purple: {
    badge: 'bg-purple-50 text-purple-700 border border-purple-200',
    dot: 'bg-purple-500',
    price: 'text-purple-600',
    btn: 'from-purple-500 to-violet-600',
    btnShadow: 'shadow-purple-500/30',
    tag: 'bg-purple-50 text-purple-700',
    accent: 'from-purple-400 to-violet-500',
  },
  indigo: {
    badge: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
    dot: 'bg-indigo-500',
    price: 'text-indigo-600',
    btn: 'from-indigo-500 to-blue-600',
    btnShadow: 'shadow-indigo-500/30',
    tag: 'bg-indigo-50 text-indigo-700',
    accent: 'from-indigo-400 to-blue-500',
  },
  amber: {
    badge: 'bg-amber-50 text-amber-700 border border-amber-200',
    dot: 'bg-amber-500',
    price: 'text-amber-700',
    btn: 'from-amber-500 to-orange-600',
    btnShadow: 'shadow-amber-500/30',
    tag: 'bg-amber-50 text-amber-700',
    accent: 'from-amber-400 to-orange-500',
  },
  teal: {
    badge: 'bg-teal-50 text-teal-700 border border-teal-200',
    dot: 'bg-teal-500',
    price: 'text-teal-600',
    btn: 'from-teal-500 to-cyan-600',
    btnShadow: 'shadow-teal-500/30',
    tag: 'bg-teal-50 text-teal-700',
    accent: 'from-teal-400 to-cyan-500',
  },
  blue: {
    badge: 'bg-blue-50 text-blue-700 border border-blue-200',
    dot: 'bg-blue-500',
    price: 'text-blue-600',
    btn: 'from-blue-500 to-indigo-600',
    btnShadow: 'shadow-blue-500/30',
    tag: 'bg-blue-50 text-blue-700',
    accent: 'from-blue-400 to-indigo-500',
  },
};

export interface FeedListingCardProps {
  id: string;
  image: string;
  title: string;
  location: string;
  price: string;
  pricePerNight?: number;
  checkInDate?: string;
  checkOutDate?: string;
  rating?: number;
  reviews?: number;
  category?: string;
  type?: string;
  description?: string;
  amenities?: string[];
  theme?: FeedTheme;
  onViewDetails?: () => void;
  onBook?: () => void;
  style?: React.CSSProperties;
}

export function FeedListingCard({
  id,
  image,
  title,
  location,
  price,
  pricePerNight,
  checkInDate,
  checkOutDate,
  rating = 0,
  reviews = 0,
  category,
  type = 'listing',
  description,
  amenities = [],
  theme = 'emerald',
  onViewDetails,
  onBook,
  style,
}: FeedListingCardProps) {
  const t = themes[theme];

  const stayNights =
    checkInDate && checkOutDate
      ? Math.ceil(
          (new Date(checkOutDate).getTime() - new Date(checkInDate).getTime()) /
            (1000 * 60 * 60 * 24),
        )
      : 0;
  const totalPrice =
    stayNights > 0 && pricePerNight
      ? `LKR ${(stayNights * pricePerNight).toLocaleString()} total`
      : null;

  const { toggleLike, isLiked } = useLikedPosts();
  const { isLoggedIn } = useAuth();
  const router = useRouter();
  const { canMakeTransaction, missingFields } = useProfileGate();
  const [showProfileGate, setShowProfileGate] = useState(false);

  const liked = isLiked(id);

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!isLoggedIn) {
      router.push('/login');
      return;
    }
    toggleLike({ id, image, title, location, price, rating, reviews, type, likedAt: Date.now() });
  };

  const handleCardClick = () => {
    if (onViewDetails) {
      onViewDetails();
    } else if (onBook) {
      if (!canMakeTransaction) {
        setShowProfileGate(true);
        return;
      }
      onBook();
    }
  };

  return (
    <>
      <article
        className="group cursor-pointer listing-card-enter"
        style={style}
        onClick={handleCardClick}
      >
        <div className="flex flex-col sm:flex-row rounded-2xl bg-white overflow-hidden border border-gray-100 shadow-sm transition-all duration-300 group-hover:shadow-2xl group-hover:-translate-y-0.5 active:scale-[0.99]">

          {/* Accent stripe */}
          <div className={`hidden sm:block w-1 flex-shrink-0 bg-gradient-to-b ${t.accent}`} />

          {/* LEFT: Image */}
          <div className="relative flex-shrink-0 w-full sm:w-52 md:w-64 lg:w-72 h-52 sm:h-auto overflow-hidden">
            <img
              src={image || undefined}
              alt={title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />

            {/* Bottom vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/5 to-transparent" />
            {/* Right fade into content on desktop */}
            <div className="absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white to-transparent hidden sm:block" />

            {/* Like button */}
            <button
              onClick={handleLike}
              className={`absolute top-3 right-3 z-10 w-9 h-9 flex items-center justify-center rounded-full backdrop-blur-md transition-all duration-200 active:scale-90 ${
                liked
                  ? 'bg-red-100/80 border border-red-300/60 shadow-md'
                  : 'bg-white/25 border border-white/50 shadow-md hover:bg-white/40'
              }`}
            >
              <Heart
                className={`h-4 w-4 transition-all duration-200 ${
                  liked ? 'fill-red-500 text-red-500 scale-110' : 'fill-white/80 text-white'
                }`}
              />
            </button>

            {/* Category pill — mobile only (overlaid on image bottom) */}
            {category && (
              <div className="absolute bottom-3 left-3 sm:hidden">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-md bg-white/90 text-gray-800 shadow">
                  <span className={`w-1.5 h-1.5 rounded-full ${t.dot}`} />
                  {category}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Content */}
          <div className="flex-1 flex flex-col p-5 min-w-0 gap-0">

            {/* Category + Rating */}
            <div className="flex items-center justify-between gap-2 mb-3">
              {category ? (
                <div className={`hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${t.badge}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${t.dot}`} />
                  {category}
                </div>
              ) : <div />}
              {rating > 0 && (
                <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-100 ml-auto">
                  <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                  <span className="text-xs font-bold text-amber-700">
                    {rating.toFixed(1)}
                    {reviews > 0 && (
                      <span className="font-normal text-amber-500/70 ml-0.5">({reviews})</span>
                    )}
                  </span>
                </div>
              )}
            </div>

            {/* Title */}
            <h3 className="font-bold text-gray-900 text-[1.05rem] leading-snug line-clamp-2 mb-2">
              {title}
            </h3>

            {/* Location */}
            <div className="flex items-center gap-1.5 mb-3">
              <MapPin className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
              <p className="text-gray-500 text-sm line-clamp-1">{location}</p>
            </div>

            {/* Description */}
            {description && (
              <p className="text-gray-400 text-sm line-clamp-2 leading-relaxed mb-3">
                {description}
              </p>
            )}

            {/* Amenity / tag pills */}
            {amenities.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {amenities.slice(0, 5).map((tag) => (
                  <span key={tag} className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${t.tag}`}>
                    {tag}
                  </span>
                ))}
                {amenities.length > 5 && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-500">
                    +{amenities.length - 5} more
                  </span>
                )}
              </div>
            )}

            <div className="flex-1" />

            {/* Price + CTA */}
            <div className="flex items-end justify-between gap-3 pt-3 border-t border-gray-100 mt-3">
              <div>
                <p className={`font-extrabold text-xl ${t.price}`}>{price}</p>
                {totalPrice && (
                  <p className="text-xs text-gray-400 mt-0.5">
                    {totalPrice} · {stayNights} night{stayNights !== 1 ? 's' : ''}
                  </p>
                )}
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); handleCardClick(); }}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r ${t.btn} text-white font-bold text-sm shadow-lg ${t.btnShadow} transition-all duration-200 hover:scale-105 hover:shadow-xl`}
              >
                <span>View Details</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </article>

      <ProfileGateDialog
        open={showProfileGate}
        onOpenChange={setShowProfileGate}
        missingFields={missingFields}
      />
    </>
  );
}
