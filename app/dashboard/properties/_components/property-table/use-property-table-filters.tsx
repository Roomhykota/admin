'use client';

import { searchParams } from '@/lib/searchparams';
import { useQueryState } from 'nuqs';
import { useCallback, useMemo } from 'react';

export const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'disabled', label: 'Disabled' }
];

export function usePropertyTableFilters() {
  const [searchQuery, setSearchQuery] = useQueryState('name', searchParams.name.withOptions({ shallow: false, throttleMs: 1000 }).withDefault(''));

  const [status, setStatus] = useQueryState('status', searchParams.status.withOptions({ shallow: false }).withDefault('all'));

  const resetFilters = useCallback(() => {
    setSearchQuery(null);
    setStatus(null);
  }, [setSearchQuery, setStatus]);

  const isAnyFilterActive = useMemo(() => {
    return !!searchQuery || !!status;
  }, [searchQuery, status]);

  return {
    searchQuery,
    setSearchQuery,
    resetFilters,
    isAnyFilterActive,
    status,
    setStatus
  };
}
