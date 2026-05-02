'use client'

import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { useAuth } from '../../contexts/AuthContext';
import { useReviews } from '../../contexts/ReviewsContext';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, MapPin, Phone, Mail, Calendar, Star, Edit2, Shield, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AddReviewDialog } from '../../components/AddReviewDialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Button } from '../../components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../../components/ui/alert-dialog';
import { toast } from 'sonner';

export default function ViewProfile() {
  const { user, isLoggedIn } = useAuth();
  const { getReviewsByRecipient, getReviewsByReviewer, getAverageRating, deleteReview } = useReviews();
  const router = useRouter();
  const [showAddReview, setShowAddReview] = useState(false);
  const [reviewToDelete, setReviewToDelete] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoggedIn) router.push('/login');
  }, [isLoggedIn, navigate]);

  if (!user) return null;

  const receivedReviews = getReviewsByRecipient(user.id);
  const givenReviews = getReviewsByReviewer(user.id);
  const averageRating = getAverageRating(user.id);
  const totalReviews = receivedReviews.length;

  const stats = [
    { label: 'Listings', value: '4' },
    { label: 'Reviews', value: totalReviews.toString() },
    { label: 'Bookings', value: '12' },
    { label: 'Rating', value: averageRating > 0 ? averageRating.toFixed(1) : 'N/A' },
  ];

  const handleDeleteReview = () => {
    if (reviewToDelete) {
      deleteReview(reviewToDelete);
      toast.success('Review deleted successfully');
      setReviewToDelete(null);
    }
  };

  const renderReviewCard = (review: any, showDeleteButton: boolean = false) => (
    <div key={review.id} className="border-b border-border pb-4 last:border-0 last:pb-0">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-sm text-primary font-semibold">
            {review.reviewerName.charAt(0)}
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">{review.reviewerName}</p>
            <div className="flex items-center gap-1 mt-0.5">
              {[...Array(5)].map((_, j) => (
                <Star
                  key={j}
                  className={`h-3.5 w-3.5 ${
                    j < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {new Date(review.createdAt).toLocaleDateString('en-US', {
              month: 'short',
              year: 'numeric',
            })}
          </span>
          {showDeleteButton && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setReviewToDelete(review.id)}
              className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
      <p className="text-sm text-muted-foreground pl-12">{review.description}</p>
      {review.paymentId && (
        <p className="text-xs text-muted-foreground pl-12 mt-1">
          Payment ID: {review.paymentId}
        </p>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Profile Header Card */}
        <div className="bg-white border border-border rounded-2xl p-8 mb-6 shadow-sm">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            {/* Avatar */}
            <div className="relative">
              <div className="w-24 h-24 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center text-white text-3xl">
                {user.name.charAt(0)}
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                <Shield className="h-3 w-3 text-white" />
              </div>
            </div>

            {/* Info */}
            <div className="flex-1">
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div>
                  <h1 className="text-2xl font-bold text-foreground">{user.name}</h1>
                  <div className="flex items-center gap-1.5 mt-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-semibold text-sm">
                      {averageRating > 0 ? averageRating.toFixed(1) : 'No ratings yet'}
                    </span>
                    <span className="text-muted-foreground text-sm">
                      · {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'} · Verified Host
                    </span>
                  </div>
                </div>
                <Link
                  href="/profile/edit"
                  className="flex items-center gap-2 px-4 py-2 border border-border rounded-xl hover:bg-muted transition-colors text-sm"
                >
                  <Edit2 className="h-4 w-4" />
                  Edit Profile
                </Link>
              </div>

              <div className="flex flex-wrap gap-4 mt-4 text-sm text-muted-foreground">
                {user.location && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-primary" />
                    {user.location}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-primary" />
                  Joined {user.joinedDate}
                </span>
                <span className="flex items-center gap-1.5">
                  <Mail className="h-4 w-4 text-primary" />
                  {user.email}
                </span>
                {user.phone && (
                  <span className="flex items-center gap-1.5">
                    <Phone className="h-4 w-4 text-primary" />
                    {user.phone}
                  </span>
                )}
              </div>

              {user.bio && (
                <p className="mt-4 text-sm text-muted-foreground leading-relaxed">{user.bio}</p>
              )}
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white border border-border rounded-2xl p-5 text-center shadow-sm">
              <p className="text-3xl font-bold text-primary">{stat.value}</p>
              <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Quick Links */}
          <div className="bg-white border border-border rounded-2xl p-6 shadow-sm">
            <h3 className="font-bold text-foreground mb-4">Quick Links</h3>
            <div className="space-y-2">
              {[
                { label: 'My Listings', href: '/profile/manage-ads' },
                { label: 'Hosted by Me', href: '/profile/hosted-by-me' },
                { label: 'Payments', href: '/profile/payments' },
                { label: 'Liked Posts', href: '/profile/liked-posts' },
              ].map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-muted transition-colors text-sm"
                >
                  <span className="text-foreground">{link.label}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                </Link>
              ))}
            </div>
          </div>

          {/* Reviews Section with Tabs */}
          <div className="md:col-span-2 bg-white border border-border rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-foreground">Reviews</h3>
              <Button
                onClick={() => setShowAddReview(true)}
                size="sm"
                className="bg-primary hover:bg-primary/90"
              >
                <Plus className="h-4 w-4 mr-1.5" />
                Add Review
              </Button>
            </div>

            <Tabs defaultValue="received" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="received">
                  Reviews I Received ({receivedReviews.length})
                </TabsTrigger>
                <TabsTrigger value="given">
                  Reviews I Gave ({givenReviews.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="received" className="space-y-4 mt-4">
                {receivedReviews.length === 0 ? (
                  <div className="text-center py-8">
                    <Star className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">No reviews received yet</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[400px] overflow-y-auto">
                    {receivedReviews.slice(0, 10).map((review) => renderReviewCard(review, false))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="given" className="space-y-4 mt-4">
                {givenReviews.length === 0 ? (
                  <div className="text-center py-8">
                    <Star className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">You haven't given any reviews yet</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[400px] overflow-y-auto">
                    {givenReviews.map((review) => renderReviewCard(review, true))}
                  </div>
                )}
              </TabsContent>
            </Tabs>

            {(receivedReviews.length > 10 || givenReviews.length > 10) && (
              <p className="text-xs text-muted-foreground text-center mt-4">
                Showing up to 10 reviews per page
              </p>
            )}
          </div>
        </div>

        {/* Verification */}
        <div className="mt-6 bg-primary/5 border border-primary/20 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="h-6 w-6 text-primary" />
            <h3 className="font-bold text-foreground">Verified Information</h3>
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            {['Email address', 'Phone number', 'Government ID', 'Profile photo'].map((item) => (
              <span key={item} className="flex items-center gap-1.5 text-foreground">
                <span className="w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                  <span className="text-white text-xs">✓</span>
                </span>
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      <Footer />

      {/* Add Review Dialog */}
      <AddReviewDialog open={showAddReview} onOpenChange={setShowAddReview} />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!reviewToDelete} onOpenChange={() => setReviewToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Review</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this review? This action cannot be undone. The recipient's average rating will be automatically recalculated.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteReview} className="bg-red-500 hover:bg-red-600">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}