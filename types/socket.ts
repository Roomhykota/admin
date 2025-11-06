// Socket event types based on your backend implementation
export type SocketEventType =
  | 'newMessage'
  | 'userTyping'
  | 'roomJoined'
  | 'roomLeft'
  | 'userOnline'
  | 'userOffline'
  | 'messageRead'
  | 'notification'
  | 'quoteRequestCreated'
  | 'quoteRequestResponded'
  | 'quoteRequests'
  | 'chatRooms'
  | 'chatMessages'
  | 'onlineUsers'
  | 'userStatus'
  | 'error'
  | 'messageSent'
  | 'quoteRequestError';

// Base socket event interface
export interface BaseSocketEvent {
  timestamp: Date;
  success?: boolean;
}

// Message events
export interface MessageEvent extends BaseSocketEvent {
  id: string;
  content: string;
  senderId: string;
  receiverId: string;
  chatRoomId: string;
  type: 'TEXT' | 'PAYMENT';
  isRead: boolean;
  createdAt: Date;
  sender: {
    id: string;
    firstName: string;
    lastName: string;
    image?: { secureUrl: string };
  };
  receiver: {
    id: string;
    firstName: string;
    lastName: string;
    image?: { secureUrl: string };
  };
  chatRoom: {
    id: string;
    property: {
      id: string;
      name: string;
      slug: string;
    };
  };
}

export interface TypingEvent extends BaseSocketEvent {
  userId: string;
  isTyping: boolean;
  userName: string;
  chatRoomId: string;
  timestamp: Date;
}

// Room events
export interface RoomJoinedEvent extends BaseSocketEvent {
  chatRoomId: string;
  success: boolean;
}

export interface RoomLeftEvent extends BaseSocketEvent {
  chatRoomId: string;
  success: boolean;
}

// User presence events
export interface UserOnlineEvent extends BaseSocketEvent {
  userId: string;
  firstName: string;
  lastName: string;
  timestamp: Date;
}

export interface UserOfflineEvent extends BaseSocketEvent {
  userId: string;
  timestamp: Date;
}

// Message status events
export interface MessageReadEvent extends BaseSocketEvent {
  messageId: string;
  chatRoomId: string;
  readBy: string;
  timestamp: Date;
}

// Notification events
export interface NotificationEvent extends BaseSocketEvent {
  type: 'CHAT_MESSAGE' | 'QUOTE_REQUEST' | 'QUOTE_REQUEST_ACCEPTED' | 'QUOTE_REQUEST_REJECTED' | 'QUOTE_RESPONSE';
  title: string;
  message: string;
  chatRoomId?: string;
  quoteRequestId?: string;
  sender?: {
    id: string;
    firstName: string;
    lastName: string;
    image?: { secureUrl: string };
  };
  ownerId?: string;
  success?: boolean;
  // Additional properties for quote request notifications
  quoteRequest?: {
    tenant: {
      firstName: string;
      lastName: string;
      email: string;
    };
  };
}

// Quote request events
export interface QuoteRequestCreatedEvent extends BaseSocketEvent {
  quoteRequest: {
    id: string;
    message: string;
    createdAt: Date;
    tenant: {
      id: string;
      firstName: string;
      lastName: string;
      image?: { secureUrl: string };
    };
    properties: Array<{
      id: string;
      name: string;
      owners: {
        id: string;
        firstName: string;
        lastName: string;
        image?: { secureUrl: string };
      };
      area: {
        name: string;
        slug: string;
      };
      city: {
        name: string;
        slug: string;
      };
    }>;
  };
  message: string;
}

export interface QuoteRequestRespondedEvent extends BaseSocketEvent {
  quoteResponse: {
    id: string;
    status: string;
    message: string;
    owner: {
      id: string;
      firstName: string;
      lastName: string;
      image?: { secureUrl: string };
    };
    quoteRequest: {
      id: string;
      tenant: {
        id: string;
        firstName: string;
        lastName: string;
        image?: { secureUrl: string };
      };
    };
  };
  chatRoom?: {
    id: string;
    tenant: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
    };
    owner: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
    };
    property: {
      id: string;
      name: string;
      address: string;
    };
  };
  message: string;
}

