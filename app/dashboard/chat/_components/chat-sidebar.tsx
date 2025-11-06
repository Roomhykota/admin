'use client';

import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn, formatRelativeTime } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ChatListItem } from './chat-list-item';
import { usePathname } from 'next/navigation';
import { useChatStore } from '@/store/chatStore';
import { useAuthStore } from '@/store/userStore';

interface ChatSidebarProps {
  className?: string;
}

export function ChatSidebar({ className }: ChatSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const pathname = usePathname();
  // Use store methods directly instead of useSocketEvents hook
  const { getChatRooms, isConnected } = useChatStore();
  const { rooms, isLoading, setActiveRoom, onlineUsers } = useChatStore();
  const { user } = useAuthStore();

  // Get selected chat from pathname and set active room
  useEffect(() => {
    const chatId = pathname?.split('/').pop();
    setSelectedChat(chatId || null);

    // Set active room in store when chat is selected
    if (chatId && rooms.length > 0) {
      const selectedRoom = rooms.find((room) => room.id === chatId);
      if (selectedRoom) {
        setActiveRoom(selectedRoom);
      }
    } else if (!chatId) {
      setActiveRoom(null);
    }
  }, [pathname, rooms, setActiveRoom]);

  // Fetch chat rooms when component mounts and socket connects
  useEffect(() => {
    if (isConnected && rooms.length === 0) {
      getChatRooms();
    }
  }, [isConnected]); // Only depend on isConnected, not getChatRooms

  // Filter chats based on search query
  const filteredChats = rooms?.filter((chat) => {
    const tenantName = `${chat.tenant.firstName} ${chat.tenant.lastName}`.toLowerCase();
    const propertyName = chat.property?.name.toLowerCase();
    const searchLower = searchQuery.toLowerCase();

    return tenantName.includes(searchLower) || propertyName.includes(searchLower);
  });

  return (
    <div className={cn('relative hidden h-full transition-all duration-300 md:block', isCollapsed ? 'w-[80px]' : 'w-[280px]', className)}>
      <Button variant="ghost" size="icon" className="absolute -right-4 top-4 z-10 h-8 w-8 rounded-full border bg-background" onClick={() => setIsCollapsed(!isCollapsed)}>
        {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
      </Button>

      <div className="flex h-full flex-col">
        {!isCollapsed && (
          <div className="border-b p-3 pb-2">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search chats..." className="pl-8" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
            {/* Connection status indicator */}
            <div className="mt-2 flex items-center justify-between text-xs">{isLoading && <span className="text-muted-foreground">Loading chats...</span>}</div>
          </div>
        )}
        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="p-2">
              {!isConnected ? (
                <div className="flex items-center justify-center py-8">
                  <div className="text-center text-muted-foreground">
                    <div className="mx-auto mb-2 h-6 w-6 animate-spin rounded-full border-b-2 border-primary"></div>
                    <p className="text-sm">Connecting to chat server...</p>
                  </div>
                </div>
              ) : isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-primary"></div>
                </div>
              ) : filteredChats?.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground">
                  <p className="text-sm">No chats found</p>
                  {searchQuery && <p className="mt-1 text-xs">Try adjusting your search</p>}
                </div>
              ) : (
                filteredChats?.map((chat) => {
                  const lastMessage = chat.messages?.[0]; // First message is the latest
                  const hasMessages = lastMessage && lastMessage.createdAt;
                  const otherUserName = chat.tenant.id === user?.id ? `${chat.owner.firstName} ${chat.owner.lastName}` : `${chat.tenant.firstName} ${chat.tenant.lastName}`;
                  const otherUserImage = chat.tenant.id === user?.id ? chat.owner.image?.secureUrl : chat.tenant.image?.secureUrl;
                  const otherUserId = chat.tenant.id === user?.id ? chat.owner.id : chat.tenant.id;

                  // Get online status for the other user
                  const isOnline = onlineUsers.has(otherUserId);

                  return (
                    <ChatListItem
                      key={chat.id}
                      id={chat.id}
                      name={otherUserName}
                      lastMessage={lastMessage?.content || 'No messages yet'}
                      time={hasMessages ? formatRelativeTime(lastMessage.createdAt) : ''}
                      unread={chat.unreadCount}
                      isSelected={selectedChat === chat.id}
                      isCollapsed={isCollapsed}
                      secureUrl={otherUserImage}
                      isOnline={isOnline} // Pass online status
                    />
                  );
                })
              )}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}
