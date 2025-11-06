'use client';
import { ChatSidebar } from './_components/chat-sidebar';
import { MobileChatList } from './_components/mobile-chat-list';
import { ChatWindow } from './_components/chat-window';
import { useChatStore } from '@/store/chatStore';
import { usePathname } from 'next/navigation';

export default function ChatPage() {
  const { activeRoom } = useChatStore();
  const pathname = usePathname();

  // Get chat ID from pathname
  const chatId = pathname?.split('/').pop();

  return (
    <div className="flex h-[calc(100vh-64px)] flex-col border-t bg-background md:flex-row">
      {/* Desktop Sidebar */}
      <div className="hidden h-full border-r md:block">
        <ChatSidebar />
      </div>

      {/* Mobile Chat List */}
      <div className="block h-full border-r md:hidden">
        <MobileChatList />
      </div>

      {/* Chat Window - Show when chat is selected */}
      <div className="hidden h-full flex-1 md:block">
        {activeRoom && chatId === activeRoom.id ? (
          <ChatWindow className="h-full" chatId={chatId} />
        ) : (
          <div className="flex h-full items-center justify-center">
            <p className="text-muted-foreground">Select a chat to start messaging</p>
          </div>
        )}
      </div>
    </div>
  );
}
