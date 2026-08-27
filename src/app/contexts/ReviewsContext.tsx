'use client'

import { createContext, useContext, useState, ReactNode } from 'react';
import { api } from '../lib/apiClient';

export interface Review {
  id: string;
  reviewerId: string;
  reviewerName: string;
  recipientId: string;
  recipientName: string;
  rating: number;
  description: string;
  paymentId: string;
  listingId?: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  paymentId: string;
  buyerId: string;
  sellerId: string;
  sellerName: string;
  listingId: string;
  listingTitle: string;
  amount: number;
  status: 'completed' | 'pending' | 'cancelled';
  date: string;
  verified: boolean;
}

interface ReviewsContextType {
  reviews: Review[];
  transactions: Transaction[];
  addReview: (review: Omit<Review, 'id' | 'createdAt'>) => Promise<void>;
  deleteReview: (reviewId: string) => void;
  getReviewsByRecipient: (userId: string) => Review[];
  getReviewsByReviewer: (userId: string) => Review[];
  getAverageRating: (userId: string) => number;
  canUserReview: (userId: string, paymentId: string) => boolean;
  getVerifiedTransactions: (userId: string) => Transaction[];
  hasReviewedTransaction: (paymentId: string) => boolean;
}

const ReviewsContext = createContext<ReviewsContextType | null>(null);

export function ReviewsProvider({ children }: { children: ReactNode }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [transactions] = useState<Transaction[]>([]);

  const addReview = async (review: Omit<Review, 'id' | 'createdAt'>) => {
    if (!review.listingId) throw new Error('Listing ID is required');

    const created = await api.post<{ id?: string; created_at?: string }>('/api/reviews', {
      listing_id: review.listingId,
      rating: review.rating,
      comment: review.description,
    });

    const newReview: Review = {
      ...review,
      id: created.id ?? `review-${Date.now()}`,
      createdAt: created.created_at ?? new Date().toISOString(),
    };
    setReviews((prev) => [newReview, ...prev]);
  };

  const deleteReview = (reviewId: string) => {
    api.delete(`/api/reviews/${reviewId}`).catch(() => {});
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
  };

  const getReviewsByRecipient = (userId: string) => {
    return reviews.filter((r) => r.recipientId === userId);
  };

  const getReviewsByReviewer = (userId: string) => {
    return reviews.filter((r) => r.reviewerId === userId);
  };

  const getAverageRating = (userId: string) => {
    const userReviews = getReviewsByRecipient(userId);
    if (userReviews.length === 0) return 0;
    const sum = userReviews.reduce((acc, r) => acc + r.rating, 0);
    return Math.round((sum / userReviews.length) * 10) / 10;
  };

  const canUserReview = (userId: string, paymentId: string) => {
    // Check if transaction exists and is verified
    const transaction = transactions.find(
      (t) => t.paymentId === paymentId && t.buyerId === userId && t.verified
    );
    if (!transaction) return false;

    // Check if user has already reviewed this transaction
    return !hasReviewedTransaction(paymentId);
  };

  const getVerifiedTransactions = (userId: string) => {
    return transactions.filter((t) => t.buyerId === userId && t.verified);
  };

  const hasReviewedTransaction = (paymentId: string) => {
    return reviews.some((r) => r.paymentId === paymentId);
  };

  return (
    <ReviewsContext.Provider
      value={{
        reviews,
        transactions,
        addReview,
        deleteReview,
        getReviewsByRecipient,
        getReviewsByReviewer,
        getAverageRating,
        canUserReview,
        getVerifiedTransactions,
        hasReviewedTransaction,
      }}
    >
      {children}
    </ReviewsContext.Provider>
  );
}

export function useReviews() {
  const context = useContext(ReviewsContext);
  if (!context) throw new Error('useReviews must be used within ReviewsProvider');
  return context;
}
