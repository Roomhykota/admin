'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Icons } from '@/components/icons';
import { Review } from '@/constants/data';
import { ReviewDetailModal } from '../review-detail-modal';
import { ReviewEditModal } from '../review-edit-modal';
import { DeleteReviewDialog } from '../delete-review-dialog';
import { MoreHorizontal } from 'lucide-react';

interface CellActionProps {
  data: Review;
  onReviewUpdated?: () => void;
  onReviewDeleted?: () => void;
}

export function CellAction({ data, onReviewUpdated, onReviewDeleted }: CellActionProps) {
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const handleView = () => {
    setShowDetailModal(true);
  };

  const handleEdit = () => {
    setShowEditModal(true);
  };

  const handleDelete = () => {
    setShowDeleteDialog(true);
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleView}>
            <Icons.eye className="mr-2 h-4 w-4" />
            View Details
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleEdit}>
            <Icons.pencil className="mr-2 h-4 w-4" />
            Edit Review
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleDelete} className="text-red-600">
            <Icons.trash className="mr-2 h-4 w-4" />
            Delete Review
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Modals */}
      <ReviewDetailModal review={data} open={showDetailModal} onOpenChange={setShowDetailModal} />

      <ReviewEditModal review={data} open={showEditModal} onOpenChange={setShowEditModal} onReviewUpdated={onReviewUpdated} />

      <DeleteReviewDialog review={data} open={showDeleteDialog} onOpenChange={setShowDeleteDialog} onReviewDeleted={onReviewDeleted} />
    </>
  );
}
