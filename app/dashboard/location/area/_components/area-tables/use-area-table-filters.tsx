'use client';

import { searchParams } from '@/lib/searchparams';
import { useQueryState } from 'nuqs';

export function useAreaTableFilters() {
  const [locType, setLocType] = useQueryState(
    'locationType',
    searchParams.locationType
      .withOptions({ shallow: false, throttleMs: 1000 })
      .withDefault('AREA')
  );

  return {
    locType,
    setLocType
  };
}
