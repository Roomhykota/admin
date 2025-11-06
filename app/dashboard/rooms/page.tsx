'use client';

import { RoomCard } from '@/components/room/room-card';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { useEffect, useState, Suspense, useCallback, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { RoomForm } from '@/components/room/room-form';
import { Room } from '@/types/room';
import { AlertModal } from '@/components/modal/alert-modal';
import { useDeleteRoom, useUnassignRoom } from '@/api/room-query';
import { toast } from 'sonner';
import { RoomAssignmentForm } from '@/components/room/room-assignment-form';
import { useGetTenants } from '@/api/user-query';
import { useController } from 'react-hook-form';
import { Loader2, ChevronDown, Search, X } from 'lucide-react';
import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { usePagination } from '@/hooks/use-pagination';
import { useGetProperties } from '@/api/property-query';
import { useGetRooms } from '@/api/room-query';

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
const useInfiniteScroll = (searchQuery: string) => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);

  // Call useGetTenants at the top level of the hook
  const { data, isLoading, isError, refetch } = useGetTenants({
    sortBy: 'createdAt',
    sortOrder: 'asc',
    page,
    limit: 10,
    search: searchQuery || ''
  });

  const loadItems = useCallback(
    async (query: string, pageNum: number, reset = false) => {
      setLoading(true);
      setError(null);

      try {
        // Trigger a refetch with new parameters
        const result = await refetch();

        if (result.data?.result) {
          setItems((prev) => (reset ? result.data.result : [...prev, ...result.data.result]));
          setHasMore(result.data.result.length === 10);
          setPage(pageNum);
        }
      } catch (err: any) {
        setError(err.message || 'Error loading tenants');
      } finally {
        setLoading(false);
      }
    },
    [refetch]
  );

  // Effect to handle initial data loading and search changes
  useEffect(() => {
    if (data?.result) {
      setItems((prev) => (page === 1 ? data.result : [...prev, ...data.result]));
      setHasMore(data.result.length === 10);
      setLoading(false);
      setError(null);
    }
    if (isError) {
      setError('Error loading tenants');
      setLoading(false);
    }
  }, [data, isError, page]);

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

  return { items, loading: isLoading || loading, hasMore, error, loadMore };
};

