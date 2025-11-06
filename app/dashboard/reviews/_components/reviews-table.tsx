'use client';

import { DataTable } from '@/components/ui/table/data-table';
import { Icons } from '@/components/icons';
import { createColumns } from './reviews-table/columns';
import { ReviewFilters as ReviewFiltersType } from '@/constants/data';
import { useGetReviews } from '@/api/review-query';

interface ReviewsTableProps {
  filters: ReviewFiltersType;
  onFiltersChange: (filters: Partial<ReviewFiltersType>) => void;
}

export function ReviewsTable({ filters, onFiltersChange }: ReviewsTableProps) {
  const { data, isLoading, error, refetch } = useGetReviews(filters);
  console.log('review data', data);
  const handleReviewUpdated = () => {
    refetch();
  };

  const handleReviewDeleted = () => {
    refetch();
  };

  const columns = createColumns({
    onReviewUpdated: handleReviewUpdated,
    onReviewDeleted: handleReviewDeleted
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex h-64 items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-primary"></div>
            <p className="text-muted-foreground">Loading reviews...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <div className="flex h-64 items-center justify-center">
          <div className="text-center">
            <Icons.alertCircle className="mx-auto mb-4 h-12 w-12 text-destructive" />
            <h3 className="mb-2 text-lg font-medium">Error loading reviews</h3>
            <p className="text-muted-foreground">{error.message}</p>
            <button onClick={() => refetch()} className="mt-4 rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90">
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!data || data.data.length === 0) {
    return (
      <div className="space-y-4">
        <div className="flex h-64 items-center justify-center">
          <div className="text-center">
            <Icons.star className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="mb-2 text-lg font-medium">No reviews found</h3>
            {/* <p className="text-muted-foreground">Try adjusting your search to see more results.</p> */}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <DataTable columns={columns} data={data.data} totalItems={data.pagination.totalPages} pageSizeOptions={[10, 25, 50, 100]} />
    </div>
  );
}
