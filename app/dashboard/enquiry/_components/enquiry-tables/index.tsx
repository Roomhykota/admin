'use client';

import { DataTable } from '@/components/ui/table/data-table';
// import { DataTableSearch } from '@/components/ui/table/data-table-search';
import { columns } from './columns';
import { Enquiry } from '@/constants/data';
// import { useCategoryTableFilters } from './use-category-table-filters';

export default function EnquiryTable({
  data,
  totalData
}: {
  data: Enquiry[];
  totalData: number;
}) {
  // const { searchQuery, setPage, setSearchQuery } = useCategoryTableFilters();
  return (
    <div className="space-y-4 ">
      <div className="flex flex-wrap items-center gap-4">
        {/* <DataTableSearch
          searchKey="name"
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          setPage={setPage}
        /> */}
        {/* <DataTableFilterBox
          filterKey="gender"
          title="Gender"
          options={ROLE_OPTIONS}
          setFilterValue={setRoleFilter}
          filterValue={roleFilter}
        />
        <DataTableResetFilter
          isFilterActive={isAnyFilterActive}
          onReset={resetFilters}
        /> */}
      </div>
      <DataTable columns={columns} data={data} totalItems={totalData} />
    </div>
  );
}
