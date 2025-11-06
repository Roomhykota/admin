'use client';

import { DataTable } from '@/components/ui/table/data-table';
// import { DataTableSearch } from '@/components/ui/table/data-table-search';
import { Transaction } from '@/constants/data';
import { columns } from './columns';
import { Modal } from '@/components/ui/modal';
import PaymentForm from '@/app/dashboard/payments/_components/payment-form';
import { useState } from 'react';
import { TableHeading } from '@/components/ui/heading';
import DataTableDateFilter from '@/components/ui/table/data-table-date-filter';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { usePaymentTableFilters } from '@/app/dashboard/payments/_components/payment-tables/use-finance-table-filters';
import { WithPermission } from '@/lib/permissions';
import { useAuthStore } from '@/store/userStore';

export default function TransactionTable({ data, totalData }: { data: Transaction[]; totalData: number }) {
  const { dateRange, setDateRange } = usePaymentTableFilters();
  const [open, setOpen] = useState(false);
  const { permissions: userPermissions } = useAuthStore();
  return (
    <>
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Add Transaction" description="">
        <PaymentForm onClose={() => setOpen(false)} />
      </Modal>
      <div className="space-y-4 ">
        <div className="flex w-full flex-wrap items-center justify-between gap-4">
          <TableHeading title="Transaction List" description={`There are a total of ${totalData} transaction entries, sourced from the payment gateway only.`} />
          <div className="flex flex-col items-start justify-end gap-4 sm:flex-row sm:items-center">
            <DataTableDateFilter filterKey="date" dateQuery={dateRange} setDateQuery={setDateRange} />
            <WithPermission userPermissions={userPermissions} requiredPermission={'transaction.create'}>
              <Button className="gap-1.5 whitespace-nowrap font-semibold max-sm:w-full max-sm:rounded-full" onClick={() => setOpen(true)}>
                <Plus className="size-4" style={{ strokeWidth: '3px' }} />
                Add New
              </Button>
            </WithPermission>
          </div>
        </div>
        <DataTable columns={columns} data={data} totalItems={totalData} />
      </div>
    </>
  );
}
