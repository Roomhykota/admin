'use client';

import { DataTable } from '@/components/ui/table/data-table';
import { columns } from './columns';
import { TableHeading } from '@/components/ui/heading';
import { useState } from 'react';
import { Modal } from '@/components/ui/modal';
import PaymentForm from '../payment-form';

export default function CurrentTenantTable({ data, totalData }: { data: any[]; totalData: number }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Add Payment" description="">
        <PaymentForm onClose={() => setOpen(false)} />
      </Modal>
      <div className="flex w-full flex-wrap items-center justify-between gap-4">
        <TableHeading title="Tenants" description={`You have total of ${totalData ? totalData : 0} current tenants`} />
        <div className="flex flex-col items-start justify-end gap-4 sm:flex-row sm:items-center">
          {/* <DataTableSearch
            searchKey="Name"
            searchQuery={searchQuery}
            setPage={setPage}
            setSearchQuery={setSearchQuery}
            // setPage={() => Promise.resolve(new URLSearchParams())} // Valid empty implementation
            // setSearchQuery={() => Promise.resolve(new URLSearchParams())}
            className="h-10 rounded-full"
          /> */}
          {/* <DataTableDateFilter filterKey="date" dateQuery={dateRange} setDateQuery={setDateRange} /> */}
          {/* <Button className="gap-1.5 whitespace-nowrap font-semibold max-sm:w-full max-sm:rounded-full" onClick={() => setOpen(true)}>
            <Plus className="size-4" style={{ strokeWidth: '3px' }} />
            Add New
          </Button> */}
        </div>
      </div>
      <DataTable columns={columns} data={data} totalItems={totalData} className="h-fit md:h-fit" />
    </>
  );
}
