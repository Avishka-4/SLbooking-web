import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { useAuth } from '../contexts/AuthContext';
import { useReviews } from '../contexts/ReviewsContext';
import { Star, CheckCircle2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface AddReviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddReviewDialog({ open, onOpenChange }: AddReviewDialogProps) {
  const { user } = useAuth();
  const { addReview, canUserReview, getVerifiedTransactions } = useReviews();
  const [paymentId, setPaymentId] = useState('');
  const [selectedTransaction, setSelectedTransaction] = useState<any>(null);
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [description, setDescription] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  const verifiedTransactions = user ? getVerifiedTransactions(user.id) : [];

  const handleVerify = () => {
    if (!user) return;

    setIsVerifying(true);
    // Simulate verification delay
    setTimeout(() => {
      const transaction = verifiedTransactions.find((t) => t.paymentId === paymentId);
      
      if (transaction && canUserReview(user.id, paymentId)) {
        setSelectedTransaction(transaction);
        setIsVerified(true);
        toast.success('Payment ID verified successfully!');
      } else if (transaction && !canUserReview(user.id, paymentId)) {
        toast.error('You have already reviewed this transaction');
        setIsVerified(false);
      } else {
        toast.error('Invalid Payment ID or transaction not found');
        setIsVerified(false);
      }
      setIsVerifying(false);
    }, 1000);
  };

  const handlePublish = () => {
    if (!user || !selectedTransaction || !isVerified || rating === 0) {
      toast.error('Please complete all required fields');
      return;
    }

    if (!description.trim()) {
      toast.error('Please add a description');
      return;
    }

    addReview({
      reviewerId: user.id,
      reviewerName: user.name,
      recipientId: selectedTransaction.sellerId,
      recipientName: selectedTransaction.sellerName,
      rating,
      description: description.trim(),
      paymentId,
      listingId: selectedTransaction.listingId,
    });

    toast.success('Review published successfully!');
    handleClose();
  };

  const handleClose = () => {
    setPaymentId('');
    setSelectedTransaction(null);
    setRating(0);
    setHoveredRating(0);
    setDescription('');
    setIsVerified(false);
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
          {/* Auto-filled fields */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs text-muted-foreground">From (You)</Label>
              <Input value={user?.name || ''} disabled className="mt-1.5 bg-muted/50" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">To (Service Provider)</Label>
              <Input
                value={selectedTransaction?.sellerName || 'Will auto-fill after verification'}
                disabled
                className="mt-1.5 bg-muted/50"
              />
            </div>
          </div>

          {/* Payment ID Selection */}
          <div>
            <Label htmlFor="payment-id">
              Payment ID related to transaction <span className="text-red-500">*</span>
            </Label>
            <div className="flex gap-2 mt-1.5">
              <Select value={paymentId} onValueChange={(value) => {
                setPaymentId(value);
                setIsVerified(false);
                setSelectedTransaction(null);
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a transaction" />
                </SelectTrigger>
                <SelectContent>
                  {verifiedTransactions.map((transaction) => (
                    <SelectItem key={transaction.id} value={transaction.paymentId}>
                      {transaction.paymentId} - {transaction.listingTitle} (LKR {transaction.amount})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleVerify}
                disabled={!paymentId || isVerifying || isVerified}
                className={isVerified ? 'border-green-500 bg-green-50' : ''}
              >
                {isVerifying ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                ) : isVerified ? (
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                ) : (
                  <AlertCircle className="h-4 w-4" />
                )}
              </Button>
            </div>
            {isVerified && (
              <p className="text-xs text-green-600 mt-1.5 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" />
                Transaction verified - {selectedTransaction?.listingTitle}
              </p>
            )}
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
                  disabled={!isVerified}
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
              disabled={!isVerified}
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
            disabled={!isVerified || rating === 0 || !description.trim()}
            className="bg-primary hover:bg-primary/90"
          >
            Publish Review
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
