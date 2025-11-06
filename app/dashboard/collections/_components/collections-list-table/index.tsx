'use client';
import { DataTable } from '@/components/ui/table/data-table';
import { Collection } from '@/constants/data';
import { columns } from './columns';
import { TableHeading } from '@/components/ui/heading';
import { useCollectionTableFilters } from './use-collection-table-filters';
import DataTableDateFilter from '@/components/ui/table/data-table-date-filter';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Filter } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function CollectionsListTable({ data, totalData }: { data: Collection[]; totalData: number }) {
  const { dateRange, setDateRange, searchQuery, setSearchQuery, status, setStatus, sortBy, setSortBy, sortOrder, setSortOrder } = useCollectionTableFilters();

  return (
    <>
      <div className="flex w-full flex-wrap items-center justify-between gap-4">
        <TableHeading title="Collections" description={`You have total of ${totalData} collections`} />
        <div className="flex flex-col items-start justify-end gap-4 sm:flex-row sm:items-center max-lg:sm:gap-2">
          {/* Search Input */}
          {/* <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search collections..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-[200px] pl-8" />
          </div> */}

          {/* Status Filter */}
          {/* <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Status</SelectItem>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="ARCHIVED">Archived</SelectItem>
              <SelectItem value="DRAFT">Draft</SelectItem>
            </SelectContent>
          </Select> */}

          {/* Sort By */}
          {/* <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="createdAt">Date Created</SelectItem>
              <SelectItem value="updatedAt">Date Modified</SelectItem>
              <SelectItem value="title">Title</SelectItem>
              <SelectItem value="properties">Property Count</SelectItem>
            </SelectContent>
          </Select> */}

          {/* Sort Order */}
          {/* <Select value={sortOrder} onValueChange={(value: 'asc' | 'desc') => setSortOrder(value)}>
            <SelectTrigger className="w-[100px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="desc">Desc</SelectItem>
              <SelectItem value="asc">Asc</SelectItem>
            </SelectContent>
          </Select> */}

          {/* <DataTableDateFilter filterKey="date" dateQuery={dateRange} setDateQuery={setDateRange} /> */}
        </div>
      </div>
      <DataTable columns={columns} data={data} totalItems={totalData} className="h-fit md:h-fit" />
    </>
  );
}
