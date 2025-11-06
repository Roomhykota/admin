'use client';

import { ChatWindow } from '../_components/chat-window';
import { ChatSidebar } from '../_components/chat-sidebar';

interface ChatPageProps {
  params: {
    id: string;
  };
}

export default function ChatPage({ params }: ChatPageProps) {
  return (
    <div className="flex h-[calc(100vh-64px)] flex-col border-t bg-background md:flex-row">
      {/* Desktop Sidebar */}
      <div className="hidden border-r md:block">
        <ChatSidebar />
      </div>

      {/* Chat Window */}
      {/* <div className="flex-1"> */}
      <ChatWindow chatId={params.id} />
      {/* </div> */}
    </div>
  );
}
