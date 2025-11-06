'use client';

import { searchParams } from '@/lib/searchparams';
import { useQueryState } from 'nuqs';
import { useCallback, useMemo } from 'react';

export const PAYMENT_STATUS_OPTIONS = [
  { value: 'PAID', label: 'Paid' },
  { value: 'DUE', label: 'Due' }
];

export const PAYMENT_MODE_OPTIONS = [
  { value: 'ONLINE', label: 'Online' },
  { value: 'CASH', label: 'Cash' }
];

export function usePaymentTableFilters() {
  const [searchQuery, setSearchQuery] = useQueryState('name', searchParams.name.withOptions({ shallow: false, throttleMs: 1000 }).withDefault(''));

  const [dateRange, setDateRange] = useQueryState('date', searchParams.dateRange.withOptions({ shallow: false, throttleMs: 1000 }).withDefault({ from: '', to: '' }));

  const [statusFilter, setStatusFilter] = useQueryState('status', searchParams.status.withOptions({ shallow: false }).withDefault(''));

  const [paymentModeFilter, setPaymentModeFilter] = useQueryState('paymentMode', searchParams.paymentMode.withOptions({ shallow: false }).withDefault(''));

  const [page, setPage] = useQueryState('page', searchParams.page.withDefault(1));

  const [limit, setLimit] = useQueryState('limit', searchParams.limit.withDefault(10));

  const resetFilters = useCallback(() => {
    setSearchQuery(null);
    setStatusFilter(null);
    setPaymentModeFilter(null);
    setDateRange({ from: '', to: '' });
    setPage(1);
  }, [setSearchQuery, setStatusFilter, setPaymentModeFilter, setDateRange, setPage]);

  const isAnyFilterActive = useMemo(() => {
    return !!searchQuery || !!statusFilter || !!paymentModeFilter || !!dateRange.from || !!dateRange.to;
  }, [searchQuery, statusFilter, paymentModeFilter, dateRange]);

  return {
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    paymentModeFilter,
    setPaymentModeFilter,
    page,
    setPage,
    limit,
    setLimit,
    resetFilters,
    isAnyFilterActive,
    dateRange,
    setDateRange
  };
}
