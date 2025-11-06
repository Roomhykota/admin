'use client';

import { useState, useRef, useEffect } from 'react';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useNotificationStore } from '@/store/notificationStore';
import { useGetNotification } from '@/api/user-query';
import { NotificationItem } from './notification-item';
import { Loader2 } from 'lucide-react';

export function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { notifications, unreadCount, isLoading, hasMore, addNotifications, setLoading, setHasMore, incrementPage } = useNotificationStore();

  const { data: notificationData, refetch } = useGetNotification();

  // Load initial notifications
  useEffect(() => {
    if (notificationData?.data) {
      // Always update notifications when new data arrives
      addNotifications(notificationData.data);
    }
  }, [notificationData, addNotifications]);

  // Handle infinite scroll
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;

    if (scrollTop + clientHeight >= scrollHeight - 10 && hasMore && !isLoading) {
      loadMoreNotifications();
    }
  };

  const loadMoreNotifications = async () => {
    if (isLoading || !hasMore) return;

    setLoading(true);
    incrementPage();

    try {
      // Refetch with pagination
      const result = await refetch();
      if (result.data?.data) {
        addNotifications(result.data.data);

        // Check if we have more pages
        const { currentPage, totalPages } = result.data;
        setHasMore(currentPage < totalPages);
      }
    } catch (error) {
      console.error('Failed to load more notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative h-8 w-8" onClick={() => setIsOpen(!isOpen)}>
          <Bell className="h-5 w-5" />
          {/* <Badge variant={unreadCount > 0 ? 'destructive' : 'secondary'} className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full p-0 text-xs">
            {unreadCount > 99 ? '99+' : unreadCount}
          </Badge> */}
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-80 p-0" align="end">
        <div className="flex items-center justify-between border-b p-4">
          <div className="flex items-center gap-2">
            <h4 className="font-semibold">Notifications</h4>
            <Badge variant="outline" className="text-xs">
              {unreadCount} of {notifications.length}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => refetch()} className="text-xs" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : null}
              Refresh
            </Button>
          </div>
        </div>

        <ScrollArea className="h-80" ref={scrollRef} onScroll={handleScroll}>
          <div className="p-2">
            {/* Summary Section */}

            {notifications.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground">
                <Bell className="mx-auto mb-2 h-8 w-8 opacity-50" />
                <p>No notifications yet</p>
              </div>
            ) : (
              <>
                {notifications.map((notification) => (
                  <NotificationItem key={notification.id} notification={notification} onClose={() => setIsOpen(false)} />
                ))}

                {isLoading && (
                  <div className="flex justify-center py-4">
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </div>
                )}

                {!hasMore && notifications.length > 0 && <div className="py-2 text-center text-xs text-muted-foreground">No more notifications</div>}
              </>
            )}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
