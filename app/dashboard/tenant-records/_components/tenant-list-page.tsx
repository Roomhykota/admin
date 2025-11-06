'use client';
import PageContainer from '@/components/layout/page-container';
import TenantListTable from './tenant-list-table';
import { useGetTenantRecords, useGetTenants } from '@/api/user-query';
import { Loader2 } from 'lucide-react';
import { usePagination } from '@/hooks/use-pagination';

export default function TentantListPage() {
  const { page, limit } = usePagination();
  const { data, isLoading, isFetching, isSuccess } = useGetTenantRecords({
    sortBy: 'createdAt',
    sortOrder: 'asc',
    page: page,
    limit: limit
  });

  return (
    <PageContainer scrollable>
      {isLoading || isFetching ? (
        <div className="flex h-full items-center justify-center">
          <Loader2 className="animate-spin" />
        </div>
      ) : (
        isSuccess && (
          <div className="space-y-5">
            <div className="flex flex-col items-start justify-between gap-3  md:flex-row ">{/* <Heading title="Tenants" description="Listing of all tenants list you are looking for" /> */}</div>
            <TenantListTable data={data.result} totalData={data.totalDocuments} />
          </div>
        )
      )}
    </PageContainer>
  );
}
