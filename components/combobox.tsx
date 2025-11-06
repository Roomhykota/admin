import React, { useState, useEffect, useRef } from 'react';
import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';
import { useInView } from 'react-intersection-observer';
import axiosInstance from '@/lib/axios';
import { useInfiniteQuery } from '@tanstack/react-query';

// Type definitions for TypeScript

interface ApiResponse {
  success: boolean;
  message: string;
  data: {
    totalDocuments: number;
    currentPage: number;
    totalPages: number;
    result: any[];
  };
  error: any;
}

interface SearchableComboboxProps {
  endpoint: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  emptyMessage?: string;
  itemsPerPage?: number;
  disabled?: boolean;
  name?: string;
  value?: string;
  searchField?: string; // Field to search on (default: 'name')
  renderItem?: (item: any) => React.ReactNode; // Custom render function for items
  getDisplayValue?: (item: any) => string; // Custom function to get display value
  queryParams?: Record<string, string>; // Additional query parameters
  boxFor?: string;
  defaultValue?: any;
}

export function SearchableCombobox({
  endpoint,
  onChange,
  placeholder = 'Search items...',
  emptyMessage = 'No items found.',
  itemsPerPage = 10,
  disabled = false,
  name,
  searchField = 'name',
  renderItem,
  getDisplayValue,
  queryParams = {},
  boxFor,
  defaultValue
}: SearchableComboboxProps) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(defaultValue?.id || '');
  const [displayValue, setDisplayValue] = useState(defaultValue?.name || '');
  const [inputValue, setInputValue] = useState('');
  const [debouncedValue, setDebouncedValue] = useState('');
  const debounceTimeout = useRef<NodeJS.Timeout>();
  // Set up intersection observer for infinite scrolling
  const { ref: loadMoreRef, inView } = useInView({
    threshold: 0.1
  });

  const fetchItems = async ({ pageParam = 1 }): Promise<ApiResponse> => {
    const searchQuery = debouncedValue
      ? JSON.stringify({ [searchField]: debouncedValue })
      : '';

    const response = await axiosInstance.get(`${endpoint}`, {
      params: {
        q: searchQuery,
        page: pageParam,
        limit: itemsPerPage,
        ...queryParams
      }
    });
    return response.data;
  };

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError
  } = useInfiniteQuery({
    queryKey: [debouncedValue, searchField, boxFor],
    queryFn: fetchItems,
    getNextPageParam: (lastPage) => {
      if (!lastPage.success) return undefined;
      return lastPage.data.currentPage < lastPage.data.totalPages
        ? lastPage.data.currentPage + 1
        : undefined;
    },
    initialPageParam: 1,
    refetchOnWindowFocus: false,
    enabled: open // Only fetch when dropdown is open
  });
  // Handle search input changes with debouncing
  const handleSearchChange = (value: string) => {
    setInputValue(value);

    // Clear any existing timeout
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    // Set a new timeout
    debounceTimeout.current = setTimeout(() => {
      setDebouncedValue(value);
    }, 300); // 300ms delay
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }
    };
  }, []);

  // Effect for infinite scrolling
  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleSelect = (item: any) => {
    setValue(item.id);
    setDisplayValue(getDisplayValue ? getDisplayValue(item) : item.name);
    setOpen(false);
    onChange?.(item.id);
  };
  // Get all items from the current data
  const allItems = data?.pages.flatMap((page) => page.data.result) ?? [];
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
          disabled={disabled}
        >
          {value ? displayValue : placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[--radix-popover-trigger-width] p-0"
        align="start"
        sideOffset={5}
      >
        <Command shouldFilter={false} className="w-full overflow-hidden">
          <CommandInput
            placeholder={placeholder}
            value={inputValue}
            onValueChange={handleSearchChange}
            className="h-9 w-full"
          />
          <CommandList className="max-h-[300px] w-full overflow-auto">
            <CommandEmpty>{emptyMessage}</CommandEmpty>
            <CommandGroup className="w-full">
              {allItems.map((item: any) => (
                <CommandItem
                  key={item.id}
                  value={item.id}
                  onSelect={() => handleSelect(item)}
                  className="w-full"
                >
                  {renderItem ? renderItem(item) : item.name}

                  <Check
                    className={cn(
                      'ml-auto h-4 w-4',
                      value === item.id ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                </CommandItem>
              ))}
              {(isLoading || isFetchingNextPage) && (
                <div className="flex w-full items-center justify-center py-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                </div>
              )}
              {isError && (
                <p className="w-full p-2 text-sm text-red-500">
                  Error loading items
                </p>
              )}
              {hasNextPage && <div ref={loadMoreRef} className="h-4 w-full" />}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export default SearchableCombobox;