// Chat data events
export interface ChatRoomsEvent extends BaseSocketEvent {
  data: Array<{
    id: string;
    tenant: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
    };
    owner: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
    };
    property: {
      id: string;
      name: string;
      slug: string;
      thumbnail?: { secureUrl: string };
      area: { name: string; slug: string };
    };
    quoteRequest: {
      id: string;
      message: string;
      createdAt: Date;
    };
    messages: Array<{
      id: string;
      content: string;
      type: string;
      isRead: boolean;
      createdAt: Date;
      senderId: string;
    }>;
    unreadCount: number;
    isOwner: boolean;
    otherUser: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
    };
    updatedAt: Date;
  }>;
}

export interface ChatMessagesEvent extends BaseSocketEvent {
  data: Array<{
    id: string;
    content: string;
    senderId: string;
    receiverId: string;
    chatRoomId: string;
    type: string;
    isRead: boolean;
    createdAt: Date;
    sender: {
      id: string;
      firstName: string;
      lastName: string;
      image?: { secureUrl: string };
    };
    receiver: {
      id: string;
      firstName: string;
      lastName: string;
      image?: { secureUrl: string };
    };
  }>;
}

export interface QuoteRequestsEvent extends BaseSocketEvent {
  data: Array<{
    id: string;
    message: string;
    createdAt: Date;
    tenant: {
      id: string;
      firstName: string;
      lastName: string;
      image?: { secureUrl: string };
    };
    properties: Array<{
      id: string;
      name: string;
      owners: {
        id: string;
        firstName: string;
        lastName: string;
        image?: { secureUrl: string };
      };
      area: { name: string; slug: string };
      city: { name: string; slug: string };
    }>;
    responses: Array<{
      id: string;
      status: string;
      message: string;
      owner: {
        id: string;
        firstName: string;
        lastName: string;
        image?: { secureUrl: string };
      };
    }>;
  }>;
}

// Utility events
export interface OnlineUsersEvent extends BaseSocketEvent {
  users: string[];
}

export interface UserStatusEvent extends BaseSocketEvent {
  userId: string;
  isOnline: boolean;
}

export interface ErrorEvent extends BaseSocketEvent {
  message: string;
}

export interface MessageSentEvent extends BaseSocketEvent {
  messageId: string;
}

export interface QuoteRequestErrorEvent extends BaseSocketEvent {
  message: string;
}

// Union type for all socket events
export type SocketEvent =
  | MessageEvent
  | TypingEvent
  | RoomJoinedEvent
  | RoomLeftEvent
  | UserOnlineEvent
  | UserOfflineEvent
  | MessageReadEvent
  | NotificationEvent
  | QuoteRequestCreatedEvent
  | QuoteRequestRespondedEvent
  | ChatRoomsEvent
  | ChatMessagesEvent
  | QuoteRequestsEvent
  | OnlineUsersEvent
  | UserStatusEvent
  | ErrorEvent
  | MessageSentEvent
  | QuoteRequestErrorEvent;

// Socket emit event types
export interface SocketEmitEvents {
  // Chat events
  joinRoom: { chatRoomId: string };
  leaveRoom: { chatRoomId: string };
  sendMessage: { chatRoomId: string; content: string; type?: 'TEXT' | 'PAYMENT' };
  markMessageAsRead: { messageId: string };
  typing: { chatRoomId: string; isTyping: boolean };

  // Quote request events
  createQuoteRequest: {
    route: string;
    minPrice?: string;
    maxPrice?: string;
    gender?: string[];
    message?: string;
  };
  respondToQuoteRequest: {
    quoteRequestId: string;
    status: 'ACCEPTED' | 'REJECTED';
    message?: string;
  };
  getChatRequests: void;

  // Utility events
  getChatRooms: void;
  getChatMessages: { chatRoomId: string };
  getOnlineUsers: void;
  getUserStatus: { userId: string };
}

// Socket response types
export interface SocketResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: Date;
}
