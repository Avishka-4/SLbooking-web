'use client'

import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { useAuth } from '../../contexts/AuthContext';
import { useLikedPosts } from '../../contexts/LikedPostsContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Heart, Star, Trash2, Calendar } from 'lucide-react';

export default function LikedPosts() {
  const { isLoggedIn, isReady } = useAuth();
  const { likedPosts, toggleLike } = useLikedPosts();
  const router = useRouter();

  useEffect(() => {
    if (isReady && !isLoggedIn) router.push('/login');
  }, [isReady, isLoggedIn, router]);

  const sortedPosts = [...likedPosts].sort((a, b) => b.likedAt - a.likedAt);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="relative mb-10 overflow-hidden rounded-3xl p-8" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%)' }}>
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="text-white">
              <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
                <Heart className="h-10 w-10 fill-white" />
                Liked Posts
              </h1>
              <p className="text-white/90 text-lg">Your saved properties and services</p>
            </div>
            <div className="text-white text-right">
              <p className="text-3xl font-bold">{likedPosts.length}</p>
              <p className="text-white/80 text-sm">Saved items</p>
            </div>
          </div>
        </div>

        {/* Liked Posts Grid */}
        {sortedPosts.length === 0 ? (
          <div className="text-center py-20 bg-white border border-border rounded-3xl">
            <Heart className="h-20 w-20 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground text-lg mb-2">No liked posts yet</p>
            <p className="text-sm text-muted-foreground/60 mb-6">Start exploring and save your favorite listings!</p>
            <button
              onClick={() => router.push('/')}
              className="px-6 py-3 bg-primary text-white rounded-xl hover:bg-accent transition-colors font-semibold"
            >
              Browse Listings
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedPosts.map((post) => (
              <div key={post.id} className="bg-white border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all group">
                {/* Image */}
                <div className="relative aspect-square overflow-hidden">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <button
                    onClick={() => toggleLike(post)}
                    className="absolute top-3 right-3 p-2 bg-white/20 backdrop-blur-sm rounded-full hover:scale-110 transition-transform"
                  >
                    <Heart className="h-5 w-5 fill-red-500 text-red-500" />
                  </button>
                  <div className="absolute bottom-3 left-3 flex items-center gap-2 px-3 py-1.5 bg-white/90 backdrop-blur-sm rounded-lg text-xs">
                    <Calendar className="h-3 w-3 text-primary" />
                    <span className="font-medium text-foreground">
                      Saved {formatDate(post.likedAt)}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <h3 className="font-bold text-foreground text-lg line-clamp-1">{post.title}</h3>
                    {post.rating > 0 && (
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-semibold">
                          {post.rating.toFixed(1)}
                        </span>
                      </div>
                    )}
                  </div>

                  <p className="text-muted-foreground text-sm mb-3 line-clamp-1">
                    {post.location}
                  </p>

                  <div className="flex items-center justify-between">
                    <p className="text-foreground">
                      <span className="font-bold text-primary text-lg">{post.price}</span>
                    </p>
                    <button
                      onClick={() => toggleLike(post)}
                      className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm font-medium"
                    >
                      <Trash2 className="h-4 w-4" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
