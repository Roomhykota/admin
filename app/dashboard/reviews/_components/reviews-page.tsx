'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ReviewsTable } from './reviews-table';

import { ReviewFilters as ReviewFiltersType } from '@/constants/data';
import { ReviewStats } from './review-stats';

export function ReviewsPage() {
  const [filters, setFilters] = useState<ReviewFiltersType>({
    page: 1,
    limit: 10,
    sortBy: 'createdAt',
    sortOrder: 'desc'
  });

  const handleFiltersChange = (newFilters: Partial<ReviewFiltersType>) => {
    setFilters((prev) => ({
      ...prev,
      ...newFilters,
      page: 1 // Reset to first page when filters change
    }));
  };

  return (
    <div className="space-y-6  ">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reviews Management</h1>
          <p className="text-muted-foreground">Monitor and manage all property reviews in the system</p>
        </div>
      </div>

      {/* Review Statistics */}
      {/* <ReviewStats /> */}

      {/* Filters */}
      {/* <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>
            Filter reviews by property, tenant, rating, and date range
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ReviewFilters filters={filters} onFiltersChange={handleFiltersChange} />
        </CardContent>
      </Card> */}

      {/* Reviews Table */}
      <div>
        <h1 className="text-2xl font-bold">Reviews</h1>
        <p className="mb-3 text-muted-foreground">View and manage all property reviews</p>

        <ReviewsTable filters={filters} onFiltersChange={handleFiltersChange} />
      </div>
    </div>
  );
}
