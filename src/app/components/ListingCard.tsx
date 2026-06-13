'use client'

import { Heart, Star, ChevronRight, MapPin } from 'lucide-react';
import { useLikedPosts } from '../contexts/LikedPostsContext';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ProfileGateDialog } from './ProfileGateDialog';
import { useProfileGate } from '../hooks/useProfileGate';

interface ListingCardProps {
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
  district?: string;
  town?: string;
  onBook?: () => void;
  onViewDetails?: () => void;
  style?: React.CSSProperties;
}

export function ListingCard({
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
  onBook,
  onViewDetails,
  style,
}: ListingCardProps) {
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
  const [rippleKey, setRippleKey] = useState(0);
  const [ripplePos, setRipplePos] = useState({ x: 0, y: 0 });
  const [showRipple, setShowRipple] = useState(false);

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

  const handleCardClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.preventDefault();

    const rect = e.currentTarget.getBoundingClientRect();
    setRipplePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    setRippleKey((k) => k + 1);
    setShowRipple(true);
    setTimeout(() => setShowRipple(false), 600);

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
      <div
        className="group cursor-pointer listing-card-enter"
        style={style}
        onClick={handleCardClick}
      >
        <div className="rounded-2xl bg-white overflow-hidden border border-green-100 shadow-sm transition-all duration-300 group-hover:-translate-y-1.5 group-hover:shadow-xl active:scale-[0.98]">

          {/* Image area */}
          <div className="relative overflow-hidden bg-muted" style={{ aspectRatio: '1/1' }}>
            {/* Click ripple */}
            {showRipple && (
              <span
                key={rippleKey}
                className="ripple-card"
                style={{ left: ripplePos.x, top: ripplePos.y }}
              />
            )}

            <img
              src={image}
              alt={title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />

            {/* Bottom gradient for CTA visibility */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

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

            {/* Category badge */}
            {category && (
              <div className="absolute top-3 left-3 px-2.5 py-1 bg-white/90 backdrop-blur-md rounded-full text-xs font-semibold text-emerald-700 border border-emerald-100 shadow-sm">
                {category}
              </div>
            )}

            {/* CTA button — slides up on hover */}
            <div className="absolute inset-0 flex items-end justify-center pb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <div className="translate-y-4 group-hover:translate-y-0 transition-transform duration-300 ease-out">
                <div className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-green-600 text-white font-bold text-sm shadow-lg shadow-emerald-500/50">
                  <span>View Details</span>
                  <ChevronRight className="h-4 w-4" />
                </div>
              </div>
            </div>
          </div>

          {/* Text content */}
          <div className="p-3 space-y-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-bold text-gray-900 line-clamp-1 flex-1 text-[0.9rem] leading-snug">
                {title}
              </h3>
              {rating > 0 && (
                <div className="flex items-center gap-1 flex-shrink-0 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-100">
                  <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                  <span className="text-xs font-bold text-amber-700">
                    {rating.toFixed(1)}
                    {reviews > 0 && (
                      <span className="font-normal text-amber-500/80 ml-0.5">({reviews})</span>
                    )}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1">
              <MapPin className="h-3 w-3 text-gray-400 flex-shrink-0" />
              <p className="text-gray-500 text-xs line-clamp-1">{location}</p>
            </div>

            <p className="font-extrabold text-emerald-600 text-[0.95rem]">{price}</p>
            {totalPrice && (
              <p className="text-xs font-bold text-primary mt-0.5">
                {totalPrice} &middot; {stayNights} night{stayNights !== 1 ? 's' : ''}
              </p>
            )}
          </div>
        </div>
      </div>

      <ProfileGateDialog
        open={showProfileGate}
        onOpenChange={setShowProfileGate}
        missingFields={missingFields}
      />
    </>
  );
}
