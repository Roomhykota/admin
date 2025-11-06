'use client';

import { DataTable } from '@/components/ui/table/data-table';
import { Location } from '@/constants/data';
import { columns } from './columns';
import { TableHeading } from '@/components/ui/heading';
import { DataTableSearch } from '@/components/ui/table/data-table-search';

export default function AreaTable({ data, totalData }: { data: Location[]; totalData: number }) {
  // const { searchQuery, setPage, setSearchQuery } = useUserTableFilters();
  return (
    <>
      <div className="flex w-full flex-wrap items-center justify-between gap-4">
        <TableHeading title="RoomHy Areas" description={`You have total of ${totalData} Areas`} />
        <div className="flex flex-col items-start justify-end gap-4 sm:flex-row sm:items-center">
          <DataTableSearch
            searchKey="Name"
            // searchQuery={searchQuery}
            // setPage={setPage}
            // setSearchQuery={setSearchQuery}
            // setPage={() => Promise.resolve(new URLSearchParams())} // Valid empty implementation
            // setSearchQuery={() => Promise.resolve(new URLSearchParams())}
            className="h-10 rounded-full"
          />
        </div>
      </div>
      <DataTable columns={columns} data={data} totalItems={totalData} className="h-fit md:h-fit" />
    </>
  );
}
