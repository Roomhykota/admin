'use client';

import { DataTable } from '@/components/ui/table/data-table';
import { columns } from './columns';
import { TableHeading } from '@/components/ui/heading';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Modal } from '@/components/ui/modal';
import PaymentForm from '../payment-form';
import { Finances } from '@/constants/data';
import DataTableDateFilter from '@/components/ui/table/data-table-date-filter';
import { usePaymentTableFilters, PAYMENT_STATUS_OPTIONS, PAYMENT_MODE_OPTIONS } from './use-finance-table-filters';
import { WithPermission } from '@/lib/permissions';
import { useAuthStore } from '@/store/userStore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function PaymentTable({ data, totalData }: { data: Finances[]; totalData: number }) {
  const { dateRange, setDateRange, statusFilter, setStatusFilter, paymentModeFilter, setPaymentModeFilter } = usePaymentTableFilters();
  const [open, setOpen] = useState(false);
  const { permissions } = useAuthStore();

  const handleStatusChange = (value: string) => {
    setStatusFilter(value || null);
  };

  const handlePaymentModeChange = (value: string) => {
    setPaymentModeFilter(value || null);
  };

  return (
    <>
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Add Payment" description="">
        <PaymentForm onClose={() => setOpen(false)} />
      </Modal>
      <div className="flex w-full flex-wrap items-center justify-between gap-4">
        <TableHeading title="Collection List" description={`You have total of ${totalData} payment collection entries`} />
        <div className="flex flex-col items-start justify-end gap-4 sm:flex-row sm:items-center">
          <DataTableDateFilter filterKey="date" dateQuery={dateRange} setDateQuery={setDateRange} />

          {/* Payment Status Filter */}
          <Select value={statusFilter || ''} onValueChange={handleStatusChange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Payment Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Status</SelectItem>
              {PAYMENT_STATUS_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Payment Mode Filter */}
          <Select value={paymentModeFilter || ''} onValueChange={handlePaymentModeChange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Payment Mode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Modes</SelectItem>
              {PAYMENT_MODE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <WithPermission userPermissions={permissions} requiredPermission={'payment.create'}>
            <Button className="gap-1.5 whitespace-nowrap font-semibold max-sm:w-full max-sm:rounded-full" onClick={() => setOpen(true)}>
              <Plus className="size-4" style={{ strokeWidth: '3px' }} />
              Add New
            </Button>
          </WithPermission>
        </div>
      </div>
      <DataTable columns={columns} data={data} totalItems={totalData} className="h-fit md:h-fit" />
    </>
  );
}
