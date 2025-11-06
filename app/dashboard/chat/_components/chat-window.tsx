'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useChatStore } from '@/store/chatStore';
import { useAuthStore } from '@/store/userStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, ArrowLeft, ArrowDown, Volume2, VolumeX } from 'lucide-react';
import Link from 'next/link';
import { cn, formatChatDate } from '@/lib/utils';
import { ChatMessage } from './chat-message';
import { ChatAvatar } from './chat-avatar';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';

interface ChatWindowProps {
  className?: string;
  chatId: string;
}

export function ChatWindow({ className, chatId }: ChatWindowProps) {
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [previousMessageCount, setPreviousMessageCount] = useState(0);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Use our store methods directly instead of useSocketEvents hook
  const {
    sendMessage,
    startTyping,
    stopTyping,
    joinRoom,
    leaveRoom,
    getChatMessages,
    isConnected,
    enableSoundNotifications,
    setSoundNotifications,
    playMessageSound,
    messages,
    activeRoom,
    markRoomAsRead,
    isTyping: typingUsers
  } = useChatStore();

  const { user } = useAuthStore();

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const roomMessages = messages[chatId] || [];
  const currentRoom = activeRoom;
  const typingUsersInRoom = typingUsers[chatId] || [];
  const otherUserTyping = typingUsersInRoom.length > 0;

  // Log typing state changes
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.log('👀 Typing state updated:', {
        room: chatId,
        typingUsers: typingUsersInRoom,
        otherUserTyping: otherUserTyping,
        count: typingUsersInRoom.length
      });
    }
  }, [typingUsersInRoom, otherUserTyping, chatId]);

  // Join room when component mounts or chat changes
  useEffect(() => {
    if (chatId && isConnected) {
      // Reset initial load state when switching chats
      setIsInitialLoad(true);
      setPreviousMessageCount(0);

      joinRoom(chatId);
      // Get messages for this room
      getChatMessages(chatId);
    }
  }, [chatId, isConnected]); // Remove other dependencies to prevent unnecessary cleanup

  // Separate cleanup effect that only runs on unmount
  useEffect(() => {
    return () => {
      if (chatId && isConnected) {
        leaveRoom(chatId);
      }
    };
  }, []); // Empty dependency array = only on unmount

  // Scroll to bottom on new messages
  const scrollToBottom = useCallback(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'end'
      });
    }
  }, []);

  // Track when new messages are added (not on initial load)
  useEffect(() => {
    const currentMessageCount = roomMessages.length;

    // Skip on initial load
    if (isInitialLoad) {
      setIsInitialLoad(false);
      setPreviousMessageCount(currentMessageCount);
      return;
    }

    // Update previous message count
    setPreviousMessageCount(currentMessageCount);
  }, [roomMessages.length, isInitialLoad]);

  // Only auto-scroll when explicitly sending messages
  const shouldAutoScroll = useRef(false);

  // Auto-scroll only when we explicitly want to (after sending messages)
  useEffect(() => {
    if (shouldAutoScroll.current && roomMessages.length > previousMessageCount) {
      // Reset the flag
      shouldAutoScroll.current = false;

      // Scroll to bottom for new messages
      setTimeout(scrollToBottom, 100);
    }
  }, [roomMessages.length, previousMessageCount, scrollToBottom]);

  // Handle typing indicators
  const handleTyping = () => {
    if (!isTyping) {
      if (process.env.NODE_ENV === 'development') {
        console.log('⌨️ User started typing in input field');
      }
      setIsTyping(true);
      startTyping(chatId);
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing after 1 second of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      if (process.env.NODE_ENV === 'development') {
        console.log('⏰ Typing timeout - user stopped typing');
      }
      setIsTyping(false);
      stopTyping(chatId);
    }, 1000);
  };

  // Handle message send
  const handleSendMessage = () => {
    if (message.trim() && chatId && isConnected) {
      // Set flag to enable auto-scroll for this message
      shouldAutoScroll.current = true;

      const mid = uuidv4();

      // Send message via socket
      sendMessage(chatId, message.trim(), mid);

      // Clear input and stop typing
      setMessage('');

      setIsTyping(false);
      stopTyping(chatId);

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Scroll to bottom immediately to show new message
      setTimeout(scrollToBottom, 50);
    }
  };

  // Handle enter key
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Handle payment request
  const handleSendPaymentRequest = () => {
    if (chatId && isConnected) {
      // Set flag to enable auto-scroll for this message
      shouldAutoScroll.current = true;

      const mid = uuidv4();
      // Send payment request via socket
      sendMessage(chatId, 'Payment request has been sent to the tenant.', mid, 'PAYMENT');

      // Show success toast
      toast.success('Payment request sent successfully');

      // Scroll to bottom to show the new payment request
      setTimeout(scrollToBottom, 50);
    } else {
      toast.error('Connection lost. Please refresh the page.');
    }
  };

  // Mark messages as read when scrolling
  const handleScroll = () => {
    markRoomAsRead(chatId);

    // Check if we're near the bottom to show/hide scroll button
    if (scrollAreaRef.current) {
      const scrollElement = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollElement) {
        const { scrollTop, scrollHeight, clientHeight } = scrollElement;
        const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
        setShowScrollButton(!isNearBottom);
      }
    }
  };

  if (!isConnected) {
    return (
      <div className={cn('flex h-full w-full flex-col items-center justify-center', className)}>
        <p className="text-muted-foreground">Connecting to chat...</p>
      </div>
    );
  }

  if (!currentRoom) {
    return (
      <div className={cn('flex h-full w-full flex-col items-center justify-center', className)}>
        <p className="text-muted-foreground">Loading chat room...</p>
      </div>
    );
  }

  const otherUser = currentRoom.otherUser;

  return (
    <div className={cn('flex h-full w-full flex-col', className)}>
      {/* Chat Header */}
      <div className="flex items-center bg-background p-4 py-2">
        <div className="flex items-center gap-2 md:hidden">
          <Link href="/dashboard/chat">
            <Button variant="ghost" size="icon" className="flex items-center justify-start">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
        </div>
        {otherUser && (
          <div className="flex items-center gap-3">
            <ChatAvatar name={`${otherUser.firstName} ${otherUser.lastName}`} size="md" secureUrl={otherUser.image?.secureUrl} />
            <div>
              <h2 className="text-lg font-semibold">{`${otherUser.firstName} ${otherUser.lastName}`}</h2>
              <div className={`${otherUserTyping ? 'visible' : 'hidden'} animate-pulse text-xs text-blue-500`}>typing...</div>
            </div>
          </div>
        )}

        {/* Sound Toggle Button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSoundNotifications(!enableSoundNotifications)}
          className="ml-auto h-8 w-8"
          title={enableSoundNotifications ? 'Disable sound notifications' : 'Enable sound notifications'}
        >
          {enableSoundNotifications ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </Button>
      </div>
      <Separator />

      {/* Messages Area */}
      <ScrollArea ref={scrollAreaRef} className="h-[calc(100vh-200px)] flex-1 p-4" onScroll={handleScroll}>
        {/* Scroll to bottom button */}
        {showScrollButton && (
          <div className="absolute bottom-20 right-6 z-10">
            <Button variant="secondary" size="icon" className="h-10 w-10 rounded-full shadow-lg" onClick={scrollToBottom}>
              <ArrowDown className="h-4 w-4" />
            </Button>
          </div>
        )}
        {roomMessages.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <div className="text-center text-muted-foreground">
              <p className="text-lg font-medium">No messages yet</p>
              <p className="text-sm">Start the conversation by sending a message!</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {roomMessages.map((msg, index) => {
              // Skip messages with invalid dates
              if (!msg.createdAt || msg.createdAt === 'undefined' || msg.createdAt === 'null') {
                return <ChatMessage key={msg.id} content={msg.content} timestamp="Invalid time" isUser={msg.senderId === user?.id} type={msg.type} isRead={msg.isRead} />;
              }

              const { displayDate, timestamp, shouldShowDate } = formatChatDate(msg.createdAt);
              const prevMessage = index > 0 ? roomMessages[index - 1] : null;
              const prevMessageDate = prevMessage ? new Date(prevMessage.createdAt) : null;
              const currentMessageDate = new Date(msg.createdAt);

              // Check if we need to show a date separator
              const shouldShowSeparator =
                shouldShowDate &&
                (!prevMessageDate ||
                  prevMessageDate.getDate() !== currentMessageDate.getDate() ||
                  prevMessageDate.getMonth() !== currentMessageDate.getMonth() ||
                  prevMessageDate.getFullYear() !== currentMessageDate.getFullYear());

              return (
                <div key={msg.id}>
                  {shouldShowSeparator && (
                    <div className="my-4 flex justify-center">
                      <div className="rounded-full bg-muted/50 px-3 py-1 text-xs text-muted-foreground">{displayDate}</div>
                    </div>
                  )}
                  <ChatMessage content={msg.content} timestamp={timestamp} isUser={msg.senderId === user?.id} type={msg.type} isRead={msg.isRead} />
                </div>
              );
            })}
          </div>
        )}

        {/* Payment Request Button */}
        <div className="absolute bottom-0 left-0 right-0 mb-2 flex items-center justify-center">
          <Button variant="outline" size="icon" className="w-fit px-2" onClick={handleSendPaymentRequest}>
            Send Payment Request
          </Button>
        </div>

        {/* Scroll target for auto-scroll */}
        <div ref={messagesEndRef} />
      </ScrollArea>

      {/* Message Input */}
      <div className="border-t p-4">
        <div className="flex space-x-2">
          <Input
            placeholder="Type a message..."
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              handleTyping();
            }}
            onFocus={() => handleTyping()}
            onBlur={() => {
              setIsTyping(false);
              stopTyping(chatId);
            }}
            onKeyDown={handleKeyPress}
          />
          <Button onClick={handleSendMessage} disabled={!message.trim() || !isConnected}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
