'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronDown, Search, Loader2 } from 'lucide-react';
import axiosInstance from '@/lib/axios';
import { cn } from '@/lib/utils';
import type { Properties } from '@/constants/data';

interface PropertyDropdownProps {
  onSelect: (property: Properties) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  searchPlaceholder?: string;
}

// Debounce hook
const useDebounce = (value: string, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
};

// Infinite scroll + API search
const usePropertyInfiniteSearch = (searchText: string) => {
  const [items, setItems] = useState<Properties[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const loadItems = useCallback(async (query: string, pageNum: number, reset = false) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axiosInstance.get('/admin/properties', {
        params: { page: pageNum, limit: 10, searchText: query || undefined }
      });
      const result: Properties[] = data?.data?.result || [];
      setItems((prev) => (reset ? result : [...prev, ...result]));
      setHasMore(result.length === 10);
      setPage(pageNum);
    } catch (err: any) {
      setError(err?.message || 'Error loading properties');
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial + on search change
  useEffect(() => {
    setItems([]);
    setPage(1);
    setHasMore(true);
    loadItems(searchText, 1, true);
  }, [searchText, loadItems]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      loadItems(searchText, page + 1, false);
    }
  }, [loading, hasMore, searchText, page, loadItems]);

  return { items, loading, hasMore, error, loadMore };
};

const PropertyDropdown = ({ onSelect, placeholder = 'Search and select properties...', disabled = false, className = '', searchPlaceholder = 'Search properties...' }: PropertyDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const debouncedSearch = useDebounce(searchQuery, 300);
  const { items, loading, hasMore, error, loadMore } = usePropertyInfiniteSearch(debouncedSearch);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Focus search input when opened
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  // Scroll handler for infinite load
  const onScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
      if (scrollHeight - scrollTop <= clientHeight + 5 && hasMore && !loading) {
        loadMore();
      }
    },
    [hasMore, loading, loadMore]
  );

  const handleSelect = (item: Properties) => {
    onSelect(item);
    setIsOpen(false);
    setSearchQuery('');
  };

  return (
    <div className="w-full">
      <div className={cn('relative w-full', className)} ref={dropdownRef}>
        <button
          type="button"
          onClick={() => !disabled && setIsOpen((prev) => !prev)}
          disabled={disabled}
          className={cn(
            'flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50'
          )}
        >
          <span className="text-muted-foreground">{placeholder}</span>
          <ChevronDown className={cn('h-4 w-4 text-muted-foreground transition-transform', isOpen && 'rotate-180')} />
        </button>

        {isOpen && (
          <div className="absolute z-50 mt-1 w-full rounded-md border border-border bg-popover shadow-lg">
            <div className="border-b border-border p-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-muted-foreground" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder={searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-md border border-border bg-background py-2 pl-9 pr-3 text-sm focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>

            <div className="max-h-60 overflow-auto" onScroll={onScroll}>
              {error ? (
                <div className="p-3 text-sm text-destructive">{error}</div>
              ) : items.length === 0 && !loading ? (
                <div className="p-3 text-sm text-muted-foreground">{debouncedSearch ? 'No properties found' : 'No properties available'}</div>
              ) : (
                <>
                  {items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item)}
                      className={cn(
                        'w-full border-b border-border px-3 py-2 text-left text-sm last:border-b-0 hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none'
                      )}
                    >
                      <div className="font-medium">{item.name}</div>
                      {item.address && <div className="mt-1 text-xs text-muted-foreground">{item.address}</div>}
                    </button>
                  ))}

                  {loading && (
                    <div className="flex items-center justify-center p-3 text-muted-foreground">
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading...
                    </div>
                  )}

                  {!loading && hasMore && items.length > 0 && <div className="p-2 text-center text-xs text-muted-foreground">Scroll down to load more</div>}

                  {!hasMore && items.length > 0 && <div className="border-t border-border p-2 text-center text-xs text-muted-foreground">End of results</div>}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PropertyDropdown;
