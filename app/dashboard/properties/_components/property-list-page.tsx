'use client';
import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import PropertyTable from './property-table';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useGetProperties } from '@/api/property-query';
import { Loader2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { WithPermission } from '@/lib/permissions';
import { useAuthStore } from '@/store/userStore';
// import { usePropertyTableFilters } from './property-table/use-property-table-filters';

export default function PropertyListPage() {
  // const { searchQuery, page, limit } = usePropertyTableFilters();
  const searchparams = useSearchParams();

  const [filterObj, setFilterObj] = useState<Record<string, any>>({}); // Make it a state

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

  const { data, isLoading, isFetching, isSuccess } = useGetProperties(filterObj);
  const { push } = useRouter();
  const { permissions } = useAuthStore((state) => state);
  return (
    <PageContainer scrollable>
      {isLoading || isFetching ? (
        <div className="flex h-full items-center justify-center">
          <Loader2 className="animate-spin" />
        </div>
      ) : (
        isSuccess && (
          <div className="space-y-5">
            <div className="flex flex-col items-start justify-between  md:flex-row">
              <Heading title="Properties" description="All properties that are listed on the roomhy are listed here." />

              <WithPermission userPermissions={permissions} requiredPermission={'property.read'}>
                <Button className="gap-1.5 whitespace-nowrap font-semibold max-sm:w-full max-sm:rounded-full" onClick={() => push('/dashboard/properties/create')}>
                  <Plus className="size-4" style={{ strokeWidth: '3px' }} />
                  Add Property
                </Button>
              </WithPermission>
            </div>
            <PropertyTable data={data.result} totalData={data?.totalDocuments} />
          </div>
        )
      )}
    </PageContainer>
  );
}
