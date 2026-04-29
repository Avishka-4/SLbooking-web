'use client'

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';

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
  const [mounted, setMounted] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('slbooking_liked_posts');
    setLikedPosts(saved ? JSON.parse(saved) : []);
    setMounted(true);
  }, []);

  // Save to localStorage whenever likedPosts changes
  useEffect(() => {
    if (mounted) {
      localStorage.setItem('slbooking_liked_posts', JSON.stringify(likedPosts));
    }
  }, [likedPosts, mounted]);

  const toggleLike = (post: LikedPost) => {
    setLikedPosts((prev) => {
      const isAlreadyLiked = prev.some((p) => p.id === post.id);
      if (isAlreadyLiked) {
        // Remove from liked
        return prev.filter((p) => p.id !== post.id);
      } else {
        // Add to liked with timestamp
        return [...prev, { ...post, likedAt: Date.now() }];
      }
    });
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
