'use client';

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Review } from '@/constants/data';
import { toast } from 'sonner';
import { useDeleteReview } from '@/api/review-query';

interface DeleteReviewDialogProps {
  review: Review;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReviewDeleted?: () => void;
}

export function DeleteReviewDialog({ review, open, onOpenChange, onReviewDeleted }: DeleteReviewDialogProps) {
  const deleteReviewMutation = useDeleteReview();

  const handleDelete = async () => {
    try {
      await deleteReviewMutation.mutateAsync(review?.id);

      toast.success('Review deleted successfully');
      onOpenChange(false);
      onReviewDeleted?.();
    } catch (error) {
      console.error('Failed to delete review:', error);
      toast.error('Failed to delete review');
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Review</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete this review? This action cannot be undone.
            <br />
            <br />
            <strong>Review:</strong> {review?.review?.substring(0, 100)}...
            <br />
            <strong>Property:</strong> {review?.property?.name}
            <br />
            <strong>Tenant:</strong> {review?.tenant?.firstName} {review?.tenant?.lastName}
            <br />
            <strong>Rating:</strong> {review?.rating} stars
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleteReviewMutation.isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete} disabled={deleteReviewMutation.isPending} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
            {deleteReviewMutation.isPending ? 'Deleting...' : 'Delete Review'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
