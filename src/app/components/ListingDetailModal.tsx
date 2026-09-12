'use client';

import {
  X, MapPin, DollarSign, Star, Users, Home, Calendar, Wifi, Car,
  Building2, GraduationCap, Briefcase, LandPlot, Heart, Share2,
  MessageCircle, CheckCircle, Clock, Award, Phone, Mail, User,
  Navigation, ChevronLeft, ChevronRight, Play, Image as ImageIcon,
  AlertCircle, ChevronDown, ChevronUp, Wrench,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLikedPosts } from '../contexts/LikedPostsContext';
import { useRouter } from 'next/navigation';
import { MapEmbed } from './MapEmbed';
import { getListingMapUrl } from '../lib/googleMaps';
import { AddReviewDialog } from './AddReviewDialog';
import { isListingVideo } from '../lib/listingMedia';
import { api } from '../lib/apiClient';

interface ListingReview {
  id: string;
  rating: number;
  comment?: string | null;
  reviewer_name?: string | null;
  reviewer_avatar?: string | null;
  created_at: string;
}

interface ListingDetail {
  id?: string | number;
  image: string;
  images?: string[];
  videos?: string[];
  title: string;
  location: string;
  googleMapsUrl?: string | null;
  district?: string;
  price: string;
  rating?: number;
  reviews?: number;
  description?: string;
  type?: string;
  category?: string;

  // Rental specific
  maxGuests?: number;
  bedrooms?: number;
  bathrooms?: number;
  amenities?: string[];
  checkInTime?: string;
  checkOutTime?: string;
  pricePerNight?: number;
  minNights?: number;
  blockedDates?: { from: string; to: string }[];

  // Vehicle specific
  vehicleType?: string;
  year?: string;
  fuelType?: string;
  transmission?: string;
  seatingCapacity?: number;
  features?: string[];

  // Tutoring specific
  subject?: string;
  level?: string;
  experience?: string;
  qualifications?: string[];
  availability?: string[];
  sessionDuration?: string;
  mode?: string;

  // Business specific
  businessType?: string;
  established?: string;
  employees?: string;
  services?: string[];
  openingHours?: string;

  // Land specific
  landSize?: string;
  landType?: string;
  ownership?: string;
  zoning?: string;
  utilities?: string[];
  roadAccess?: string;

  // Lifestyle specific
  serviceType?: string;
  duration?: string;
  includes?: string[];
  requirements?: string[];

  // Host information
  hostName?: string;
  hostPhone?: string;
  hostEmail?: string;
  created_by_admin?: boolean;
  hostRating?: number;
  hostListings?: number;
  hostJoined?: string;
}

interface ListingDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  listing: ListingDetail | null;
  listingType: 'rental' | 'vehicle' | 'tutoring' | 'business' | 'land' | 'lifestyle' | 'repair';
  filterCheckIn?: string;
  filterCheckOut?: string;
  filterGuests?: number;
}

