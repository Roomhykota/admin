'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Review } from '@/constants/data';
import { toast } from 'sonner';
import { useUpdateReview } from '@/api/review-query';

interface ReviewEditModalProps {
  review: Review;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReviewUpdated?: () => void;
}

export function ReviewEditModal({ review, open, onOpenChange, onReviewUpdated }: ReviewEditModalProps) {
  const [rating, setRating] = useState(review?.rating);
  const [reviewText, setReviewText] = useState(review?.review);

  const updateReviewMutation = useUpdateReview();

  const handleSave = async () => {
    if (!reviewText.trim()) {
      toast.error('Review text cannot be empty');
      return;
    }

    if (rating < 1 || rating > 5) {
      toast.error('Rating must be between 1 and 5');
      return;
    }

    try {
      await updateReviewMutation.mutateAsync({
        id: review.id,
        payload: { rating, review: reviewText }
      });

      toast.success('Review updated successfully');
      onOpenChange(false);
      onReviewUpdated?.();
    } catch (error) {
      console.error('Failed to update review:', error);
      toast.error('Failed to update review');
    }
  };

  const handleCancel = () => {
    setRating(review?.rating || 0);
    setReviewText(review?.review || '');
    onOpenChange(false);
  };

  const handleRatingClick = (clickedRating: number) => {
    setRating(clickedRating);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Review</DialogTitle>
          <DialogDescription>
            Update the review for {review?.property?.name} by {review?.tenant?.firstName} {review?.tenant?.lastName}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Rating */}
          <div className="space-y-2">
            <Label>Rating</Label>
            <div className="flex space-x-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => handleRatingClick(star)}
                  className={`text-2xl transition-colors ${star <= rating ? 'text-yellow-400' : 'text-gray-300'} hover:text-yellow-400`}
                >
                  ★
                </button>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">Click on a star to set the rating</p>
          </div>

          {/* Review Text */}
          <div className="space-y-2">
            <Label htmlFor="review">Review</Label>
            <Textarea id="review" value={reviewText} onChange={(e) => setReviewText(e.target.value)} placeholder="Enter the review text..." rows={4} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleCancel} disabled={updateReviewMutation.isPending}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={updateReviewMutation.isPending}>
            {updateReviewMutation.isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
