'use client';

import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Search } from 'lucide-react';
import React, { useEffect, useRef } from 'react';
import { Button } from '../button';
import { useTableSearch } from '@/hooks/use-table-search';

interface DataTableSearchProps {
  searchKey: string;
}

export function DataTableSearch({
  searchKey,
  ...props
}: DataTableSearchProps & React.HTMLAttributes<HTMLInputElement>) {
  // Reference for input field
  const inputRef = useRef<HTMLInputElement>(null);
  const { setSearchQuery } = useTableSearch();
  // Shortcut to focus input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+K to focus
      if (e.ctrlKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSubmit: React.FormEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const search = formData.get('search')?.toString().trim() ?? '';

    setSearchQuery(search);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-72 items-center gap-2 rounded-full border border-input focus:ring-1 focus:ring-ring md:max-w-xl"
    >
      <div className="relative">
        <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 transform text-muted-foreground" />
        {/* {searchQuery && (
          <CircleX className="absolute right-4 top-1/2 size-4 -translate-y-1/2 transform text-muted-foreground" />
        )} */}
        <Input
          placeholder={`Search by ${searchKey}`}
          // placeholder={`Press Ctrl + K to Search`}
          // defaultValue={searchQuery ?? ''}
          ref={inputRef}
          name="search"
          className={cn(
            'w-full border-0 pb-1.5 pl-11 shadow-none focus-visible:ring-0 md:max-w-sm',
            props.className
          )}
          autoComplete="off"
        />
      </div>
      <Button
        type="submit"
        variant={'secondary'}
        size={'sm'}
        className="h-10 rounded-e-full px-5 font-bold"
      >
        Search
      </Button>
    </form>
  );
}
