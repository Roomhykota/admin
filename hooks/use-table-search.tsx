'use client';

import { searchParams } from '@/lib/searchparams';
import { useQueryState } from 'nuqs';

export function useTableSearch() {
  const [searchQuery, setSearchQuery] = useQueryState(
    'search',
    searchParams.search
      .withOptions({ shallow: false, throttleMs: 1000 })
      .withDefault('')
  );

  return {
    searchQuery,
    setSearchQuery
  };
}
