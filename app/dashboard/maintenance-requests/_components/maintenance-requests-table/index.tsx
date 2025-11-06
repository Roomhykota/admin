'use client';

import { DataTable } from '@/components/ui/table/data-table';
import { Maintenances } from '@/constants/data';
import { columns } from './columns';
import { TableHeading } from '@/components/ui/heading';
// import { DataTableSearch } from '@/components/ui/table/data-table-search';
import { useMaintenanceRequestsTableFilters } from './use-maintenance-table-filters';
import DataTableDateFilter from '@/components/ui/table/data-table-date-filter';

export default function MaintenanceRequestsTable({
  data,
  totalData
}: {
  data: Maintenances[];
  totalData: number;
}) {
  const { dateRange, setDateRange } = useMaintenanceRequestsTableFilters();

  return (
    <>
      <div className="flex w-full flex-wrap items-center justify-between gap-4">
        <TableHeading
          title="Maintenance Request"
          description={`You have total of ${totalData} maintenance requests`}
        />
        <div className="flex flex-col items-start justify-end gap-4 sm:flex-row sm:items-center max-lg:sm:gap-2">
          {/* <DataTableSearch
            searchKey="Name"
            searchQuery={searchQuery}
            setPage={setPage}
            setSearchQuery={setSearchQuery}
            className="h-10 rounded-full"
          /> */}
          <DataTableDateFilter
            filterKey="date"
            dateQuery={dateRange}
            setDateQuery={setDateRange}
          />
        </div>
      </div>
      <DataTable
        columns={columns}
        data={data}
        totalItems={totalData}
        className="h-fit md:h-fit"
      />
    </>
  );
}
