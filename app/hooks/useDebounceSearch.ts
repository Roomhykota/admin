import { useState, useEffect } from 'react';
import debounce from 'lodash/debounce';

export function useDebounceSearch<T>(
  searchFunction: (query: string) => Promise<T>,
  delay: number = 300
) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const debouncedSearch = debounce(async (searchQuery: string) => {
    if (!searchQuery) {
      setResults(null);
      return;
    }

    setIsLoading(true);
    try {
      const data = await searchFunction(searchQuery);
      setResults(data);
    } catch (error) {
    } finally {
      setIsLoading(false);
    }
  }, delay);

  useEffect(() => {
    debouncedSearch(query);
    return () => {
      debouncedSearch.cancel();
    };
  }, [query, debouncedSearch]);

  return { query, setQuery, results, isLoading };
}
