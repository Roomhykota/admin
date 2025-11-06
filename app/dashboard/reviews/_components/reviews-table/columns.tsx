'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Review } from '@/constants/data';
import { format } from 'date-fns';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { StarRating } from './star-rating';
import { CellAction } from './cell-action';

interface ColumnsProps {
  onReviewUpdated?: () => void;
  onReviewDeleted?: () => void;
}

export const createColumns = ({ onReviewUpdated, onReviewDeleted }: ColumnsProps): ColumnDef<Review>[] => [
  {
    accessorKey: 'id',
    header: 'No.',
    cell: ({ row }) => {
      return <div className="font-mono text-sm text-muted-foreground">{row.index + 1}</div>;
    }
  },
  {
    accessorKey: 'tenant',
    header: 'Tenant',
    cell: ({ row }) => {
      const tenant = row.getValue('tenant') as Review['tenant'];
      console.log('tenant', tenant);
      return (
        <div className="flex items-center space-x-3">
          <Avatar className="h-8 w-8">
            <AvatarImage />
            <AvatarFallback>
              {tenant?.firstName.charAt(0).toUpperCase()}
              {tenant?.lastName.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="font-medium">
              {tenant?.firstName} {tenant?.lastName}
            </span>
            <span className="text-sm text-muted-foreground">{tenant?.email}</span>
          </div>
        </div>
      );
    }
  },
  {
    accessorKey: 'property',
    header: 'Property',
    cell: ({ row }) => {
      const property = row.getValue('property') as Review['property'];
      return (
        <div className="flex items-center space-x-3">
          <div className="flex flex-col">
            <span className="font-medium">{property?.name}</span>
            <span className="text-sm text-muted-foreground">{property?.address}</span>
          </div>
        </div>
      );
    }
  },
  {
    accessorKey: 'rating',
    header: 'Rating',
    cell: ({ row }) => {
      const rating = row.getValue('rating') as number;
      return <StarRating rating={rating} />;
    }
  },
  {
    accessorKey: 'review',
    header: 'Review',
    cell: ({ row }) => {
      const review = row.getValue('review') as string;

      return (
        <div className="max-w-md">
          <p className="text-sm">{review.length > 100 ? review.slice(0, 100) + '...' : review}</p>
          {review.length > 100 && <span className="text-xs text-muted-foreground">(Click to view details in three dots menu to the right)</span>}
        </div>
      );
    }
  },
  {
    accessorKey: 'createdAt',
    header: 'Date',
    cell: ({ row }) => {
      const date = row.getValue('createdAt') as string;
      return (
        <div className="flex flex-col">
          <span className="text-sm font-medium">{format(new Date(date), 'MMM dd, yyyy')}</span>
          <span className="text-xs text-muted-foreground">{format(new Date(date), 'HH:mm')}</span>
        </div>
      );
    }
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => <CellAction data={row.original} onReviewUpdated={onReviewUpdated} onReviewDeleted={onReviewDeleted} />
  }
];
