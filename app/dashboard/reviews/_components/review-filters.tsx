'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Icons } from '@/components/icons';
import { ReviewFilters as ReviewFiltersType } from '@/constants/data';
import { format } from 'date-fns';
import { CalendarIcon, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useGetProperties } from '@/api/property-query';

interface ReviewFiltersProps {
  filters: ReviewFiltersType;
  onFiltersChange: (filters: Partial<ReviewFiltersType>) => void;
}

interface Property {
  id: string;
  name: string;
  address: string;
  thumbnail?: string;
}

const ratingOptions = [
  { label: '1 Star', value: 1 },
  { label: '2 Stars', value: 2 },
  { label: '3 Stars', value: 3 },
  { label: '4 Stars', value: 4 },
  { label: '5 Stars', value: 5 }
];

const sortOptions = [
  { label: 'Date Created', value: 'createdAt' },
  { label: 'Rating', value: 'rating' },
  { label: 'Tenant Name', value: 'tenant' },
  { label: 'Property Name', value: 'property' }
];

const limitOptions = [
  { label: '10 per page', value: 10 },
  { label: '25 per page', value: 25 },
  { label: '50 per page', value: 50 },
  { label: '100 per page', value: 100 }
];

export function ReviewFilters({ filters, onFiltersChange }: ReviewFiltersProps) {
  const [selectedRatings, setSelectedRatings] = useState<number[]>(filters.rating || []);

  const { data: properties, isLoading: loadingProperties } = useGetProperties();

  const handleRatingToggle = (rating: number) => {
    const newRatings = selectedRatings.includes(rating) ? selectedRatings.filter((r) => r !== rating) : [...selectedRatings, rating];

    setSelectedRatings(newRatings);
    onFiltersChange({ rating: newRatings.length > 0 ? newRatings : undefined });
  };

  const clearAllFilters = () => {
    setSelectedRatings([]);
    onFiltersChange({
      propertyId: undefined,
      tenantId: undefined,
      search: undefined,
      dateFrom: undefined,
      dateTo: undefined,
      rating: undefined
    });
  };

  const hasActiveFilters = filters.propertyId || filters.tenantId || filters.rating?.length || filters.dateFrom || filters.dateTo || filters.search;

  return (
    <div className="space-y-4">
      {/* Search and Basic Filters */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-2">
          <Label htmlFor="search">Search</Label>
          <Input id="search" placeholder="Search reviews, tenants, properties..." value={filters.search || ''} onChange={(e) => onFiltersChange({ search: e.target.value || undefined })} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="property">Property</Label>
          <Select value={filters.propertyId || ''} onValueChange={(value) => onFiltersChange({ propertyId: value || undefined })} disabled={loadingProperties}>
            <SelectTrigger>
              <SelectValue placeholder={loadingProperties ? 'Loading properties...' : 'Select property'} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Properties</SelectItem>
              {properties?.result?.map((property: Property) => (
                <SelectItem key={property.id} value={property.id}>
                  {property.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="sort">Sort By</Label>
          <Select value={filters.sortBy || 'createdAt'} onValueChange={(value) => onFiltersChange({ sortBy: value })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="limit">Items per page</Label>
          <Select value={filters.limit?.toString() || '10'} onValueChange={(value) => onFiltersChange({ limit: parseInt(value) })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {limitOptions.map((option) => (
                <SelectItem key={option.value} value={option.value.toString()}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Rating Filter */}
      <div className="space-y-2">
        <Label>Rating Filter</Label>
        <div className="flex flex-wrap gap-2">
          {ratingOptions.map((option) => (
            <Badge key={option.value} variant={selectedRatings.includes(option.value) ? 'default' : 'outline'} className="cursor-pointer" onClick={() => handleRatingToggle(option.value)}>
              {option.label}
            </Badge>
          ))}
        </div>
      </div>

      {/* Date Range Filter */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label>Date From</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={cn('w-full justify-start text-left font-normal', !filters.dateFrom && 'text-muted-foreground')}>
                <CalendarIcon className="mr-2 h-4 w-4" />
                {filters.dateFrom ? format(new Date(filters.dateFrom), 'PPP') : 'Pick a date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar mode="single" selected={filters.dateFrom ? new Date(filters.dateFrom) : undefined} onSelect={(date) => onFiltersChange({ dateFrom: date?.toISOString() })} initialFocus />
            </PopoverContent>
          </Popover>
        </div>

        <div className="space-y-2">
          <Label>Date To</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={cn('w-full justify-start text-left font-normal', !filters.dateTo && 'text-muted-foreground')}>
                <CalendarIcon className="mr-2 h-4 w-4" />
                {filters.dateTo ? format(new Date(filters.dateTo), 'PPP') : 'Pick a date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar mode="single" selected={filters.dateTo ? new Date(filters.dateTo) : undefined} onSelect={(date) => onFiltersChange({ dateTo: date?.toISOString() })} initialFocus />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Sort Order */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <Button variant={filters.sortOrder === 'asc' ? 'default' : 'outline'} size="sm" onClick={() => onFiltersChange({ sortOrder: 'asc' })}>
            <Icons.chevronLeft className="h-4 w-4" />
            Ascending
          </Button>
          <Button variant={filters.sortOrder === 'desc' ? 'default' : 'outline'} size="sm" onClick={() => onFiltersChange({ sortOrder: 'desc' })}>
            Descending
            <Icons.chevronRight className="h-4 w-4" />
          </Button>
        </div>

        {hasActiveFilters && (
          <Button variant="outline" size="sm" onClick={clearAllFilters}>
            <X className="mr-2 h-4 w-4" />
            Clear Filters
          </Button>
        )}
      </div>

      {/* Active Filter Chips */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2">
          {filters.search && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Search: {filters.search}
              <X className="h-3 w-3 cursor-pointer" onClick={() => onFiltersChange({ search: undefined })} />
            </Badge>
          )}
          {filters.propertyId && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Property: {properties?.result?.find((p: Property) => p.id === filters.propertyId)?.name || filters.propertyId}
              <X className="h-3 w-3 cursor-pointer" onClick={() => onFiltersChange({ propertyId: undefined })} />
            </Badge>
          )}
          {filters.rating?.map((rating) => (
            <Badge key={rating} variant="secondary" className="flex items-center gap-1">
              {rating} Star
              <X className="h-3 w-3 cursor-pointer" onClick={() => handleRatingToggle(rating)} />
            </Badge>
          ))}
          {filters.dateFrom && (
            <Badge variant="secondary" className="flex items-center gap-1">
              From: {format(new Date(filters.dateFrom), 'MMM dd, yyyy')}
              <X className="h-3 w-3 cursor-pointer" onClick={() => onFiltersChange({ dateFrom: undefined })} />
            </Badge>
          )}
          {filters.dateTo && (
            <Badge variant="secondary" className="flex items-center gap-1">
              To: {format(new Date(filters.dateTo), 'MMM dd, yyyy')}
              <X className="h-3 w-3 cursor-pointer" onClick={() => onFiltersChange({ dateTo: undefined })} />
            </Badge>
          )}
        </div>
      )}
    </div>
  );
}
