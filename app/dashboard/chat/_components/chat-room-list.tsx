'use client';

import { useEffect } from 'react';
import { useChatStore } from '@/store/chatStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Users, Building } from 'lucide-react';
import { ChatAvatar } from './chat-avatar';
import { useAuthStore } from '@/store/userStore';

export function ChatRoomList() {
  // Use store methods directly instead of useSocketEvents hook
  const { getChatRooms, isConnected } = useChatStore();
  const { rooms, setActiveRoom, activeRoom } = useChatStore();

  // Remove the getChatRooms call since sidebar handles it
  // useEffect(() => {
  //   if (isConnected) {
  //     getChatRooms();
  //   }
  // }, [isConnected, getChatRooms]);

  const handleRoomSelect = (room: any) => {
    setActiveRoom(room);
  };

  if (!isConnected) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-muted-foreground">Connecting to chat...</p>
      </div>
    );
  }

  if (rooms.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-6">
        <MessageSquare className="mb-4 h-12 w-12 text-muted-foreground" />
        <h3 className="mb-2 text-lg font-semibold">No chat rooms yet</h3>
        <p className="mb-4 text-center text-muted-foreground">Start a conversation by creating a quote request or wait for someone to reach out to you.</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-4">
      <div className="space-y-4">
        {rooms.map((room) => {
          const lastMessage = room.messages[0];
          const otherUser = room.otherUser;
          const isSelected = activeRoom?.id === room.id;

          return (
            <Card key={room.id} className={`cursor-pointer transition-all hover:shadow-md ${isSelected ? 'ring-2 ring-primary' : ''}`} onClick={() => handleRoomSelect(room)}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <ChatAvatar name={`${otherUser?.firstName} ${otherUser?.lastName}`} size="sm" secureUrl={otherUser?.image?.secureUrl} />
                    <div>
                      <CardTitle className="text-base">
                        {otherUser?.firstName} {otherUser?.lastName}
                      </CardTitle>
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <Building className="h-3 w-3" />
                        <span>{room.property.name}</span>
                        <span>•</span>
                        <span>{room.property.area.name}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end space-y-1">
                    {room.unreadCount > 0 && (
                      <Badge variant="destructive" className="h-6 w-6 rounded-full p-0 text-xs">
                        {room.unreadCount}
                      </Badge>
                    )}
                    <span className="text-xs text-muted-foreground">{new Date(room.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                {lastMessage ? (
                  <div className="flex items-center space-x-2">
                    <MessageSquare className="h-4 w-4 text-muted-foreground" />
                    <p className="truncate text-sm text-muted-foreground">{lastMessage.content}</p>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span className="text-sm">No messages yet</span>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
