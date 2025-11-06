'use client';
import PageContainer from '@/components/layout/page-container';
import TenantListTable from './tenant-list-table';
import { useGetTenants } from '@/api/user-query';
import { Loader2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { WithPermission } from '@/lib/permissions';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/store/userStore';
import { useEffect, useState } from 'react';

export default function TentantListPage() {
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

  const { data, isLoading, isFetching, isSuccess } = useGetTenants({
    ...filterObj
  });
  const { permissions: userPermissions } = useAuthStore((state) => state);
  const { push } = useRouter();

  return (
    <PageContainer scrollable>
      {isLoading || isFetching ? (
        <div className="flex h-full items-center justify-center">
          <Loader2 className="animate-spin" />
        </div>
      ) : (
        isSuccess && (
          <div className="space-y-5">
            <div className="flex flex-col items-start justify-between gap-3  md:flex-row ">
              {/* <Heading title="Tenants" description="Listing of all tenants list you are looking for" /> */}
              <WithPermission userPermissions={userPermissions} requiredPermission={'tenant.create'}>
                <Button className="gap-1.5 whitespace-nowrap font-semibold max-sm:w-full max-sm:rounded-full" onClick={() => push('/dashboard/tenants/create')}>
                  <Plus className="size-4" style={{ strokeWidth: '3px' }} />
                  Add Tenant
                </Button>
              </WithPermission>
            </div>
            <TenantListTable data={data.result} totalData={data.totalDocuments} />
          </div>
        )
      )}
    </PageContainer>
  );
}
