'use client';

import { searchParams } from '@/lib/searchparams';
import { useQueryState } from 'nuqs';

export const ROLE_OPTIONS = [
  { value: 'USER', label: 'User' },
  { value: 'BUSINESS_OWNER', label: 'Business Owner' }
];

export function useCityTableFilters() {
  const [locType, setLocType] = useQueryState(
    'locationType',
    searchParams.locationType
      .withOptions({ shallow: false, throttleMs: 1000 })
      .withDefault('CITY')
  );

  // const [roleFilter, setRoleFilter] = useQueryState(
  //   'roles',
  //   searchParams.roles.withOptions({ shallow: false }).withDefault('')
  // );

  // const resetFilters = useCallback(() => {
  //   // setSearchQuery(null);
  //   setRoleFilter(null);

  //   setPage(1);
  // }, [setSearchQuery, setRoleFilter, setPage]);

  // const isAnyFilterActive = useMemo(() => {
  //   return !!searchQuery || !!roleFilter;
  // }, [searchQuery, roleFilter]);

  return {
    locType,
    setLocType
  };
}
