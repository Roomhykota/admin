'use client';
import { DataTable } from '@/components/ui/table/data-table';
import { TenantRecords, Tenants } from '@/constants/data';
import { columns } from './columns';
import { TableHeading } from '@/components/ui/heading';
import { useTenantListTableFilters } from './use-tenant-table-filters';
import DataTableDateFilter from '@/components/ui/table/data-table-date-filter';
import { useAuthStore } from '@/store/userStore';

export default function TenantListTable({ data, totalData }: { data: TenantRecords[]; totalData: number }) {
  const { dateRange, setDateRange } = useTenantListTableFilters();
  // how do i find role of looged in user
  const { user } = useAuthStore();
  const role = user?.role;
  return (
    <>
      <div className="flex w-full flex-wrap items-center justify-between gap-4">
        <TableHeading title="Tenant Records" description={`You have total of ${totalData} tenant records `} />
        <div className="flex flex-col items-start justify-end gap-4 sm:flex-row sm:items-center max-lg:sm:gap-2">
          {/* <DataTableDateFilter
            filterKey="date"
            dateQuery={dateRange}
            setDateQuery={setDateRange}
          // /> */}
        </div>
      </div>
      <DataTable columns={columns} data={data} totalItems={totalData} className="h-fit md:h-fit" />
    </>
  );
}
