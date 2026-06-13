import { X, MapPin, DollarSign, Star, Users, Home, Calendar, Wifi, Car, Building2, GraduationCap, Briefcase, LandPlot, Heart, Share2, MessageCircle, CheckCircle, Clock, Award, Phone, Mail, User, Navigation, ChevronLeft, ChevronRight, Play, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLikedPosts } from '../contexts/LikedPostsContext';
import { useRouter } from 'next/navigation';
import { MapEmbed } from './MapEmbed';

interface ListingDetail {
  id?: string | number;
  image: string;
  images?: string[]; // Additional images
  videos?: string[]; // Video URLs
  title: string;
  location: string;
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
  hostRating?: number;
  hostListings?: number;
  hostJoined?: string;
}

interface ListingDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  listing: ListingDetail | null;
  listingType: 'rental' | 'vehicle' | 'tutoring' | 'business' | 'land' | 'lifestyle';
  filterCheckIn?: string;
  filterCheckOut?: string;
  filterGuests?: number;
}

export function ListingDetailModal({ isOpen, onClose, listing, listingType, filterCheckIn = '', filterCheckOut = '', filterGuests = 0 }: ListingDetailModalProps) {
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [calcCheckIn, setCalcCheckIn] = useState(filterCheckIn);
  const [calcCheckOut, setCalcCheckOut] = useState(filterCheckOut);
  const { isLoggedIn } = useAuth();
  const { toggleLike, isLiked } = useLikedPosts();
  const router = useRouter();

  useEffect(() => {
    if (isOpen) {
      setCalcCheckIn(filterCheckIn);
      setCalcCheckOut(filterCheckOut);
      setCurrentMediaIndex(0);
    }
  }, [isOpen, listing?.id, filterCheckIn, filterCheckOut]);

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

  // Combine all media (images and videos) into a single array
  const allMedia: Array<{ type: 'image' | 'video'; url: string }> = [
    { type: 'image', url: listing.image }, // Main image first
    ...(listing.images || []).map(img => ({ type: 'image' as const, url: img })),
    ...(listing.videos || []).map(vid => ({ type: 'video' as const, url: vid })),
  ];

  const handlePrevMedia = () => {
    setCurrentMediaIndex((prev) => (prev === 0 ? allMedia.length - 1 : prev - 1));
  };

  const handleNextMedia = () => {
    setCurrentMediaIndex((prev) => (prev === allMedia.length - 1 ? 0 : prev + 1));
  };

  const currentMedia = allMedia[currentMediaIndex];
  const listingId = listing?.id ? String(listing.id) : '';
  const liked = listingId ? isLiked(listingId) : false;

  const getCategoryIcon = () => {
    switch (listingType) {
      case 'rental': return <Home className="h-6 w-6" />;
      case 'vehicle': return <Car className="h-6 w-6" />;
      case 'tutoring': return <GraduationCap className="h-6 w-6" />;
      case 'business': return <Briefcase className="h-6 w-6" />;
      case 'land': return <LandPlot className="h-6 w-6" />;
      case 'lifestyle': return <Building2 className="h-6 w-6" />;
    }
  };

  const getCategoryColor = () => {
    switch (listingType) {
      case 'rental': return 'from-blue-500 to-cyan-500';
      case 'vehicle': return 'from-purple-500 to-pink-500';
      case 'tutoring': return 'from-green-500 to-emerald-500';
      case 'business': return 'from-orange-500 to-red-500';
      case 'land': return 'from-amber-600 to-yellow-500';
      case 'lifestyle': return 'from-indigo-500 to-purple-500';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose}>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-300" onClick={(e) => e.stopPropagation()}>
        {/* Header with Image/Video Gallery */}
        <div className="relative h-64 sm:h-80 overflow-hidden bg-black">
          {currentMedia.type === 'image' ? (
            <img 
              src={currentMedia.url} 
              alt={listing.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="relative w-full h-full">
              <video
                src={currentMedia.url}
                className="w-full h-full object-cover"
                controls
              />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none" />
          
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/90 hover:bg-white rounded-full transition-colors shadow-lg z-20"
          >
            <X className="h-5 w-5 text-gray-700" />
          </button>
          
          {/* Quick Actions */}
          <div className="absolute top-4 left-4 flex gap-2 z-20">
            <button
              onClick={() => {
                if (!isLoggedIn) {
                  router.push('/login');
                  return;
                }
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
              }}
              className="p-2 bg-white/90 hover:bg-white rounded-full transition-all hover:scale-110 shadow-lg"
            >
              <Heart className={`h-5 w-5 ${liked ? 'fill-red-500 text-red-500' : 'text-gray-700'}`} />
            </button>
            <button className="p-2 bg-white/90 hover:bg-white rounded-full transition-all hover:scale-110 shadow-lg">
              <Share2 className="h-5 w-5 text-gray-700" />
            </button>
          </div>
          
          {/* Media Navigation - Show if there are multiple items */}
          {allMedia.length > 1 && (
            <>
              <button
                onClick={handlePrevMedia}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/90 hover:bg-white rounded-full transition-all hover:scale-110 shadow-lg z-20"
              >
                <ChevronLeft className="h-6 w-6 text-gray-700" />
              </button>
              <button
                onClick={handleNextMedia}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/90 hover:bg-white rounded-full transition-all hover:scale-110 shadow-lg z-20"
              >
                <ChevronRight className="h-6 w-6 text-gray-700" />
              </button>
              
              {/* Media Counter & Type Indicator */}
              <div className="absolute top-16 left-4 px-3 py-1.5 bg-black/60 backdrop-blur-sm rounded-lg text-white text-sm font-semibold flex items-center gap-2 z-20">
                {currentMedia.type === 'video' && <Play className="h-4 w-4" />}
                {currentMedia.type === 'image' && <ImageIcon className="h-4 w-4" />}
                <span>{currentMediaIndex + 1} / {allMedia.length}</span>
              </div>
            </>
          )}
          
          {/* Category Badge - Top Right under close button */}
          <div className={`absolute top-16 right-4 px-4 py-2 bg-gradient-to-r ${getCategoryColor()} rounded-full text-white font-semibold text-sm shadow-lg flex items-center gap-2 z-20`}>
            {getCategoryIcon()}
            {listingType.charAt(0).toUpperCase() + listingType.slice(1)}
          </div>
          
          {/* Title and Info Overlay - Now with more space */}
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white z-10">
            <h2 className="text-2xl sm:text-3xl font-bold mb-3">{listing.title}</h2>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm">
              {/* Location with Google Maps link */}
              <button 
                onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(listing.location)}`, '_blank')}
                className="flex items-center gap-1.5 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-lg hover:bg-white/20 transition-all group w-fit"
              >
                <MapPin className="h-4 w-4 flex-shrink-0" />
                <span className="font-medium">{listing.location}</span>
                <Navigation className="h-3.5 w-3.5 opacity-70 group-hover:opacity-100 transition-opacity" />
              </button>
              {listing.rating && (
                <span className="flex items-center gap-1.5 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-lg w-fit">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 flex-shrink-0" />
                    <span className="font-semibold">{listing.rating}</span>
                    <span className="opacity-90">({listing.reviews || 0} reviews)</span>
                </span>
              )}
            </div>
          </div>

          {/* Thumbnail Gallery Strip - Show if multiple media */}
          {allMedia.length > 1 && (
            <div className="absolute bottom-0 left-0 right-0 p-4 z-20">
              <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2">
                {allMedia.map((media, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentMediaIndex(idx)}
                  className={`relative flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                      idx === currentMediaIndex 
                        ? 'border-primary ring-2 ring-white shadow-lg scale-110' 
                        : 'border-white/50 hover:border-white opacity-70 hover:opacity-100'
                    }`}
                    >
                    {media.type === 'image' ? (
                      <img src={media.url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="relative w-full h-full bg-black">
                        <video src={media.url} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                          <Play className="h-6 w-6 text-white" />
                        </div>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(90vh-20rem)] sm:max-h-[calc(90vh-22rem)]">
          <div className="p-6 space-y-6">
            {/* Price Section */}
            <div className="flex items-center justify-between pb-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-xl">
                  <DollarSign className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Price</p>
                  <p className="text-2xl font-bold text-gray-900">{listing.price}</p>
                </div>
              </div>
              <button className="px-6 py-3 bg-gradient-to-r from-primary to-accent text-white rounded-xl font-semibold hover:shadow-lg transition-all hover:scale-105">
                <MessageCircle className="h-5 w-5 inline mr-2" />
                Contact Host
              </button>
            </div>

            {/* Description */}
            {listing.description && (
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <Building2 className="h-5 w-5 text-blue-600" />
                  </div>
                  About this listing
                </h3>
                <p className="text-gray-600 leading-relaxed">{listing.description}</p>
              </div>
            )}

            {/* Rental Specific Details */}
            {listingType === 'rental' && (
              <>
                {/* Price Calculator */}
                {pricePerNight > 0 && (
                  <div className="bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200 rounded-2xl p-5">
                    <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <DollarSign className="h-4 w-4 text-blue-600" />
                      </div>
                      Price Calculator
                    </h3>

                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1.5">Check-in</label>
                        <div className="relative">
                          <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-blue-500 pointer-events-none" />
                          <input
                            type="date"
                            value={calcCheckIn}
                            onChange={(e) => setCalcCheckIn(e.target.value)}
                            className="w-full pl-8 pr-3 py-2 border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm bg-white"
                            style={{ colorScheme: 'light' }}
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1.5">Check-out</label>
                        <div className="relative">
                          <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-blue-500 pointer-events-none" />
                          <input
                            type="date"
                            value={calcCheckOut}
                            min={calcCheckIn}
                            onChange={(e) => setCalcCheckOut(e.target.value)}
                            className="w-full pl-8 pr-3 py-2 border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm bg-white"
                            style={{ colorScheme: 'light' }}
                          />
                        </div>
                      </div>
                    </div>

                    {isDatesUnavailable && (
                      <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl mb-3">
                        <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0" />
                        <p className="text-sm font-semibold text-red-700">These dates are not available</p>
                      </div>
                    )}

                    {calcNights > 0 && !isDatesUnavailable && totalStayPrice > 0 && (
                      <div className="bg-white rounded-xl p-4 border border-blue-100 space-y-2">
                        <div className="flex justify-between text-sm text-gray-700">
                          <span>LKR {pricePerNight.toLocaleString()} &times; {calcNights} night{calcNights !== 1 ? 's' : ''}</span>
                          <span className="font-semibold">LKR {totalStayPrice.toLocaleString()}</span>
                        </div>
                        {filterGuests > 0 && (
                          <div className="flex justify-between text-sm text-gray-500">
                            <span>Guests</span>
                            <span>{filterGuests} guest{filterGuests !== 1 ? 's' : ''}</span>
                          </div>
                        )}
                        <div className="border-t border-gray-100 pt-2 flex justify-between font-bold text-gray-900">
                          <span>Total</span>
                          <span className="text-primary text-lg">LKR {totalStayPrice.toLocaleString()}</span>
                        </div>
                      </div>
                    )}

                    {calcNights > 0 && !isDatesUnavailable && totalStayPrice > 0 && (
                      <button className="mt-3 w-full px-4 py-3 bg-gradient-to-r from-primary to-accent text-white rounded-xl font-semibold text-sm hover:shadow-lg transition-all">
                        <MessageCircle className="h-4 w-4 inline mr-2" />
                        Request Booking — LKR {totalStayPrice.toLocaleString()}
                      </button>
                    )}

                    {listing.minNights && listing.minNights > 1 && (
                      <p className="text-xs text-gray-500 mt-2 text-center">
                        Minimum stay: {listing.minNights} nights
                      </p>
                    )}
                  </div>
                )}

                {/* Unavailable date ranges */}
                {(listing.blockedDates ?? []).length > 0 && (
                  <div>
                    <h3 className="text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
                      <div className="p-2 bg-red-50 rounded-lg">
                        <AlertCircle className="h-4 w-4 text-red-500" />
                      </div>
                      Unavailable Dates
                    </h3>
                    <div className="space-y-2">
                      {(listing.blockedDates ?? []).map((period, idx) => (
                        <div key={idx} className="flex items-center gap-3 px-4 py-2.5 bg-red-50 border border-red-200 rounded-xl text-sm">
                          <Calendar className="h-4 w-4 text-red-400 flex-shrink-0" />
                          <span className="text-red-700 font-medium">{period.from}</span>
                          <span className="text-red-400">→</span>
                          <span className="text-red-700 font-medium">{period.to}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {listing.maxGuests && (
                    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-xl">
                      <Users className="h-5 w-5 text-blue-600 mb-2" />
                      <p className="text-sm text-gray-600">Max Guests</p>
                      <p className="text-lg font-bold text-gray-900">{listing.maxGuests}</p>
                    </div>
                  )}
                  {listing.bedrooms && (
                    <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-xl">
                      <Home className="h-5 w-5 text-purple-600 mb-2" />
                      <p className="text-sm text-gray-600">Bedrooms</p>
                      <p className="text-lg font-bold text-gray-900">{listing.bedrooms}</p>
                    </div>
                  )}
                  {listing.bathrooms && (
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-xl">
                      <Home className="h-5 w-5 text-green-600 mb-2" />
                      <p className="text-sm text-gray-600">Bathrooms</p>
                      <p className="text-lg font-bold text-gray-900">{listing.bathrooms}</p>
                    </div>
                  )}
                  {listing.type && (
                    <div className="bg-gradient-to-br from-orange-50 to-amber-50 p-4 rounded-xl">
                      <Building2 className="h-5 w-5 text-orange-600 mb-2" />
                      <p className="text-sm text-gray-600">Type</p>
                      <p className="text-lg font-bold text-gray-900 capitalize">{listing.type}</p>
                    </div>
                  )}
                </div>
                
                {listing.amenities && listing.amenities.length > 0 && (
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                      <div className="p-2 bg-green-50 rounded-lg">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      </div>
                      Amenities
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {listing.amenities.map((amenity, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-gray-700">
                          <Wifi className="h-4 w-4 text-primary" />
                          <span>{amenity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {(listing.checkInTime || listing.checkOutTime) && (
                  <div className="bg-gray-50 rounded-xl p-4">
                    <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                      <Clock className="h-5 w-5 text-gray-700" />
                      Check-in/out Times
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      {listing.checkInTime && (
                        <div>
                          <p className="text-sm text-gray-600">Check-in</p>
                          <p className="font-semibold text-gray-900">{listing.checkInTime}</p>
                        </div>
                      )}
                      {listing.checkOutTime && (
                        <div>
                          <p className="text-sm text-gray-600">Check-out</p>
                          <p className="font-semibold text-gray-900">{listing.checkOutTime}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Vehicle Specific Details */}
            {listingType === 'vehicle' && (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {listing.year && (
                    <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-xl">
                      <Calendar className="h-5 w-5 text-purple-600 mb-2" />
                      <p className="text-sm text-gray-600">Year</p>
                      <p className="text-lg font-bold text-gray-900">{listing.year}</p>
                    </div>
                  )}
                  {listing.fuelType && (
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-xl">
                      <Car className="h-5 w-5 text-green-600 mb-2" />
                      <p className="text-sm text-gray-600">Fuel</p>
                      <p className="text-lg font-bold text-gray-900 capitalize">{listing.fuelType}</p>
                    </div>
                  )}
                  {listing.transmission && (
                    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-xl">
                      <Car className="h-5 w-5 text-blue-600 mb-2" />
                      <p className="text-sm text-gray-600">Transmission</p>
                      <p className="text-lg font-bold text-gray-900 capitalize">{listing.transmission}</p>
                    </div>
                  )}
                  {listing.seatingCapacity && (
                    <div className="bg-gradient-to-br from-orange-50 to-amber-50 p-4 rounded-xl">
                      <Users className="h-5 w-5 text-orange-600 mb-2" />
                      <p className="text-sm text-gray-600">Seating</p>
                      <p className="text-lg font-bold text-gray-900">{listing.seatingCapacity} Seats</p>
                    </div>
                  )}
                  {listing.vehicleType && (
                    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-4 rounded-xl">
                      <Car className="h-5 w-5 text-indigo-600 mb-2" />
                      <p className="text-sm text-gray-600">Type</p>
                      <p className="text-lg font-bold text-gray-900 capitalize">{listing.vehicleType}</p>
                    </div>
                  )}
                </div>
                
                {listing.features && listing.features.length > 0 && (
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                      <div className="p-2 bg-purple-50 rounded-lg">
                        <Award className="h-5 w-5 text-purple-600" />
                      </div>
                      Features
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {listing.features.map((feature, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-gray-700">
                          <CheckCircle className="h-4 w-4 text-primary" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Tutoring Specific Details */}
            {listingType === 'tutoring' && (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {listing.subject && (
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-xl">
                      <GraduationCap className="h-5 w-5 text-green-600 mb-2" />
                      <p className="text-sm text-gray-600">Subject</p>
                      <p className="text-lg font-bold text-gray-900">{listing.subject}</p>
                    </div>
                  )}
                  {listing.level && (
                    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-xl">
                      <Award className="h-5 w-5 text-blue-600 mb-2" />
                      <p className="text-sm text-gray-600">Level</p>
                      <p className="text-lg font-bold text-gray-900">{listing.level}</p>
                    </div>
                  )}
                  {listing.experience && (
                    <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-xl">
                      <Clock className="h-5 w-5 text-purple-600 mb-2" />
                      <p className="text-sm text-gray-600">Experience</p>
                      <p className="text-lg font-bold text-gray-900">{listing.experience}</p>
                    </div>
                  )}
                  {listing.sessionDuration && (
                    <div className="bg-gradient-to-br from-orange-50 to-amber-50 p-4 rounded-xl">
                      <Clock className="h-5 w-5 text-orange-600 mb-2" />
                      <p className="text-sm text-gray-600">Duration</p>
                      <p className="text-lg font-bold text-gray-900">{listing.sessionDuration}</p>
                    </div>
                  )}
                  {listing.mode && (
                    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-4 rounded-xl">
                      <Building2 className="h-5 w-5 text-indigo-600 mb-2" />
                      <p className="text-sm text-gray-600">Mode</p>
                      <p className="text-lg font-bold text-gray-900 capitalize">{listing.mode}</p>
                    </div>
                  )}
                </div>
                
                {listing.qualifications && listing.qualifications.length > 0 && (
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                      <div className="p-2 bg-blue-50 rounded-lg">
                        <Award className="h-5 w-5 text-blue-600" />
                      </div>
                      Qualifications
                    </h3>
                    <div className="space-y-2">
                      {listing.qualifications.map((qual, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-gray-700">
                          <CheckCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                          <span>{qual}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {listing.availability && listing.availability.length > 0 && (
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                      <div className="p-2 bg-green-50 rounded-lg">
                        <Calendar className="h-5 w-5 text-green-600" />
                      </div>
                      Availability
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {listing.availability.map((day, idx) => (
                        <span key={idx} className="px-3 py-1.5 bg-primary/10 text-primary rounded-lg text-sm font-medium">
                          {day}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Business Specific Details */}
            {listingType === 'business' && (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {listing.businessType && (
                    <div className="bg-gradient-to-br from-orange-50 to-red-50 p-4 rounded-xl">
                      <Briefcase className="h-5 w-5 text-orange-600 mb-2" />
                      <p className="text-sm text-gray-600">Type</p>
                      <p className="text-lg font-bold text-gray-900">{listing.businessType}</p>
                    </div>
                  )}
                  {listing.established && (
                    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-xl">
                      <Calendar className="h-5 w-5 text-blue-600 mb-2" />
                      <p className="text-sm text-gray-600">Established</p>
                      <p className="text-lg font-bold text-gray-900">{listing.established}</p>
                    </div>
                  )}
                  {listing.employees && (
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-xl">
                      <Users className="h-5 w-5 text-green-600 mb-2" />
                      <p className="text-sm text-gray-600">Employees</p>
                      <p className="text-lg font-bold text-gray-900">{listing.employees}</p>
                    </div>
                  )}
                </div>
                
                {listing.services && listing.services.length > 0 && (
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                      <div className="p-2 bg-orange-50 rounded-lg">
                        <Briefcase className="h-5 w-5 text-orange-600" />
                      </div>
                      Services Offered
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {listing.services.map((service, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-gray-700">
                          <CheckCircle className="h-4 w-4 text-primary" />
                          <span>{service}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {listing.openingHours && (
                  <div className="bg-gray-50 rounded-xl p-4">
                    <h3 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                      <Clock className="h-5 w-5 text-gray-700" />
                      Opening Hours
                    </h3>
                    <p className="text-gray-700">{listing.openingHours}</p>
                  </div>
                )}
              </>
            )}

            {/* Land Specific Details */}
            {listingType === 'land' && (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {listing.landSize && (
                    <div className="bg-gradient-to-br from-amber-50 to-yellow-50 p-4 rounded-xl">
                      <LandPlot className="h-5 w-5 text-amber-600 mb-2" />
                      <p className="text-sm text-gray-600">Size</p>
                      <p className="text-lg font-bold text-gray-900">{listing.landSize}</p>
                    </div>
                  )}
                  {listing.landType && (
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-xl">
                      <LandPlot className="h-5 w-5 text-green-600 mb-2" />
                      <p className="text-sm text-gray-600">Type</p>
                      <p className="text-lg font-bold text-gray-900">{listing.landType}</p>
                    </div>
                  )}
                  {listing.ownership && (
                    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-xl">
                      <Award className="h-5 w-5 text-blue-600 mb-2" />
                      <p className="text-sm text-gray-600">Ownership</p>
                      <p className="text-lg font-bold text-gray-900">{listing.ownership}</p>
                    </div>
                  )}
                  {listing.zoning && (
                    <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-xl">
                      <Building2 className="h-5 w-5 text-purple-600 mb-2" />
                      <p className="text-sm text-gray-600">Zoning</p>
                      <p className="text-lg font-bold text-gray-900">{listing.zoning}</p>
                    </div>
                  )}
                  {listing.roadAccess && (
                    <div className="bg-gradient-to-br from-orange-50 to-amber-50 p-4 rounded-xl">
                      <Car className="h-5 w-5 text-orange-600 mb-2" />
                      <p className="text-sm text-gray-600">Road Access</p>
                      <p className="text-lg font-bold text-gray-900">{listing.roadAccess}</p>
                    </div>
                  )}
                </div>
                
                {listing.utilities && listing.utilities.length > 0 && (
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                      <div className="p-2 bg-green-50 rounded-lg">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      </div>
                      Utilities Available
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {listing.utilities.map((utility, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-gray-700">
                          <CheckCircle className="h-4 w-4 text-primary" />
                          <span>{utility}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Lifestyle Specific Details */}
            {listingType === 'lifestyle' && (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {listing.serviceType && (
                    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-4 rounded-xl">
                      <Building2 className="h-5 w-5 text-indigo-600 mb-2" />
                      <p className="text-sm text-gray-600">Service Type</p>
                      <p className="text-lg font-bold text-gray-900">{listing.serviceType}</p>
                    </div>
                  )}
                  {listing.duration && (
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-xl">
                      <Clock className="h-5 w-5 text-green-600 mb-2" />
                      <p className="text-sm text-gray-600">Duration</p>
                      <p className="text-lg font-bold text-gray-900">{listing.duration}</p>
                    </div>
                  )}
                </div>
                
                {listing.includes && listing.includes.length > 0 && (
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                      <div className="p-2 bg-green-50 rounded-lg">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      </div>
                      What's Included
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {listing.includes.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-gray-700">
                          <CheckCircle className="h-4 w-4 text-primary" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {listing.requirements && listing.requirements.length > 0 && (
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                      <div className="p-2 bg-orange-50 rounded-lg">
                        <Award className="h-5 w-5 text-orange-600" />
                      </div>
                      Requirements
                    </h3>
                    <div className="space-y-2">
                      {listing.requirements.map((req, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-gray-700">
                          <span className="text-primary font-bold">•</span>
                          <span>{req}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Host Information */}
            {(listing.hostName || listing.hostPhone || listing.hostEmail) && (
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 border-2 border-gray-200">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <div className="p-2 bg-white rounded-lg shadow-sm">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  Host Information
                </h3>
                <div className="space-y-3">
                  {listing.hostName && (
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white rounded-lg">
                        <User className="h-4 w-4 text-gray-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Host Name</p>
                        <p className="font-semibold text-gray-900">{listing.hostName}</p>
                      </div>
                    </div>
                  )}
                  {listing.hostPhone && (
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white rounded-lg">
                        <Phone className="h-4 w-4 text-gray-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Phone</p>
                        <p className="font-semibold text-gray-900">{listing.hostPhone}</p>
                      </div>
                    </div>
                  )}
                  {listing.hostEmail && (
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white rounded-lg">
                        <Mail className="h-4 w-4 text-gray-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Email</p>
                        <p className="font-semibold text-gray-900">{listing.hostEmail}</p>
                      </div>
                    </div>
                  )}
                  {listing.hostRating && (
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white rounded-lg">
                        <Star className="h-4 w-4 text-yellow-500" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Host Rating</p>
                        <p className="font-semibold text-gray-900">{listing.hostRating} / 5.0</p>
                      </div>
                    </div>
                  )}
                  {listing.hostListings && (
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white rounded-lg">
                        <Building2 className="h-4 w-4 text-gray-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Total Listings</p>
                        <p className="font-semibold text-gray-900">{listing.hostListings}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Location Information */}
            {(listing.district || listing.location) && (
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-blue-600" />
                  Location
                </h3>
                {listing.district && (
                  <p className="text-gray-600 text-sm mb-3">
                    {listing.location}{listing.district ? ` · ${listing.district} District` : ''}
                  </p>
                )}
                <MapEmbed location={listing.location} district={listing.district} height={260} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}