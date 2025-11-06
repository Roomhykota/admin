'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Location {
  id: string;
  name: string;
  type: 'CITY' | 'AREA';
  state?: string;
  country?: string;
}

interface LocationSearchProps {
  value?: Location | null;
  onValueChange: (location: Location | null) => void;
  placeholder?: string;
  type: 'CITY' | 'AREA';
  disabled?: boolean;
  className?: string;
  onSearch: (
    query: string,
    page: number
  ) => Promise<{
    locations: Location[];
    totalCount: number;
  }>;
}

export default function LocationSearch({ value, onValueChange, placeholder, type, disabled = false, className, onSearch }: LocationSearchProps) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const searchTimeoutRef = useRef<NodeJS.Timeout>();
  const observerRef = useRef<IntersectionObserver>();
  const lastElementRef = useRef<HTMLDivElement>(null);

  // Reset search query when popover opens/closes
  useEffect(() => {
    if (!open) {
      setSearchQuery('');
    }
  }, [open]);

  const searchLocations = useCallback(
    async (query: string, pageNum: number = 1, append: boolean = false) => {
      if (!query.trim() && pageNum === 1) {
        setLocations([]);
        setHasMore(false);
        return;
      }

      setLoading(true);
      try {
        const data = await onSearch(query.trim(), pageNum);

        if (append) {
          setLocations((prev) => [...prev, ...data.locations]);
        } else {
          setLocations(data.locations);
        }

        setHasMore(data.locations.length === 20 && pageNum * 20 < data.totalCount);
        setPage(pageNum);
      } catch (error) {
        setLocations([]);
        setHasMore(false);
      } finally {
        setLoading(false);
      }
    },
    [onSearch]
  );

  // Debounced search
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      setPage(1);
      searchLocations(searchQuery, 1, false);
    }, 300);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery, searchLocations]);

  // Intersection observer for infinite scroll
  useEffect(() => {
    if (loading || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          searchLocations(searchQuery, page + 1, true);
        }
      },
      { threshold: 0.1 }
    );

    if (lastElementRef.current) {
      observer.observe(lastElementRef.current);
    }

    observerRef.current = observer;

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [loading, hasMore, page, searchQuery, searchLocations]);

  const handleSelect = (location: Location) => {
    onValueChange(location);
    setOpen(false);
    setSearchQuery('');
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" role="combobox" aria-expanded={open} className={cn('w-full justify-between', !value && 'text-muted-foreground', className)} disabled={disabled}>
          {value ? (
            <div className="flex flex-col items-start">
              <span className="font-medium">{value.name}</span>
              {value.state && (
                <span className="text-xs text-muted-foreground">
                  {value.state}, {value.country || 'India'}
                </span>
              )}
            </div>
          ) : (
            placeholder || `Search ${type.toLowerCase()}...`
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <Command>
          <CommandInput placeholder={`Search ${type.toLowerCase()}...`} value={searchQuery} onValueChange={setSearchQuery} className="h-9" />
          <CommandList>
            <CommandEmpty>
              {loading ? (
                <div className="flex items-center justify-center py-6">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Searching...
                </div>
              ) : searchQuery ? (
                <div className="py-6 text-center text-sm text-muted-foreground">
                  No {type.toLowerCase()} found for &ldquo;{searchQuery}&rdquo;
                </div>
              ) : (
                <div className="py-6 text-center text-sm text-muted-foreground">Start typing to search {type.toLowerCase()}...</div>
              )}
            </CommandEmpty>
            <CommandGroup>
              <ScrollArea className="h-64">
                {locations.map((location, index) => (
                  <CommandItem
                    key={location.id}
                    value={location.name}
                    onSelect={() => handleSelect(location)}
                    className="cursor-pointer"
                    ref={index === locations.length - 1 ? lastElementRef : undefined}
                  >
                    <div className="flex flex-1 flex-col">
                      <span className="font-medium">{location.name}</span>
                      {location.state && (
                        <span className="text-xs text-muted-foreground">
                          {location.state}, {location.country || 'India'}
                        </span>
                      )}
                    </div>
                    <Check className={cn('ml-auto h-4 w-4', value?.id === location.id ? 'opacity-100' : 'opacity-0')} />
                  </CommandItem>
                ))}
                {loading && (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Loading more...
                  </div>
                )}
                {hasMore && !loading && <div className="py-2 text-center text-xs text-muted-foreground">Scroll for more results</div>}
              </ScrollArea>
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
