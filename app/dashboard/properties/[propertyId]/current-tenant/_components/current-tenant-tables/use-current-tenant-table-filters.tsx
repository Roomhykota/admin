'use client';

import { searchParams } from '@/lib/searchparams';
import { useQueryState } from 'nuqs';
import { useCallback, useMemo } from 'react';

export function useCurrentTenantTableFilters() {
  const [searchQuery, setSearchQuery] = useQueryState('name', searchParams.name.withOptions({ shallow: false, throttleMs: 1000 }).withDefault(''));

  const [dateRange, setDateRange] = useQueryState('date', searchParams.dateRange.withOptions({ shallow: false, throttleMs: 1000 }).withDefault({ from: '', to: '' }));

  const [roleFilter, setRoleFilter] = useQueryState('roles', searchParams.roles.withOptions({ shallow: false }).withDefault(''));

  const resetFilters = useCallback(() => {
    setSearchQuery(null);
    setRoleFilter(null);
  }, [setSearchQuery, setRoleFilter]);

  const isAnyFilterActive = useMemo(() => {
    return !!searchQuery || !!roleFilter;
  }, [searchQuery, roleFilter]);

  return {
    searchQuery,
    setSearchQuery,
    roleFilter,
    setRoleFilter,
    resetFilters,
    isAnyFilterActive,
    dateRange,
    setDateRange
  };
}
