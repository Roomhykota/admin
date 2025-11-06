'use client';

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Icons } from '@/components/icons';
import { Review } from '@/constants/data';
import { format } from 'date-fns';
import { StarRating } from './reviews-table/star-rating';

interface ReviewDetailModalProps {
  review: Review;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ReviewDetailModal({ review, open, onOpenChange }: ReviewDetailModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[80vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Review Details</DialogTitle>
          <DialogDescription>Detailed information about this review</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Review ID and Date */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Badge variant="outline">#{review.id}</Badge>
              <Badge variant="secondary">{format(new Date(review?.createdAt), 'MMM dd, yyyy HH:mm')}</Badge>
            </div>
            <StarRating rating={review.rating} size="lg" showValue />
          </div>

          <Separator />

          {/* Tenant Information */}
          <div className="space-y-3">
            <h3 className="flex items-center text-lg font-semibold">
              <Icons.users className="mr-2 h-5 w-5" />
              Tenant Information
            </h3>
            <div className="flex items-center space-x-4 rounded-lg bg-muted/50 p-4">
              <Avatar className="h-12 w-12">
                <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${review?.tenant?.firstName}`} />
                <AvatarFallback>
                  {review?.tenant?.firstName.charAt(0)}
                  {review?.tenant?.lastName.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h4 className="font-medium">
                  {review?.tenant?.firstName} {review?.tenant?.lastName}
                </h4>
                <p className="text-sm text-muted-foreground">{review?.tenant?.email}</p>
                <p className="text-sm text-muted-foreground">{review?.tenant?.phone}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Property Information */}
          <div className="space-y-3">
            <h3 className="flex items-center text-lg font-semibold">
              <Icons.building2 className="mr-2 h-5 w-5" />
              Property Information
            </h3>
            <div className="flex items-center space-x-4 rounded-lg bg-muted/50 p-4">
              <Avatar className="h-12 w-12">
                <AvatarImage src={review?.property?.thumbnail} />
                <AvatarFallback>{review?.property?.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h4 className="font-medium">{review?.property?.name}</h4>
                <p className="text-sm text-muted-foreground">{review?.property?.address}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Review Content */}
          <div className="space-y-3">
            <h3 className="flex items-center text-lg font-semibold">
              <Icons.star className="mr-2 h-5 w-5" />
              Review Content
            </h3>
            <div className="rounded-lg bg-muted/50 p-4">
              <p className="whitespace-pre-wrap text-sm leading-relaxed">{review?.review}</p>
            </div>
          </div>

          <Separator />

          {/* Review Metadata */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold">Review Metadata</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-muted-foreground">Created:</span>
                <p>{format(new Date(review?.createdAt), 'PPP p')}</p>
              </div>
              <div>
                <span className="font-medium text-muted-foreground">Last Updated:</span>
                <p>{format(new Date(review?.updatedAt), 'PPP p')}</p>
              </div>
              {/* <div>
                <span className="font-medium text-muted-foreground">Tenant ID:</span>
                <p className="font-mono">{review.tenantId}</p>
              </div>
              <div>
                <span className="font-medium text-muted-foreground">Property ID:</span>
                <p className="font-mono">{review.propertyId}</p>
              </div> */}
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-2 pt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
