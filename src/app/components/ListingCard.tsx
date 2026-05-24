import { Heart, Star } from 'lucide-react';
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
  rating?: number;
  reviews?: number;
  category?: string;
  type?: string;
  district?: string;
  town?: string;
  onBook?: () => void;
  onViewDetails?: () => void;
}

export function ListingCard({ 
  id,
  image, 
  title, 
  location, 
  price, 
  rating = 0,
  reviews = 0,
  category,
  type = 'listing',
  onBook,
  onViewDetails
}: ListingCardProps) {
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
    toggleLike({
      id,
      image,
      title,
      location,
      price,
      rating,
      reviews,
      type,
      likedAt: Date.now(),
    });
  };

  const handleCardClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    
    // If there's a view details handler, use it; otherwise use book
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
      <div className="group cursor-pointer" onClick={handleCardClick}>
        <div className="relative aspect-square mb-3 rounded-xl overflow-hidden bg-muted">
          <img 
            src={image} 
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <button
            onClick={handleLike}
            className="absolute top-3 right-3 p-2 rounded-full hover:scale-110 transition-transform bg-white/20 backdrop-blur-sm z-10"
          >
            <Heart 
              className={`h-5 w-5 transition-all ${
                liked 
                  ? 'fill-red-500 text-red-500 scale-110' 
                  : 'fill-white/70 text-white stroke-2'
              }`}
            />
          </button>
          {category && (
            <div className="absolute top-3 left-3 px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-sm">
              {category}
            </div>
          )}
          
          {/* Overlay hint on hover */}
          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <div className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-semibold text-gray-800">
              View Details
            </div>
          </div>
        </div>
        
        <div className="space-y-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-foreground line-clamp-1">{title}</h3>
            {rating > 0 && (
              <div className="flex items-center gap-1 flex-shrink-0">
                <Star className="h-4 w-4 fill-foreground text-foreground" />
                <span className="text-sm">
                  {rating.toFixed(1)}
                  {reviews > 0 && <span className="text-muted-foreground"> ({reviews})</span>}
                </span>
              </div>
            )}
          </div>
          <p className="text-muted-foreground text-sm line-clamp-1">{location}</p>
          <p className="text-foreground">
            <span className="font-semibold">{price}</span>
          </p>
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