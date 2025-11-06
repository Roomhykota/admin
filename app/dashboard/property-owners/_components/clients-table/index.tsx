'use client';

import { DataTable } from '@/components/ui/table/data-table';
import { Clients } from '@/constants/data';
import { columns } from './columns';
import { TableHeading } from '@/components/ui/heading';
import { DataTableSearch } from '@/components/ui/table/data-table-search';
// import { Button } from '@/components/ui/button';
// import { Plus } from 'lucide-react';
// import { useRouter } from 'next/navigation';
// import { useAuthStore } from '@/store/userStore';
// import { Permission, WithPermission } from '@/lib/permissions';
// import { useClientTableFilters } from './use-client-table-filters';

export default function ClientsTable({ data, totalData }: { data: Clients[]; totalData: number }) {
  // const { searchQuery, setPage, setSearchQuery } = useClientTableFilters();

  // const { push } = useRouter();
  // const { permissions: userPermissions } = useAuthStore();

  return (
    <>
      <div className="flex w-full flex-wrap items-center justify-between gap-4">
        <TableHeading title="Property Owner" description={`You have total of ${totalData} property owners`} />
        <div className="flex flex-col items-start justify-end gap-4 sm:flex-row sm:items-center">
          <DataTableSearch
            searchKey="Name"
            // searchQuery={searchQuery}
            // setPage={setPage}
            // setSearchQuery={setSearchQuery}
            // setSearchQuery={() => Promise.resolve(new URLSearchParams())}
            className="h-10 rounded-full"
          />
          {/* <WithPermission
            userPermissions={userPermissions}
            requiredPermission={'property-owner.create'}
          >
            <Button
              className="gap-1.5 whitespace-nowrap font-semibold max-sm:w-full max-sm:rounded-full"
              onClick={() => push('/dashboard/property-owners/create')}
            >
              <Plus className="size-4" style={{ strokeWidth: '3px' }} />
              Add Property Owner
            </Button>
          </WithPermission> */}
        </div>
      </div>
      <DataTable columns={columns} data={data} totalItems={totalData} className="h-fit md:h-fit" />
    </>
  );
}
