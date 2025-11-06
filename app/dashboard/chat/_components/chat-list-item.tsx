'use client';

import { cn } from '@/lib/utils';
import { ChatAvatar } from './chat-avatar';
import { UserStatusIndicator } from './user-status-indicator';
import Link from 'next/link';

interface ChatListItemProps {
  id: string;
  name: string;
  lastMessage: string;
  time: string;
  unread: number;
  isSelected?: boolean;
  isCollapsed?: boolean;
  propertyName?: string;
  secureUrl?: string;
  isOnline?: boolean;
}

export function ChatListItem({ id, name, lastMessage, time, unread, isSelected, isCollapsed, propertyName, secureUrl, isOnline = false }: ChatListItemProps) {
  if (isCollapsed) {
    return (
      <Link href={`/dashboard/chat/${id}`}>
        <div className={cn('relative cursor-pointer rounded-full p-1 transition-colors hover:bg-accent/50')}>
          <div className="relative">
            <ChatAvatar name={name} size="sm" secureUrl={secureUrl} />
            {/* Online status indicator - positioned to avoid overlap */}
            <UserStatusIndicator isOnline={isOnline} size="sm" className="absolute -bottom-0.5 -right-0.5" />
            {/* Unread badge - positioned above status indicator */}
            {unread > 0 && <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">{unread}</span>}
          </div>
          {/* Show "online" text below avatar in collapsed view */}
          {isOnline && (
            <div className="mt-1 text-center">
              <span className="text-xs font-medium text-green-500">online</span>
            </div>
          )}
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/dashboard/chat/${id}`}>
      <div className={cn('flex cursor-pointer items-center space-x-3 rounded-lg px-3 py-2 transition-colors hover:bg-accent/50')}>
        <div className="relative">
          <ChatAvatar name={name} secureUrl={secureUrl} />
          {/* Online status indicator - positioned to avoid overlap */}
          <UserStatusIndicator isOnline={isOnline} size="sm" className="absolute -bottom-0.5 -right-0.5" />
        </div>
        <div className="flex-1 space-y-1">
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <div className="flex items-center space-x-2">
                <p className="text-sm font-medium leading-none">{name}</p>
                {/* Show "online" text when user is online */}
                {isOnline && <span className="text-xs font-medium text-green-500">online</span>}
              </div>
              {propertyName && <p className="text-xs text-muted-foreground">{propertyName}</p>}
            </div>
            <p className="text-xs text-muted-foreground">{time}</p>
          </div>
          <div className="flex items-center justify-between">
            <p className="line-clamp-1 text-sm text-muted-foreground">{lastMessage}</p>
            {unread > 0 && <span className="ml-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">{unread}</span>}
          </div>
        </div>
      </div>
    </Link>
  );
}