// TenantDropdown Component
const TenantDropdown = ({
  value,
  onChange,
  placeholder = 'Select a tenant...',
  disabled = false,
  className = '',
  searchPlaceholder = 'Search tenants...'
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  searchPlaceholder?: string;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Debounce search query
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Use infinite scroll hook
  const { items, loading, hasMore, error: apiError, loadMore } = useInfiniteScroll(debouncedSearchQuery);

  // Store selected item data separately to avoid issues with search
  const [selectedItemData, setSelectedItemData] = useState<any | null>(null);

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

  const handleSelect = (item: any) => {
    onChange(item.id);
    setSelectedItemData(item); // Store the selected item data
    setIsOpen(false);
    setSearchQuery('');
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    setSelectedItemData(null); // Clear the selected item data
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
          className={`flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
            isOpen ? 'ring-1 ring-ring' : ''
          }`}
        >
          <span className={selectedItem ? 'text-foreground' : 'text-muted-foreground'}>{selectedItem ? `${selectedItem.firstName} ${selectedItem.lastName}` : placeholder}</span>
          <div className="flex items-center space-x-1">
            {selectedItem && !disabled && <X className="h-4 w-4 text-muted-foreground hover:text-foreground" onClick={handleClear} />}
            <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${isOpen ? 'rotate-180' : ''}`} />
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
                <div className="p-3 text-sm text-destructive">Error loading tenants: {apiError}</div>
              ) : items.length === 0 && !loading ? (
                <div className="p-3 text-sm text-muted-foreground">{debouncedSearchQuery ? 'No tenants found' : 'No tenants available'}</div>
              ) : (
                <>
                  {items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item)}
                      className={`w-full border-b border-border px-3 py-2 text-left text-sm last:border-b-0 hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none ${
                        selectedItem?.id === item.id ? 'bg-accent text-accent-foreground' : ''
                      }`}
                    >
                      <div className="font-medium">
                        {item.firstName} {item.lastName}
                      </div>
                      {item.email && <div className="mt-1 text-xs text-muted-foreground">{item.email}</div>}
                    </button>
                  ))}

                  {loading && (
                    <div className="flex items-center justify-center p-3 text-muted-foreground">
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Loading more tenants...
                    </div>
                  )}

                  {!loading && hasMore && items.length > 0 && <div className="p-2 text-center text-xs text-muted-foreground">Scroll down to load more tenants</div>}

                  {!hasMore && items.length > 0 && <div className="border-t border-border p-2 text-center text-xs text-muted-foreground">No more tenants to load</div>}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

function RoomsPageContent() {
  const router = useRouter();
  const { page, limit } = usePagination();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isUnassignOpen, setIsUnassignOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [selectedTenantId, setSelectedTenantId] = useState<string>('');
  const [selectedRoomIdForUnassign, setSelectedRoomIdForUnassign] = useState<string>('');
  const [selectedTenantRoomIdForUnassign, setSelectedTenantRoomIdForUnassign] = useState<string>('');
  const [propertyId, setPropertyId] = useState<string>('');

  const { data: properties, isLoading } = useGetProperties();
  useEffect(() => {
    if (properties?.result[0]) {
      setPropertyId(properties?.result[0]?.id);
    }
  }, [properties]);
  const { data: roomsResponse, isLoading: isLoadingRooms } = useGetRooms(propertyId);
  const rooms = roomsResponse?.data;
  const { data: tenants1, isLoading: isLoadingTenants } = useGetTenants({
    sortBy: 'createdAt',
    sortOrder: 'asc',
    page: page,
    limit: limit
  });

  const tenants = tenants1?.result;
  const { mutate: deleteRoom } = useDeleteRoom(propertyId);
  const { mutate: unassignRoom } = useUnassignRoom(propertyId, selectedRoomIdForUnassign || '');

  const handleEdit = (room: Room) => {
    setSelectedRoom(room);
    setIsEditOpen(true);
  };

  const handleAssign = (room: Room) => {
    setSelectedRoom(room);
    setIsAssignOpen(true);
  };

  const handleUnassignTenant = (roomId: string, tenantRoomId?: string) => {
    setSelectedRoomIdForUnassign(roomId);
    setSelectedTenantRoomIdForUnassign(tenantRoomId || '');
    setIsUnassignOpen(true);
  };

  const onUnassign = () => {
    if (!selectedRoomIdForUnassign || !selectedTenantRoomIdForUnassign) return;

    unassignRoom(selectedTenantRoomIdForUnassign, {
      onSuccess: () => {
        toast.success('Tenant has left the room');
        setIsUnassignOpen(false);
        setSelectedRoomIdForUnassign('');
        setSelectedTenantRoomIdForUnassign('');
        router.refresh();
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || 'Failed to unassign tenant');
      }
    });
  };

  const handleDelete = (room: Room) => {
    setSelectedRoom(room);
    setIsDeleteOpen(true);
  };

  const onDelete = () => {
    if (!selectedRoom) return;

    deleteRoom(selectedRoom.id, {
      onSuccess: () => {
        toast.success('Room deleted successfully');
        setIsDeleteOpen(false);
        setSelectedRoom(null);
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.error?.explanation || 'Something went wrong');
      }
    });
  };

  if (isLoading || isLoadingRooms || isLoadingTenants) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="animate-spin" />
      </div>
    );
  }

  return (
    <PageContainer scrollable>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Heading title="Room Management" description="Easily add, edit, and manage rooms in your property. Assign or unassign tenants to rooms as needed." />
          <Button onClick={() => setIsCreateOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Room
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rooms?.map((room: Room) => (
            <RoomCard key={room.id} room={room} onEdit={() => handleEdit(room)} onAssign={() => handleAssign(room)} onUnassign={handleUnassignTenant} onDelete={() => handleDelete(room)} />
          ))}
        </div>
      </div>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Room</DialogTitle>
          </DialogHeader>
          <RoomForm propertyId={propertyId} onSuccess={() => setIsCreateOpen(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Room</DialogTitle>
          </DialogHeader>
          {selectedRoom && <RoomForm propertyId={propertyId} initialData={selectedRoom} onSuccess={() => setIsEditOpen(false)} />}
        </DialogContent>
      </Dialog>

      <Dialog open={isAssignOpen} onOpenChange={setIsAssignOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Room</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Tenant</label>
              <TenantDropdown value={selectedTenantId} onChange={(value) => setSelectedTenantId(value)} placeholder="Select a tenant" />
            </div>
            {selectedRoom && selectedTenantId && (
              <RoomAssignmentForm
                propertyId={propertyId}
                room={selectedRoom}
                tenantId={selectedTenantId}
                onSuccess={() => {
                  setIsAssignOpen(false);
                  setSelectedTenantId('');
                }}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>

      <AlertModal isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)} onConfirm={onDelete} loading={false} />

      <AlertModal
        isOpen={isUnassignOpen}
        onClose={() => setIsUnassignOpen(false)}
        onConfirm={onUnassign}
        loading={false}
        title="Unassign Tenant"
        description="Are you sure you want to unassign this tenant from the room? This action cannot be undone."
      />
    </PageContainer>
  );
}

export default function RoomsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-full items-center justify-center">
          <Loader2 className="animate-spin" />
        </div>
      }
    >
      <RoomsPageContent />
    </Suspense>
  );
}
