'use client';
import PageContainer from '@/components/layout/page-container';
// import { Heading } from '@/components/ui/heading';
import ClientsTable from './clients-table';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useGetPropertyOwners } from '@/api/property-owner-query';
import { Loader2 } from 'lucide-react';

export default function ViewClientsPage() {
  const searchparams = useSearchParams();

  const [filterObj, setFilterObj] = useState<Record<string, any>>({}); // Made filter as a state so that it can be updated

  // You can update the filter here dynamically
  useEffect(() => {
    setFilterObj((prev) => ({
      ...prev,
      searchText: searchparams.get('search') || '',
      sortBy: searchparams.get('sortBy') || 'createdAt',
      sortOrder: searchparams.get('sortOrder') || 'asc',
      page: searchparams.get('page') || 1,
      limit: searchparams.get('limit') || 10
    }));
  }, [searchparams]); // Run whenever searchparams change

  const { data, isLoading, isFetching, isSuccess } = useGetPropertyOwners(filterObj);
  return (
    <PageContainer scrollable>
      {isLoading || isFetching ? (
        <div className="flex h-full items-center justify-center">
          <Loader2 className="animate-spin" />
        </div>
      ) : (
        isSuccess && (
          <div className="space-y-5">
            {/* <Heading
                title="Property Owners"
                description="Listing of all the property owners"
              /> */}

            <ClientsTable data={data.result} totalData={data.totalDocuments} />
          </div>
        )
      )}
    </PageContainer>
  );
}
