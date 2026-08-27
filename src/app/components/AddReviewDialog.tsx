import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { useAuth } from '../contexts/AuthContext';
import { useReviews } from '../contexts/ReviewsContext';
import { Star, Hash } from 'lucide-react';
import { toast } from 'sonner';

interface AddReviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listingId?: string;
  onReviewAdded?: () => void;
}

export function AddReviewDialog({ open, onOpenChange, listingId: prefillId, onReviewAdded }: AddReviewDialogProps) {
  const { user } = useAuth();
  const { addReview } = useReviews();
  const [listingId, setListingId] = useState('');
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [description, setDescription] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);

  const effectiveListingId = prefillId ?? listingId;

  const handlePublish = async () => {
    if (!user || !effectiveListingId || rating === 0) {
      toast.error('Please complete all required fields');
      return;
    }

    if (!description.trim()) {
      toast.error('Please add a description');
      return;
    }

    try {
      setIsPublishing(true);
      await addReview({
        reviewerId: user.id,
        reviewerName: user.name,
        recipientId: '',
        recipientName: '',
        rating,
        description: description.trim(),
        paymentId: '',
        listingId: effectiveListingId.trim(),
      });

      toast.success('Review published successfully!');
      onReviewAdded?.();
      handleClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to publish review');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleClose = () => {
    setListingId('');
    setRating(0);
    setHoveredRating(0);
    setDescription('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle className="text-xl">Add Your Review</DialogTitle>
          <DialogDescription>
            Share your experience with the service provider. Only verified transactions can be reviewed.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs text-muted-foreground">From (You)</Label>
              <Input value={user?.name || ''} disabled className="mt-1.5 bg-muted/50" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Listing ID</Label>
              {prefillId ? (
                <div className="mt-1.5 flex items-center gap-2 px-3 py-2 bg-muted/50 border border-border rounded-md">
                  <Hash className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                  <span className="text-sm font-mono font-semibold text-foreground">{prefillId}</span>
                </div>
              ) : (
                <Input
                  value={listingId}
                  onChange={(e) => setListingId(e.target.value)}
                  placeholder="Enter listing id"
                  className="mt-1.5"
                />
              )}
            </div>
          </div>

          {/* Rating */}
          <div>
            <Label>
              Rating <span className="text-red-500">*</span>
            </Label>
            <div className="flex gap-2 mt-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  disabled={!effectiveListingId}
                  className="transition-transform hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Star
                    className={`h-8 w-8 ${
                      star <= (hoveredRating || rating)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
              {rating > 0 && (
                <span className="ml-2 text-sm text-muted-foreground self-center">
                  {rating} out of 5
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description">
              Description of your experience <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="description"
              placeholder="Share details about your experience..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={!effectiveListingId}
              className="mt-1.5 min-h-[100px]"
            />
            <p className="text-xs text-muted-foreground mt-1.5">
              {description.length}/500 characters
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-end">
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            onClick={handlePublish}
            disabled={isPublishing || !effectiveListingId || rating === 0 || !description.trim()}
            className="bg-primary hover:bg-primary/90"
          >
            {isPublishing ? 'Publishing...' : 'Publish Review'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
