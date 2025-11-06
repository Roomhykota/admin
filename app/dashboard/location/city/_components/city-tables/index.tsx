'use client';

import { DataTable } from '@/components/ui/table/data-table';
import { Location } from '@/constants/data';
import { columns } from './columns';
import { TableHeading } from '@/components/ui/heading';
import { DataTableSearch } from '@/components/ui/table/data-table-search';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Modal } from '@/components/ui/modal';
import { WithPermission } from '@/lib/permissions';
import { useAuthStore } from '@/store/userStore';
import CityForm from '../city-form';

export default function CityTable({ data, totalData }: { data: Location[]; totalData: number }) {
  // const { searchQuery, setPage, setSearchQuery } = useUserTableFilters();
  const [open, setOpen] = useState(false);
  const { permissions: userPermissions } = useAuthStore();
  return (
    <>
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Create New City" description="">
        <CityForm onClose={() => setOpen(false)} />
      </Modal>
      <div className="flex w-full flex-wrap items-center justify-between gap-4">
        <TableHeading title="City" description={`You have total of ${totalData} Cities in RoomHy.`} />
        <div className="flex flex-col items-start justify-end gap-4 sm:flex-row sm:items-center">
          <DataTableSearch searchKey="Name" className="h-10 rounded-full" />
          <WithPermission userPermissions={userPermissions} requiredPermission={'location.create'}>
            <Button className="gap-1.5 whitespace-nowrap font-semibold max-sm:w-full max-sm:rounded-full" onClick={() => setOpen(true)}>
              <Plus className="size-4" style={{ strokeWidth: '3px' }} />
              Add City
            </Button>
          </WithPermission>
        </div>
      </div>
      <DataTable columns={columns} data={data} totalItems={totalData} className="h-fit md:h-fit" />
    </>
  );
}
