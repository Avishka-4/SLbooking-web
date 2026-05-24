'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api } from '../lib/apiClient';
import { useAuth } from './AuthContext';

interface LikedPost {
  id: string;
  image: string;
  title: string;
  location: string;
  price: string;
  rating: number;
  reviews: number;
  type?: string;
  likedAt: number;
}

interface LikedPostsContextType {
  likedPosts: LikedPost[];
  toggleLike: (post: LikedPost) => void;
  isLiked: (postId: string) => boolean;
}

const LikedPostsContext = createContext<LikedPostsContextType | undefined>(undefined);

export function LikedPostsProvider({ children }: { children: ReactNode }) {
  const [likedPosts, setLikedPosts] = useState<LikedPost[]>([]);
  const { isLoggedIn } = useAuth();

  const mapLike = (item: {
    listing_id: string;
    title: string;
    district: string | null;
    price: number | string | null;
    price_unit: string | null;
    image: string | null;
    avg_rating?: string | number | null;
    review_count?: string | number | null;
    liked_at?: string | null;
  }): LikedPost => {
    const priceLabel = item.price
      ? `Rs ${Number(item.price).toLocaleString()}${item.price_unit ? `/${item.price_unit}` : ''}`
      : 'Price on request';

    return {
      id: item.listing_id,
      image: item.image ?? '',
      title: item.title,
      location: item.district ?? '',
      price: priceLabel,
      rating: Number(item.avg_rating ?? 0),
      reviews: Number(item.review_count ?? 0),
      likedAt: item.liked_at ? new Date(item.liked_at).getTime() : Date.now(),
    };
  };

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      if (!isLoggedIn) {
        if (!cancelled) setLikedPosts([]);
        return;
      }

      try {
        const res = await api.get<{ data: Array<{
          listing_id: string;
          title: string;
          district: string | null;
          price: number | string | null;
          price_unit: string | null;
          image: string | null;
          avg_rating?: string | number | null;
          review_count?: string | number | null;
          liked_at?: string | null;
        }> }>('/api/likes');
        if (!cancelled) setLikedPosts(res.data.map(mapLike));
      } catch {
        if (!cancelled) setLikedPosts([]);
      }
    };

    void load();
    return () => { cancelled = true; };
  }, [isLoggedIn]);

  const toggleLike = async (post: LikedPost) => {
    if (!isLoggedIn) return;
    try {
      const res = await api.post<{ liked: boolean }>('/api/likes', { listing_id: post.id });
      setLikedPosts((prev) => {
        if (res.liked) {
          return [{ ...post, likedAt: Date.now() }, ...prev.filter((p) => p.id !== post.id)];
        }
        return prev.filter((p) => p.id !== post.id);
      });
    } catch {
      // Ignore toggle failures for now
    }
  };

  const isLiked = (postId: string) => {
    return likedPosts.some((p) => p.id === postId);
  };

  return (
    <LikedPostsContext.Provider value={{ likedPosts, toggleLike, isLiked }}>
      {children}
    </LikedPostsContext.Provider>
  );
}

export function useLikedPosts() {
  const context = useContext(LikedPostsContext);
  if (!context) {
    throw new Error('useLikedPosts must be used within LikedPostsProvider');
  }
  return context;
}
