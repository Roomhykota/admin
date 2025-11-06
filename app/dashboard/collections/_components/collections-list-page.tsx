'use client';
import PageContainer from '@/components/layout/page-container';
import CollectionsListTable from './collections-list-table';
import { useGetCollections, useGetCollectionStats } from '@/api/collection-query';
import { Loader2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { WithPermission } from '@/lib/permissions';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/userStore';
import { usePagination } from '@/hooks/use-pagination';
import { useCollectionTableFilters } from './collections-list-table/use-collection-table-filters';
import { CollectionFilters } from '@/constants/data';

export default function CollectionsListPage() {
  const { page, limit } = usePagination();
  const { searchQuery, status, sortBy, sortOrder, dateRange } = useCollectionTableFilters();
  const { permissions: userPermissions } = useAuthStore((state) => state);
  const { push } = useRouter();

  const filters: CollectionFilters = {
    page,
    limit,
    search: searchQuery,
    status,
    sortBy,
    sortOrder,
    dateFrom: dateRange?.from,
    dateTo: dateRange?.to
  };

  const { data, isLoading, isFetching, isSuccess, error } = useGetCollections(filters);
  // const { data: stats, isLoading: statsLoading } = useGetCollectionStats();

  // Debug: Log the data structure

  return (
    <PageContainer scrollable>
      {isLoading || isFetching ? (
        <div className="flex h-full items-center justify-center">
          <Loader2 className="animate-spin" />
        </div>
      ) : error ? (
        <div className="flex h-full items-center justify-center">
          <div className="text-center">
            <p className="text-red-500">Error loading collections</p>
            <p className="text-sm text-muted-foreground">{error?.message}</p>
          </div>
        </div>
      ) : (
        isSuccess && (
          <div className="space-y-5">
            <div className="flex flex-col items-start justify-between gap-3 md:flex-row">
              <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-bold tracking-tight">Collections</h1>
                <p className="text-muted-foreground">Manage and organize your property collections</p>
              </div>
              <WithPermission userPermissions={userPermissions} requiredPermission={'collection.create'}>
                <Button className="gap-1.5 whitespace-nowrap font-semibold max-sm:w-full max-sm:rounded-full" onClick={() => push('/dashboard/collections/create')}>
                  <Plus className="size-4" style={{ strokeWidth: '3px' }} />
                  Create Collection
                </Button>
              </WithPermission>
            </div>

            {/* Statistics Cards */}
            {/* {!statsLoading && stats && (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-lg border bg-card p-4">
                  <div className="flex items-center space-x-2">
                    <div className="text-2xl font-bold">{stats.data?.totalCollections || 0}</div>
                  </div>
                  <p className="text-xs text-muted-foreground">Total Collections</p>
                </div>
                <div className="rounded-lg border bg-card p-4">
                  <div className="flex items-center space-x-2">
                    <div className="text-2xl font-bold">{stats.data?.activeCollections || 0}</div>
                  </div>
                  <p className="text-xs text-muted-foreground">Active Collections</p>
                </div>
                <div className="rounded-lg border bg-card p-4">
                  <div className="flex items-center space-x-2">
                    <div className="text-2xl font-bold">{stats.data?.totalProperties || 0}</div>
                  </div>
                  <p className="text-xs text-muted-foreground">Total Properties</p>
                </div>
                <div className="rounded-lg border bg-card p-4">
                  <div className="flex items-center space-x-2">
                    <div className="text-2xl font-bold">{stats.data?.thisMonthCollections || 0}</div>
                  </div>
                  <p className="text-xs text-muted-foreground">This Month</p>
                </div>
              </div>
            )} */}

            <CollectionsListTable data={data?.data?.data || []} totalData={data?.data?.totalResults || 0} />
          </div>
        )
      )}
    </PageContainer>
  );
}