export function ListingDetailModal({
  isOpen,
  onClose,
  listing,
  listingType,
  filterCheckIn = '',
  filterCheckOut = '',
  filterGuests = 0,
}: ListingDetailModalProps) {
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [showContact, setShowContact] = useState(false);
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [calcCheckIn, setCalcCheckIn] = useState(filterCheckIn);
  const [calcCheckOut, setCalcCheckOut] = useState(filterCheckOut);
  const [reviewItems, setReviewItems] = useState<ListingReview[]>([]);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState('');
  const [reviewRefreshKey, setReviewRefreshKey] = useState(0);
  const { isLoggedIn } = useAuth();
  const { toggleLike, isLiked } = useLikedPosts();
  const router = useRouter();

  useEffect(() => {
    if (isOpen) {
      setCalcCheckIn(filterCheckIn);
      setCalcCheckOut(filterCheckOut);
      setCurrentMediaIndex(0);
      setShowContact(false);
      setShowReviewDialog(false);
    }
  }, [isOpen, listing?.id, filterCheckIn, filterCheckOut]);

  useEffect(() => {
    if (!isOpen || !listing?.id) return;

    let cancelled = false;
    setReviewsLoading(true);
    setReviewsError('');
    setReviewItems([]);
    setReviewRating(Number(listing.rating ?? 0));
    setReviewCount(Number(listing.reviews ?? 0));

    api.get<{
      reviews?: ListingReview[];
      avg_rating?: string | number | null;
      review_count?: string | number | null;
    }>(`/api/listings/${listing.id}`)
      .then((details) => {
        if (cancelled) return;
        setReviewItems(Array.isArray(details.reviews) ? details.reviews : []);
        setReviewRating(Number(details.avg_rating ?? 0));
        setReviewCount(Number(details.review_count ?? 0));
      })
      .catch(() => {
        if (!cancelled) setReviewsError('Reviews could not be loaded. Please try again.');
      })
      .finally(() => {
        if (!cancelled) setReviewsLoading(false);
      });

    return () => { cancelled = true; };
  }, [isOpen, listing?.id, reviewRefreshKey]);

  if (!isOpen || !listing) return null;

  const calcNights =
    calcCheckIn && calcCheckOut && calcCheckOut > calcCheckIn
      ? Math.ceil(
          (new Date(calcCheckOut).getTime() - new Date(calcCheckIn).getTime()) /
            (1000 * 60 * 60 * 24),
        )
      : 0;

  const pricePerNight = listing.pricePerNight ?? 0;
  const totalStayPrice = calcNights > 0 && pricePerNight > 0 ? calcNights * pricePerNight : 0;

  const isDatesUnavailable =
    calcNights > 0 &&
    (listing.blockedDates ?? []).some(
      (block) => calcCheckIn <= block.to && calcCheckOut >= block.from,
    );

  const explicitVideos = new Set((listing.videos ?? []).filter(Boolean));
  const mediaUrls = [...new Set([
    listing.image,
    ...(listing.images ?? []),
    ...(listing.videos ?? []),
  ].filter(Boolean))];
  const allMedia: Array<{ type: 'image' | 'video'; url: string }> = mediaUrls.map(url => ({
    type: explicitVideos.has(url) || isListingVideo(url) ? 'video' : 'image',
    url,
  }));

  // Fallback to a placeholder if no valid media
  const safeMedia = allMedia.length > 0 ? allMedia : [{ type: 'image' as const, url: '/placeholder-image.jpg' }];

  const handlePrevMedia = () =>
    setCurrentMediaIndex((prev) => (prev === 0 ? safeMedia.length - 1 : prev - 1));

  const handleNextMedia = () =>
    setCurrentMediaIndex((prev) => (prev === safeMedia.length - 1 ? 0 : prev + 1));

  const currentMedia = safeMedia[currentMediaIndex] ?? safeMedia[0];
  const listingId = listing?.id ? String(listing.id) : '';
  const liked = listingId ? isLiked(listingId) : false;

  const handleLike = () => {
    if (!isLoggedIn) { router.push('/login'); return; }
    if (!listingId) return;
    toggleLike({
      id: listingId,
      image: listing.image,
      title: listing.title,
      location: listing.location,
      price: listing.price,
      rating: listing.rating ?? 0,
      reviews: listing.reviews ?? 0,
      type: listing.type,
      likedAt: Date.now(),
    });
  };

  const getCategoryIcon = () => {
    switch (listingType) {
      case 'rental':    return <Home className="h-3.5 w-3.5" />;
      case 'repair':    return <Wrench className="h-3.5 w-3.5" />;
      case 'vehicle':   return <Car className="h-3.5 w-3.5" />;
      case 'tutoring':  return <GraduationCap className="h-3.5 w-3.5" />;
      case 'business':  return <Briefcase className="h-3.5 w-3.5" />;
      case 'land':      return <LandPlot className="h-3.5 w-3.5" />;
      case 'lifestyle': return <Building2 className="h-3.5 w-3.5" />;
    }
  };

  const getCategoryColor = () => {
    switch (listingType) {
      case 'rental':    return 'from-blue-500 to-cyan-500';
      case 'repair':    return 'from-amber-500 to-orange-500';
      case 'vehicle':   return 'from-purple-500 to-pink-500';
      case 'tutoring':  return 'from-green-500 to-emerald-500';
      case 'business':  return 'from-orange-500 to-red-500';
      case 'land':      return 'from-amber-600 to-yellow-500';
      case 'lifestyle': return 'from-indigo-500 to-purple-500';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[95vh] flex flex-col sm:flex-row overflow-hidden animate-in zoom-in-95 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ====== LEFT PANEL: Media ====== */}
        <div className="sm:w-[45%] flex-shrink-0 bg-black flex flex-col" style={{ minHeight: 280 }}>
          {/* Main media area */}
          <div className="flex-1 relative overflow-hidden" style={{ minHeight: 220 }}>
            {currentMedia.type === 'image' ? (
              <img
                src={currentMedia.url}
                alt={listing.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <video
                src={currentMedia.url}
                className="w-full h-full object-cover"
                controls
              />
            )}

            {/* Subtle overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/20 pointer-events-none" />

            {/* Close */}
            <button
              onClick={onClose}
              className="absolute top-3 right-3 p-2 bg-white/90 hover:bg-white rounded-full transition-colors shadow-lg z-20"
            >
              <X className="h-4 w-4 text-gray-700" />
            </button>

            {/* Like / Share */}
            <div className="absolute top-3 left-3 flex gap-2 z-20">
              <button
                onClick={handleLike}
                className="p-2 bg-white/90 hover:bg-white rounded-full transition-all hover:scale-110 shadow-lg"
              >
                <Heart className={`h-4 w-4 ${liked ? 'fill-red-500 text-red-500' : 'text-gray-700'}`} />
              </button>
              <button className="p-2 bg-white/90 hover:bg-white rounded-full transition-all hover:scale-110 shadow-lg">
                <Share2 className="h-4 w-4 text-gray-700" />
              </button>
            </div>

            {/* Prev / Next */}
            {allMedia.length > 1 && (
              <>
                <button
                  onClick={handlePrevMedia}
                  className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 bg-white/80 hover:bg-white rounded-full transition-all shadow-md z-20"
                >
                  <ChevronLeft className="h-5 w-5 text-gray-700" />
                </button>
                <button
                  onClick={handleNextMedia}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-white/80 hover:bg-white rounded-full transition-all shadow-md z-20"
                >
                  <ChevronRight className="h-5 w-5 text-gray-700" />
                </button>

                {/* Counter */}
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1 bg-black/60 backdrop-blur-sm rounded-full text-white text-xs font-semibold z-20">
                  {currentMedia.type === 'video'
                    ? <Play className="h-3 w-3" />
                    : <ImageIcon className="h-3 w-3" />}
                  {currentMediaIndex + 1} / {allMedia.length}
                </div>
              </>
            )}
          </div>

          {/* Thumbnail strip */}
          {allMedia.length > 1 && (
            <div className="bg-black/90 p-2 flex gap-1.5 overflow-x-auto scrollbar-hide flex-shrink-0">
              {allMedia.map((media, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentMediaIndex(idx)}
                  className={`flex-shrink-0 w-12 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                    idx === currentMediaIndex
                      ? 'border-white scale-105'
                      : 'border-transparent opacity-50 hover:opacity-90'
                  }`}
                >
                  {media.type === 'image' ? (
                    <img src={media.url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                      <Play className="h-4 w-4 text-white" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ====== RIGHT PANEL: Content ====== */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          {/* Scrollable content */}
          <div className="flex-1 overflow-y-auto">
            <div className="p-5 space-y-5">
              {/* Category + Title + Rating + Location */}
              <div>
                <div className={`inline-flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r ${getCategoryColor()} rounded-full text-white text-xs font-semibold mb-2`}>
                  {getCategoryIcon()}
                  {listingType.charAt(0).toUpperCase() + listingType.slice(1)}
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">{listing.title}</h2>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => window.open(getListingMapUrl(listing.googleMapsUrl, listing.location, listing.district), '_blank', 'noopener,noreferrer')}
                    className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-primary transition-colors group"
                  >
                    <MapPin className="h-4 w-4 flex-shrink-0" />
                    <span>{listing.location}</span>
                    <Navigation className="h-3 w-3 opacity-0 group-hover:opacity-70 transition-opacity" />
                  </button>
                  {reviewRating > 0 && (
                    <span className="flex items-center gap-1 text-sm text-gray-600">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-semibold">{reviewRating.toFixed(1)}</span>
                      <span className="text-gray-400">({reviewCount})</span>
                    </span>
                  )}
                  {listingId && (
                    <span className="flex items-center gap-1 text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full font-mono">
                      ID: {listingId}
                    </span>
                  )}
                </div>
              </div>

              {/* Description */}
              {listing.description && (
                <div>
                  <h3 className="text-sm font-bold text-gray-700 mb-1.5 flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-blue-500" />
                    About
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line break-words">{listing.description}</p>
                </div>
              )}

              {/* ── Rental Details ── */}
              {listingType === 'rental' && (
                <>
                  {pricePerNight > 0 && (
                    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200 rounded-2xl p-4">
                      <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-blue-600" />
                        Price Calculator
                      </h3>
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">Check-in</label>
                          <div className="relative">
                            <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-blue-500 pointer-events-none" />
                            <input
                              type="date"
                              value={calcCheckIn}
                              onChange={(e) => setCalcCheckIn(e.target.value)}
                              className="w-full pl-8 pr-2 py-2 border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 text-xs bg-white"
                              style={{ colorScheme: 'light' }}
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">Check-out</label>
                          <div className="relative">
                            <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-blue-500 pointer-events-none" />
                            <input
                              type="date"
                              value={calcCheckOut}
                              min={calcCheckIn}
                              onChange={(e) => setCalcCheckOut(e.target.value)}
                              className="w-full pl-8 pr-2 py-2 border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 text-xs bg-white"
                              style={{ colorScheme: 'light' }}
                            />
                          </div>
                        </div>
                      </div>
                      {isDatesUnavailable && (
                        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl mb-3">
                          <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0" />
                          <p className="text-xs font-semibold text-red-700">These dates are not available</p>
                        </div>
                      )}
                      {calcNights > 0 && !isDatesUnavailable && totalStayPrice > 0 && (
                        <div className="bg-white rounded-xl p-3 border border-blue-100 space-y-1.5">
                          <div className="flex justify-between text-xs text-gray-700">
                            <span>LKR {pricePerNight.toLocaleString()} × {calcNights} night{calcNights !== 1 ? 's' : ''}</span>
                            <span className="font-semibold">LKR {totalStayPrice.toLocaleString()}</span>
                          </div>
                          <div className="border-t border-gray-100 pt-1.5 flex justify-between font-bold text-gray-900">
                            <span>Total</span>
                            <span className="text-primary">LKR {totalStayPrice.toLocaleString()}</span>
                          </div>
                        </div>
                      )}
                      {listing.minNights && listing.minNights > 1 && (
                        <p className="text-xs text-gray-500 mt-2 text-center">Min stay: {listing.minNights} nights</p>
                      )}
                    </div>
                  )}

                  {(listing.blockedDates ?? []).length > 0 && (
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 mb-2 flex items-center gap-2">
                        <AlertCircle className="h-4 w-4 text-red-500" /> Unavailable Dates
                      </h3>
                      <div className="space-y-1.5">
                        {(listing.blockedDates ?? []).map((period, idx) => (
                          <div key={idx} className="flex items-center gap-3 px-3 py-2 bg-red-50 border border-red-200 rounded-xl text-xs">
                            <Calendar className="h-3.5 w-3.5 text-red-400 flex-shrink-0" />
                            <span className="text-red-700 font-medium">{period.from}</span>
                            <span className="text-red-400">→</span>
                            <span className="text-red-700 font-medium">{period.to}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    {listing.maxGuests && (
                      <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-3 rounded-xl">
                        <Users className="h-4 w-4 text-blue-600 mb-1" />
                        <p className="text-xs text-gray-500">Max Guests</p>
                        <p className="font-bold text-gray-900">{listing.maxGuests}</p>
                      </div>
                    )}
                    {listing.bedrooms && (
                      <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-3 rounded-xl">
                        <Home className="h-4 w-4 text-purple-600 mb-1" />
                        <p className="text-xs text-gray-500">Bedrooms</p>
                        <p className="font-bold text-gray-900">{listing.bedrooms}</p>
                      </div>
                    )}
                    {listing.bathrooms && (
                      <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-3 rounded-xl">
                        <Home className="h-4 w-4 text-green-600 mb-1" />
                        <p className="text-xs text-gray-500">Bathrooms</p>
                        <p className="font-bold text-gray-900">{listing.bathrooms}</p>
                      </div>
                    )}
                    {listing.type && (
                      <div className="bg-gradient-to-br from-orange-50 to-amber-50 p-3 rounded-xl">
                        <Building2 className="h-4 w-4 text-orange-600 mb-1" />
                        <p className="text-xs text-gray-500">Type</p>
                        <p className="font-bold text-gray-900 capitalize">{listing.type}</p>
                      </div>
                    )}
                  </div>

                  {listing.amenities && listing.amenities.length > 0 && (
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 mb-2 flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" /> Amenities
                      </h3>
                      <div className="grid grid-cols-2 gap-2">
                        {listing.amenities.map((amenity, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                            <Wifi className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                            <span>{amenity}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {(listing.checkInTime || listing.checkOutTime) && (
                    <div className="bg-gray-50 rounded-xl p-3">
                      <h3 className="text-sm font-bold text-gray-900 mb-2 flex items-center gap-2">
                        <Clock className="h-4 w-4 text-gray-600" /> Check-in/out
                      </h3>
                      <div className="grid grid-cols-2 gap-3">
                        {listing.checkInTime && (
                          <div>
                            <p className="text-xs text-gray-500">Check-in</p>
                            <p className="font-semibold text-gray-900 text-sm">{listing.checkInTime}</p>
                          </div>
                        )}
                        {listing.checkOutTime && (
                          <div>
                            <p className="text-xs text-gray-500">Check-out</p>
                            <p className="font-semibold text-gray-900 text-sm">{listing.checkOutTime}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* ── Vehicle Details ── */}
              {listingType === 'vehicle' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    {listing.year && (
                      <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-3 rounded-xl">
                        <Calendar className="h-4 w-4 text-purple-600 mb-1" />
                        <p className="text-xs text-gray-500">Year</p>
                        <p className="font-bold text-gray-900">{listing.year}</p>
                      </div>
                    )}
                    {listing.fuelType && (
                      <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-3 rounded-xl">
                        <Car className="h-4 w-4 text-green-600 mb-1" />
                        <p className="text-xs text-gray-500">Fuel</p>
                        <p className="font-bold text-gray-900 capitalize">{listing.fuelType}</p>
                      </div>
                    )}
                    {listing.transmission && (
                      <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-3 rounded-xl">
                        <Car className="h-4 w-4 text-blue-600 mb-1" />
                        <p className="text-xs text-gray-500">Transmission</p>
                        <p className="font-bold text-gray-900 capitalize">{listing.transmission}</p>
                      </div>
                    )}
                    {listing.seatingCapacity && (
                      <div className="bg-gradient-to-br from-orange-50 to-amber-50 p-3 rounded-xl">
                        <Users className="h-4 w-4 text-orange-600 mb-1" />
                        <p className="text-xs text-gray-500">Seating</p>
                        <p className="font-bold text-gray-900">{listing.seatingCapacity} Seats</p>
                      </div>
                    )}
                    {listing.vehicleType && (
                      <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-3 rounded-xl">
                        <Car className="h-4 w-4 text-indigo-600 mb-1" />
                        <p className="text-xs text-gray-500">Type</p>
                        <p className="font-bold text-gray-900 capitalize">{listing.vehicleType}</p>
                      </div>
                    )}
                  </div>
                  {listing.features && listing.features.length > 0 && (
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 mb-2 flex items-center gap-2">
                        <Award className="h-4 w-4 text-purple-600" /> Features
                      </h3>
                      <div className="grid grid-cols-2 gap-2">
                        {listing.features.map((f, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                            <CheckCircle className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                            <span>{f}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* ── Tutoring Details ── */}
              {listingType === 'tutoring' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    {listing.subject && (
                      <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-3 rounded-xl">
                        <GraduationCap className="h-4 w-4 text-green-600 mb-1" />
                        <p className="text-xs text-gray-500">Subject</p>
                        <p className="font-bold text-gray-900">{listing.subject}</p>
                      </div>
                    )}
                    {listing.level && (
                      <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-3 rounded-xl">
                        <Award className="h-4 w-4 text-blue-600 mb-1" />
                        <p className="text-xs text-gray-500">Level</p>
                        <p className="font-bold text-gray-900">{listing.level}</p>
                      </div>
                    )}
                    {listing.experience && (
                      <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-3 rounded-xl">
                        <Clock className="h-4 w-4 text-purple-600 mb-1" />
                        <p className="text-xs text-gray-500">Experience</p>
                        <p className="font-bold text-gray-900">{listing.experience}</p>
                      </div>
                    )}
                    {listing.sessionDuration && (
                      <div className="bg-gradient-to-br from-orange-50 to-amber-50 p-3 rounded-xl">
                        <Clock className="h-4 w-4 text-orange-600 mb-1" />
                        <p className="text-xs text-gray-500">Duration</p>
                        <p className="font-bold text-gray-900">{listing.sessionDuration}</p>
                      </div>
                    )}
                    {listing.mode && (
                      <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-3 rounded-xl">
                        <Building2 className="h-4 w-4 text-indigo-600 mb-1" />
                        <p className="text-xs text-gray-500">Mode</p>
                        <p className="font-bold text-gray-900 capitalize">{listing.mode}</p>
                      </div>
                    )}
                  </div>
                  {listing.qualifications && listing.qualifications.length > 0 && (
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 mb-2 flex items-center gap-2">
                        <Award className="h-4 w-4 text-blue-600" /> Qualifications
                      </h3>
                      <div className="space-y-1.5">
                        {listing.qualifications.map((q, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                            <CheckCircle className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                            <span>{q}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {listing.availability && listing.availability.length > 0 && (
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 mb-2 flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-green-600" /> Availability
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {listing.availability.map((day, idx) => (
                          <span key={idx} className="px-3 py-1 bg-primary/10 text-primary rounded-lg text-xs font-medium">
                            {day}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* ── Business Details ── */}
              {listingType === 'business' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    {listing.businessType && (
                      <div className="bg-gradient-to-br from-orange-50 to-red-50 p-3 rounded-xl">
                        <Briefcase className="h-4 w-4 text-orange-600 mb-1" />
                        <p className="text-xs text-gray-500">Type</p>
                        <p className="font-bold text-gray-900">{listing.businessType}</p>
                      </div>
                    )}
                    {listing.established && (
                      <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-3 rounded-xl">
                        <Calendar className="h-4 w-4 text-blue-600 mb-1" />
                        <p className="text-xs text-gray-500">Established</p>
                        <p className="font-bold text-gray-900">{listing.established}</p>
                      </div>
                    )}
                    {listing.employees && (
                      <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-3 rounded-xl">
                        <Users className="h-4 w-4 text-green-600 mb-1" />
                        <p className="text-xs text-gray-500">Employees</p>
                        <p className="font-bold text-gray-900">{listing.employees}</p>
                      </div>
                    )}
                  </div>
                  {listing.services && listing.services.length > 0 && (
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 mb-2 flex items-center gap-2">
                        <Briefcase className="h-4 w-4 text-orange-600" /> Services Offered
                      </h3>
                      <div className="grid grid-cols-1 gap-2">
                        {listing.services.map((s, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                            <CheckCircle className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                            <span>{s}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {listing.openingHours && (
                    <div className="bg-gray-50 rounded-xl p-3">
                      <h3 className="text-sm font-bold text-gray-900 mb-1 flex items-center gap-2">
                        <Clock className="h-4 w-4 text-gray-600" /> Opening Hours
                      </h3>
                      <p className="text-sm text-gray-700">{listing.openingHours}</p>
                    </div>
                  )}
                </>
              )}

              {/* ── Land Details ── */}
              {listingType === 'land' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    {listing.landSize && (
                      <div className="bg-gradient-to-br from-amber-50 to-yellow-50 p-3 rounded-xl">
                        <LandPlot className="h-4 w-4 text-amber-600 mb-1" />
                        <p className="text-xs text-gray-500">Size</p>
                        <p className="font-bold text-gray-900">{listing.landSize}</p>
                      </div>
                    )}
                    {listing.landType && (
                      <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-3 rounded-xl">
                        <LandPlot className="h-4 w-4 text-green-600 mb-1" />
                        <p className="text-xs text-gray-500">Type</p>
                        <p className="font-bold text-gray-900">{listing.landType}</p>
                      </div>
                    )}
                    {listing.ownership && (
                      <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-3 rounded-xl">
                        <Award className="h-4 w-4 text-blue-600 mb-1" />
                        <p className="text-xs text-gray-500">Ownership</p>
                        <p className="font-bold text-gray-900">{listing.ownership}</p>
                      </div>
                    )}
                    {listing.zoning && (
                      <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-3 rounded-xl">
                        <Building2 className="h-4 w-4 text-purple-600 mb-1" />
                        <p className="text-xs text-gray-500">Zoning</p>
                        <p className="font-bold text-gray-900">{listing.zoning}</p>
                      </div>
                    )}
                    {listing.roadAccess && (
                      <div className="bg-gradient-to-br from-orange-50 to-amber-50 p-3 rounded-xl">
                        <Car className="h-4 w-4 text-orange-600 mb-1" />
                        <p className="text-xs text-gray-500">Road Access</p>
                        <p className="font-bold text-gray-900">{listing.roadAccess}</p>
                      </div>
                    )}
                  </div>
                  {listing.utilities && listing.utilities.length > 0 && (
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 mb-2 flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" /> Utilities Available
                      </h3>
                      <div className="grid grid-cols-2 gap-2">
                        {listing.utilities.map((u, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                            <CheckCircle className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                            <span>{u}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* ── Lifestyle Details ── */}
              {listingType === 'lifestyle' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    {listing.serviceType && (
                      <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-3 rounded-xl">
                        <Building2 className="h-4 w-4 text-indigo-600 mb-1" />
                        <p className="text-xs text-gray-500">Service Type</p>
                        <p className="font-bold text-gray-900">{listing.serviceType}</p>
                      </div>
                    )}
                    {listing.duration && (
                      <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-3 rounded-xl">
                        <Clock className="h-4 w-4 text-green-600 mb-1" />
                        <p className="text-xs text-gray-500">Duration</p>
                        <p className="font-bold text-gray-900">{listing.duration}</p>
                      </div>
                    )}
                  </div>
                  {listing.includes && listing.includes.length > 0 && (
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 mb-2 flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" /> What's Included
                      </h3>
                      <div className="grid grid-cols-1 gap-2">
                        {listing.includes.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                            <CheckCircle className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {listing.requirements && listing.requirements.length > 0 && (
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 mb-2 flex items-center gap-2">
                        <Award className="h-4 w-4 text-orange-600" /> Requirements
                      </h3>
                      <div className="space-y-1.5">
                        {listing.requirements.map((req, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                            <span className="text-primary font-bold flex-shrink-0">•</span>
                            <span>{req}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Host Name & Rating (non-contact info) */}
              {(listing.hostName || listing.hostRating || listing.hostListings) && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <h3 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                    <User className="h-4 w-4 text-primary" /> Host
                  </h3>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      {listing.hostName && <p className="font-semibold text-gray-900 text-sm">{listing.hostName}</p>}
                      <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                        {listing.hostRating && (
                          <span className="flex items-center gap-1">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            {listing.hostRating}/5
                          </span>
                        )}
                        {listing.hostListings && <span>{listing.hostListings} listings</span>}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Map */}
              {(listing.district || listing.location) && (
                <div>
                  <h3 className="text-sm font-bold text-gray-900 mb-2 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-blue-600" /> Location
                  </h3>
                  {listing.district && (
                    <p className="text-xs text-gray-500 mb-2">
                      {listing.location}{listing.district ? ` · ${listing.district} District` : ''}
                    </p>
                  )}
                  <MapEmbed location={listing.location} district={listing.district} googleMapsUrl={listing.googleMapsUrl} height={220} />
                </div>
              )}

              {/* Listing reviews - keep last in the scrollable details */}
              <div>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-gray-900">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    Reviews ({reviewCount})
                  </h3>
                  {reviewRating > 0 && (
                    <span className="rounded-full bg-yellow-50 px-2.5 py-1 text-xs font-bold text-yellow-700">
                      {reviewRating.toFixed(1)} / 5
                    </span>
                  )}
                </div>

                {reviewsLoading ? (
                  <div className="space-y-3" aria-label="Loading reviews">
                    {[0, 1].map((item) => (
                      <div key={item} className="animate-pulse rounded-xl border border-gray-100 p-3">
                        <div className="mb-2 h-3 w-32 rounded bg-gray-200" />
                        <div className="h-3 w-full rounded bg-gray-100" />
                      </div>
                    ))}
                  </div>
                ) : reviewsError ? (
                  <p className="rounded-xl bg-red-50 p-3 text-xs text-red-700">{reviewsError}</p>
                ) : reviewItems.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-gray-200 bg-gray-50 p-4 text-center text-sm text-gray-500">
                    No reviews yet. Be the first to review this listing.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {reviewItems.map((review) => {
                      const reviewerName = review.reviewer_name?.trim() || 'Anonymous user';
                      return (
                        <article key={review.id} className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm">
                          <div className="flex items-start gap-3">
                            {review.reviewer_avatar ? (
                              <img
                                src={review.reviewer_avatar}
                                alt={reviewerName}
                                className="h-9 w-9 flex-shrink-0 rounded-full object-cover"
                              />
                            ) : (
                              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                                {reviewerName.charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="truncate text-sm font-semibold text-gray-900">{reviewerName}</p>
                                <time className="text-xs text-gray-400" dateTime={review.created_at}>
                                  {new Date(review.created_at).toLocaleDateString()}
                                </time>
                              </div>
                              <div className="mt-1 flex items-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    className={`h-3.5 w-3.5 ${star <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`}
                                  />
                                ))}
                              </div>
                              {review.comment && (
                                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-gray-600">{review.comment}</p>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ====== STICKY BOTTOM: Price + Contact Host ====== */}
          <div className="flex-shrink-0 border-t border-gray-100 bg-white p-4">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-xs text-gray-500">Price</p>
                <p className="text-lg font-bold text-gray-900">{listing.price}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowReviewDialog(true)}
                  className="flex items-center gap-2 px-4 py-2.5 bg-yellow-400 hover:bg-yellow-500 text-white rounded-xl font-semibold text-sm hover:shadow-lg hover:scale-105 transition-all"
                >
                  <Star className="h-4 w-4" />
                  Review
                </button>
                <button
                  onClick={() => setShowContact((v) => !v)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary to-accent text-white rounded-xl font-semibold text-sm hover:shadow-lg hover:scale-105 transition-all"
                >
                  <MessageCircle className="h-4 w-4" />
                  Contact Host
                  {showContact ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            {/* Contact reveal panel */}
            {showContact && (
              <div className="space-y-2 pt-2 border-t border-gray-100">
                {listing.hostPhone && (
                  <a
                    href={`tel:${listing.hostPhone}`}
                    className="flex items-center gap-3 p-3 bg-green-50 hover:bg-green-100 rounded-xl transition-colors group"
                  >
                    <div className="p-1.5 bg-green-100 group-hover:bg-green-200 rounded-lg transition-colors">
                      <Phone className="h-4 w-4 text-green-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Phone</p>
                      <p className="font-semibold text-green-700 text-sm">{listing.hostPhone}</p>
                    </div>
                  </a>
                )}
                {listing.hostEmail && (
                  <a
                    href={`mailto:${listing.hostEmail}`}
                    className="flex items-center gap-3 p-3 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors group"
                  >
                    <div className="p-1.5 bg-blue-100 group-hover:bg-blue-200 rounded-lg transition-colors">
                      <Mail className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Email</p>
                      <p className="font-semibold text-blue-700 text-sm">{listing.hostEmail}</p>
                    </div>
                  </a>
                )}
                {(!listing.created_by_admin || !!listing.hostEmail) && (
                  <button
                    onClick={() => { onClose(); router.push('/messages'); }}
                    className="w-full flex items-center gap-3 p-3 bg-primary/5 hover:bg-primary/10 rounded-xl transition-colors group text-left"
                  >
                    <div className="p-1.5 bg-primary/10 group-hover:bg-primary/20 rounded-lg transition-colors">
                      <MessageCircle className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Message</p>
                      <p className="font-semibold text-primary text-sm">Message on Website</p>
                    </div>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <AddReviewDialog
        open={showReviewDialog}
        onOpenChange={setShowReviewDialog}
        listingId={listingId || undefined}
        onReviewAdded={() => setReviewRefreshKey((key) => key + 1)}
      />
    </div>
  );
}
