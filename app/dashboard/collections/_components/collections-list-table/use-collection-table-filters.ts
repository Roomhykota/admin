import { useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

export const useCollectionTableFilters = () => {
  const searchParams = useSearchParams();

  const searchQuery = searchParams.get('search') || '';
  const status = searchParams.get('status') || '';
  const sortBy = searchParams.get('sortBy') || 'createdAt';
  const sortOrder = (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc';

  const dateFrom = searchParams.get('dateFrom') || '';
  const dateTo = searchParams.get('dateTo') || '';

  const dateRange = dateFrom && dateTo ? { from: dateFrom, to: dateTo } : undefined;

  const setSearchQuery = useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams);
      if (value) {
        params.set('search', value);
      } else {
        params.delete('search');
      }
      window.history.pushState(null, '', `?${params.toString()}`);
    },
    [searchParams]
  );

  const setStatus = useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams);
      if (value) {
        params.set('status', value);
      } else {
        params.delete('status');
      }
      window.history.pushState(null, '', `?${params.toString()}`);
    },
    [searchParams]
  );

  const setSortBy = useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams);
      params.set('sortBy', value);
      window.history.pushState(null, '', `?${params.toString()}`);
    },
    [searchParams]
  );

  const setSortOrder = useCallback(
    (value: 'asc' | 'desc') => {
      const params = new URLSearchParams(searchParams);
      params.set('sortOrder', value);
      window.history.pushState(null, '', `?${params.toString()}`);
    },
    [searchParams]
  );

  const setDateRange = useCallback(
    (value: { from: string; to: string } | undefined) => {
      const params = new URLSearchParams(searchParams);
      if (value) {
        params.set('dateFrom', value.from);
        params.set('dateTo', value.to);
      } else {
        params.delete('dateFrom');
        params.delete('dateTo');
      }
      window.history.pushState(null, '', `?${params.toString()}`);
    },
    [searchParams]
  );

  return {
    searchQuery,
    status,
    sortBy,
    sortOrder,
    dateRange,
    setSearchQuery,
    setStatus,
    setSortBy,
    setSortOrder,
    setDateRange
  };
};
