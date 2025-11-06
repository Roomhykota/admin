'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronDown, Search, Loader2, X } from 'lucide-react';
import { useController } from 'react-hook-form';
import { useLocationSearch } from '@/hooks/use-location-search';
import { cn } from '@/lib/utils';

interface Location {
  id: string;
  name: string;
  type: 'CITY' | 'AREA';
  state?: string;
  country?: string;
}

interface CityDropdownProps {
  name: string;
  control: any;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  searchPlaceholder?: string;
  onStateChange?: (state: string) => void;
  onClear?: () => void;
}

// Custom hook for debounced search
const useDebounce = (value: string, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// Custom hook for infinite scroll with API integration
const useInfiniteScroll = (searchQuery: string, type: 'CITY' | 'AREA') => {
  const [items, setItems] = useState<Location[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const { searchLocations } = useLocationSearch(type);

  const loadItems = useCallback(
    async (query: string, pageNum: number, reset = false) => {
      setLoading(true);
      setError(null);

      try {
        const response = await searchLocations(query, pageNum);

        setItems((prev) => (reset ? response.locations : [...prev, ...response.locations]));
        setHasMore(response.locations.length === 10);
        setPage(pageNum);
      } catch (err: any) {
        setError(err.message || 'Error loading cities');
      } finally {
        setLoading(false);
      }
    },
    [searchLocations]
  );

  // Reset and load first page when search query changes
  useEffect(() => {
    setItems([]);
    setPage(1);
    setHasMore(true);
    loadItems(searchQuery, 1, true);
  }, [searchQuery, loadItems]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      loadItems(searchQuery, page + 1, false);
    }
  }, [loading, hasMore, searchQuery, page, loadItems]);

  return { items, loading, hasMore, error, loadMore };
};

const CityDropdown = ({ name, control, placeholder = 'Select a city...', disabled = false, className = '', searchPlaceholder = 'Search cities...', onStateChange, onClear }: CityDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // React Hook Form integration
  const {
    field: { value, onChange, onBlur },
    fieldState: { error }
  } = useController({
    name,
    control
  });

  // Debounce search query
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Use infinite scroll hook
  const { items, loading, hasMore, error: apiError, loadMore } = useInfiniteScroll(debouncedSearchQuery, 'CITY');

  // Store selected item data separately to avoid issues with search
  const [selectedItemData, setSelectedItemData] = useState<Location | null>(null);

  // Find selected item by ID (value is now just the ID string)
  const selectedItem = selectedItemData || items.find((item) => item.id === value) || null;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
      const scrollPercentage = (scrollTop / (scrollHeight - clientHeight)) * 100;

      if (scrollPercentage > 80 && hasMore && !loading) {
        loadMore();
      }
    },
    [hasMore, loading, loadMore]
  );

  const handleSelect = (item: Location) => {
    onChange(item.id);
    setSelectedItemData(item); // Store the selected item data

    if (item.state && onStateChange) {
      // Convert state to title case and replace hyphens with spaces
      const formattedState = item.state
        .toLowerCase()
        .split('-')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');

      onStateChange(formattedState);
    }

    setIsOpen(false);
    setSearchQuery('');
    onBlur();
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    setSelectedItemData(null); // Clear the selected item data

    if (onClear) {
      onClear();
    }

    onBlur();
  };

  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  // Sync selected item data when value changes externally
  useEffect(() => {
    if (!value) {
      setSelectedItemData(null);
    } else if (!selectedItemData || selectedItemData.id !== value) {
      // Try to find the item in current items or keep existing data
      const foundItem = items.find((item) => item.id === value);
      if (foundItem) {
        setSelectedItemData(foundItem);
      }
    }
  }, [value, items, selectedItemData]);

  return (
    <div className="w-full">
      <div className={`relative w-full ${className}`} ref={dropdownRef}>
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={cn(
            'flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
            isOpen && 'ring-1 ring-ring',
            error && 'border-destructive focus:ring-destructive'
          )}
        >
          <span className={selectedItem ? 'text-foreground' : 'text-muted-foreground'}>{selectedItem ? selectedItem.name : placeholder}</span>
          <div className="flex items-center space-x-1">
            {selectedItem && !disabled && <X className="h-4 w-4 text-muted-foreground hover:text-foreground" onClick={handleClear} />}
            <ChevronDown className={cn('h-4 w-4 text-muted-foreground transition-transform', isOpen && 'rotate-180')} />
          </div>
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

            <div ref={listRef} className="max-h-60 overflow-auto" onScroll={handleScroll}>
              {apiError ? (
                <div className="p-3 text-sm text-destructive">Error loading cities: {apiError}</div>
              ) : items.length === 0 && !loading ? (
                <div className="p-3 text-sm text-muted-foreground">{debouncedSearchQuery ? 'No cities found' : 'No cities available'}</div>
              ) : (
                <>
                  {items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item)}
                      className={cn(
                        'w-full border-b border-border px-3 py-2 text-left text-sm last:border-b-0 hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none',
                        selectedItem?.id === item.id && 'bg-accent text-accent-foreground'
                      )}
                    >
                      <div className="font-medium">{item.name}</div>
                      {(item.state || item.country) && (
                        <div className="mt-1 text-xs text-muted-foreground">
                          {[
                            item.state
                              ? item.state
                                  .toLowerCase()
                                  .split('-')
                                  .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                                  .join(' ')
                              : null,
                            item.country
                          ]
                            .filter(Boolean)
                            .join(', ')}
                        </div>
                      )}
                    </button>
                  ))}

                  {loading && (
                    <div className="flex items-center justify-center p-3 text-muted-foreground">
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Loading more cities...
                    </div>
                  )}

                  {!loading && hasMore && items.length > 0 && <div className="p-2 text-center text-xs text-muted-foreground">Scroll down to load more cities</div>}

                  {!hasMore && items.length > 0 && <div className="border-t border-border p-2 text-center text-xs text-muted-foreground">No more cities to load</div>}
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {error && <p className="mt-1 text-sm text-destructive">{error.message}</p>}
    </div>
  );
};

export default CityDropdown;
