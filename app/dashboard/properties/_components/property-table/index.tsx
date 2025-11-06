'use client';

import { DataTable } from '@/components/ui/table/data-table';
import { Properties } from '@/constants/data';
import { columns } from './columns';
import { TableHeading } from '@/components/ui/heading';
import { DataTableSearch } from '@/components/ui/table/data-table-search';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { usePropertyTableFilters } from './use-property-table-filters';
import { STATUS_OPTIONS } from './use-property-table-filters';
const statusOptions = STATUS_OPTIONS.map((option) => ({
  value: option.value,
  label: option.label
}));

export default function PropertyTable({ data, totalData }: { data: Properties[]; totalData: number }) {
  const { status, setStatus } = usePropertyTableFilters();

  const handleStatusChange = (value: string) => {
    setStatus(value);
  };

  return (
    <>
      <div className="flex w-full flex-wrap items-center justify-between gap-4">
        <TableHeading title="Property" description={`You have total of ${totalData} properties`} />
        <div className="flex flex-col items-start justify-end gap-4 sm:flex-row sm:items-center max-lg:sm:gap-2">
          <DataTableSearch
            searchKey="Name"
            // searchQuery={searchQuery}
            // setPage={setPage}
            // setSearchQuery={setSearchQuery}
            className="h-10 rounded-full"
            // setSearchQuery={() => Promise.resolve(new URLSearchParams())}
          />

          {/* here  i want a filteration dropdown for the status of the property */}
          <Select value={status} onValueChange={handleStatusChange}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Select a status" />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <DataTable columns={columns} data={data} totalItems={totalData} className="h-fit md:h-fit" />
    </>
  );
}
