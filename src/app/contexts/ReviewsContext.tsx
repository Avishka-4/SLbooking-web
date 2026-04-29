'use client'

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';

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
  addReview: (review: Omit<Review, 'id' | 'createdAt'>) => void;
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
  const [mounted, setMounted] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('slbooking_reviews');
    setReviews(stored ? JSON.parse(stored) : []);
    setMounted(true);
  }, []);

  // Save to localStorage whenever reviews change
  useEffect(() => {
    if (mounted) {
      localStorage.setItem('slbooking_reviews', JSON.stringify(reviews));
    }
  }, [reviews, mounted]);

  const [transactions] = useState<Transaction[]>(() => {
    // Mock transactions for demo - in real app these would come from backend
    return [
      {
        id: '1',
        paymentId: 'PAY001',
        buyerId: '1',
        sellerId: '2',
        sellerName: 'Ashan Silva',
        listingId: 'listing-001',
        listingTitle: 'Luxury Villa in Colombo',
        amount: 15000,
        status: 'completed',
        date: '2026-03-15',
        verified: true,
      },
      {
        id: '2',
        paymentId: 'PAY002',
        buyerId: '1',
        sellerId: '3',
        sellerName: 'Nirmala Fernando',
        listingId: 'listing-002',
        listingTitle: 'Mathematics Tutoring',
        amount: 2500,
        status: 'completed',
        date: '2026-03-20',
        verified: true,
      },
      {
        id: '3',
        paymentId: 'PAY003',
        buyerId: '1',
        sellerId: '4',
        sellerName: 'Rajitha Perera',
        listingId: 'listing-003',
        listingTitle: 'Wedding Suit Rental',
        amount: 5000,
        status: 'completed',
        date: '2026-03-25',
        verified: true,
      },
    ];
  });

  useEffect(() => {
    localStorage.setItem('slbooking_reviews', JSON.stringify(reviews));
  }, [reviews]);

  const addReview = (review: Omit<Review, 'id' | 'createdAt'>) => {
    const newReview: Review = {
      ...review,
      id: `review-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
    };
    setReviews((prev) => [...prev, newReview]);
  };

  const deleteReview = (reviewId: string) => {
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
