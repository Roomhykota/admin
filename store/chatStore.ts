import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { MessageEvent, ChatRoomsEvent, ChatMessagesEvent, QuoteRequestsEvent, TypingEvent, UserOnlineEvent, UserOfflineEvent } from '@/types/socket';
import { useAuthStore } from './userStore';

// Socket instance reference
let socketInstance: any = null;
let listenersInitialized = false;

// Set socket instance (called from socket context)
export const setSocketInstance = (socket: any) => {
  if (process.env.NODE_ENV === 'development') {
    console.log('setSocketInstance called:', {
      hasSocket: !!socket,
      isSameSocket: socketInstance === socket,
      listenersInitialized
    });
  }

  // If we already have listeners for this socket, don't reinitialize
  if (socketInstance === socket && listenersInitialized) {
    if (process.env.NODE_ENV === 'development') {
      console.log('Skipping reinitialization - same socket and listeners already set');
    }
    return;
  }

  // Clean up previous socket listeners if any
  if (socketInstance && socketInstance !== socket) {
    if (process.env.NODE_ENV === 'development') {
      console.log('Cleaning up previous socket listeners');
    }
    cleanupSocketListeners(socketInstance);
  }

  socketInstance = socket;

  // Initialize socket event listeners when socket is available
  if (socket && !listenersInitialized) {
    if (process.env.NODE_ENV === 'development') {
      console.log('Initializing socket event listeners');
    }
    initializeSocketListeners(socket);
    listenersInitialized = true;
  } else if (!socket) {
    listenersInitialized = false;
  }
};

// Clean up socket event listeners
const cleanupSocketListeners = (socket: any) => {
  if (!socket) return;

  // Remove all event listeners
  socket.off('newMessage');
  socket.off('userTyping');
  socket.off('roomJoined');
  socket.off('roomLeft');
  socket.off('userOnline');
  socket.off('userOffline');
  socket.off('messageRead');
  socket.off('notification');
  socket.off('quoteRequestCreated');
  socket.off('quoteRequestResponded');
  socket.off('chatRooms');
  socket.off('chatMessages');
  socket.off('quoteRequests');
  socket.off('onlineUsers');
  socket.off('userStatus');
  socket.off('error');
  socket.off('messageSent');
  socket.off('quoteRequestError');
};

// Initialize socket event listeners (only once)
const initializeSocketListeners = (socket: any) => {
  if (!socket) return;

  // Message events
  socket.on('newMessage', (data: MessageEvent) => {
    if (process.env.NODE_ENV === 'development') {
      console.log('Received message:', data);
    }

    // Check if this is a message we sent (to handle optimistic updates)
    const currentUser = useAuthStore.getState().user;
    const isOwnMessage = data.senderId === currentUser?.id;

    if (isOwnMessage) {
      // This is our own message coming back from server
      if (process.env.NODE_ENV === 'development') {
        console.log('Received own message from server, replacing optimistic message');
      }
      useChatStore.getState().replaceOptimisticMessage(data.chatRoomId, data.content, data as any);
      return;
    }

    // This is a message from someone else, add it to the store
    useChatStore.getState().addMessage(data as any);

    // Mark message as delivered (only for messages from others)
    socket.emit('markMessageAsRead', { messageId: data.id });
  });

  // Room events
  socket.on('roomJoined', (data: any) => {
    if (process.env.NODE_ENV === 'development') {
      console.log('Room joined:', data);
    }

    // When we join a room, immediately reset unread count to 0
    if (data.success && data.chatRoomId) {
      if (process.env.NODE_ENV === 'development') {
        console.log('🔄 Syncing read status after joining room:', data.chatRoomId);
      }

      // Immediately reset unread count to 0 for this room
      useChatStore.getState().resetRoomUnreadCount(data.chatRoomId);

      // Trigger a refresh of messages to get updated read status
      setTimeout(() => {
        useChatStore.getState().getChatMessages(data.chatRoomId);
      }, 500);
    }
  });

  socket.on('roomLeft', (data: any) => {
    if (process.env.NODE_ENV === 'development') {
      console.log('Room left:', data);
    }
  });

  // User presence events
  socket.on('userOnline', (data: UserOnlineEvent) => {
    if (process.env.NODE_ENV === 'development') {
      console.log('🟢 User came ONLINE:', {
        userId: data.userId,
        firstName: data.firstName,
        lastName: data.lastName,
        timestamp: data.timestamp,
        currentTime: new Date().toLocaleTimeString()
      });
    }
    useChatStore.getState().addOnlineUser(data.userId);
  });

  socket.on('userOffline', (data: UserOfflineEvent) => {
    if (process.env.NODE_ENV === 'development') {
      console.log('🔴 User went OFFLINE:', {
        userId: data.userId,
        timestamp: data.timestamp,
        currentTime: new Date().toLocaleTimeString()
      });
    }
    useChatStore.getState().removeOnlineUser(data.userId);
  });

  // Typing events
  socket.on('userTyping', (data: TypingEvent) => {
    const currentUser = useAuthStore.getState().user;

    // Don't show typing indicator for our own typing
    if (data.userId === currentUser?.id) {
      if (process.env.NODE_ENV === 'development') {
        console.log('🔄 Ignoring own typing event (preventing duplicate)');
      }
      return;
    } else {
      console.log('🟢 other user typing');
    }

    // Get chatRoomId from the event data (backend sends this)
    const chatRoomId = data.chatRoomId;

    if (!chatRoomId) {
      if (process.env.NODE_ENV === 'development') {
        console.log('❌ No chatRoomId available for typing event');
      }
      return;
    }

    // Update typing state for the specific room and user
    useChatStore.getState().setTyping(chatRoomId, data.userId, data.isTyping);
  });

  // Message status events
  socket.on('messageRead', (data: any) => {
    if (process.env.NODE_ENV === 'development') {
      console.log('Message read event received:', data);
    }

    // Update the specific message's read status
    useChatStore.getState().markMessageAsRead(data.messageId);

    // Also update the room's unread count if needed
    if (data.chatRoomId) {
      const currentRoom = useChatStore.getState().activeRoom;
      if (currentRoom?.id === data.chatRoomId) {
        // Refresh messages to get updated read status
        setTimeout(() => {
          useChatStore.getState().getChatMessages(data.chatRoomId);
        }, 100);
      }
    }
  });

  // Chat data events
  socket.on('chatRooms', (data: ChatRoomsEvent) => {
    if (process.env.NODE_ENV === 'development') {
      console.log('Chat rooms received:', data);
    }
    useChatStore.getState().setRooms(data.data as any);
  });

  socket.on('chatMessages', (data: ChatMessagesEvent) => {
    if (process.env.NODE_ENV === 'development') {
      console.log('Chat messages received:', data);
    }
    const activeRoom = useChatStore.getState().activeRoom;
    if (activeRoom) {
      const messagesWithChatRoom = data.data.map((msg) => ({
        ...msg,
        chatRoom: {
          id: activeRoom.id,
          property: {
            id: activeRoom.property.id,
            name: activeRoom.property.name,
            slug: activeRoom.property.slug
          }
        }
      }));

      // Update messages with fresh read status from backend
      useChatStore.getState().setMessages(activeRoom.id, messagesWithChatRoom as any);

      // Log read status for debugging
      if (process.env.NODE_ENV === 'development') {
        const readCount = messagesWithChatRoom.filter((msg) => msg.isRead).length;
        const totalCount = messagesWithChatRoom.length;
        console.log(`📖 Messages read status updated: ${readCount}/${totalCount} messages marked as read`);
      }
    }
  });

  // Quote request events
  socket.on('quoteRequestCreated', (data: any) => {
    if (process.env.NODE_ENV === 'development') {
      console.log('Quote request created:', data);
    }
    console.log('Quote request created:', data);
    const quoteRequest = {
      ...data.quoteRequest,
      responses: []
    };
    useChatStore.getState().addQuoteRequest(quoteRequest as any);
  });

  socket.on('quoteRequestResponded', (data: any) => {
    if (process.env.NODE_ENV === 'development') {
      console.log('Quote request responded:', data);
    }

    if (data.chatRoom) {
      useChatStore.getState().addRoom({
        id: data.chatRoom.id,
        tenant: data.chatRoom.tenant,
        owner: data.chatRoom.owner,
        property: {
          id: data.chatRoom.property.id,
          name: data.chatRoom.property.name,
          slug: '',
          area: { name: '', slug: '' }
        },
        quoteRequest: {
          id: '',
          message: '',
          createdAt: new Date().toISOString()
        },
        messages: [],
        unreadCount: 0,
        isOwner: false,
        otherUser: data.chatRoom.tenant,
        updatedAt: new Date().toISOString()
      });
    }

    if (data.success) {
      useChatStore.getState().setQuoteRequestResponded({
        success: data.success,
        status: data.quoteResponse.status,
        chatRoomId: data.chatRoom?.id
      });

      useChatStore.getState().setQuoteNotifications(false);
      useChatStore.getState().setTenant(null);
      useChatStore.getState().setQuoteRequestId(null);
      useChatStore.getState().setChatRoomId(null);
    }
  });

  // Utility events
  socket.on('onlineUsers', (data: any) => {
    if (process.env.NODE_ENV === 'development') {
      console.log('👥 Online users list received:', {
        count: data.users?.length || 0,
        users: data.users,
        timestamp: new Date().toLocaleTimeString()
      });
    }
    useChatStore.getState().setOnlineUsers(data.users);
  });

  socket.on('userStatus', (data: any) => {
    if (process.env.NODE_ENV === 'development') {
      console.log('📊 User status received:', {
        userId: data.userId,
        isOnline: data.isOnline,
        timestamp: new Date().toLocaleTimeString()
      });
    }
    if (data.isOnline) {
      useChatStore.getState().addOnlineUser(data.userId);
    } else {
      useChatStore.getState().removeOnlineUser(data.userId);
    }
  });

  socket.on('error', (data: any) => {
    console.error('Socket error:', data.message);
  });

  socket.on('messageSent', (data: any) => {
    if (process.env.NODE_ENV === 'development') {
      console.log('Message sent successfully:', data);
    }
  });

  socket.on('quoteRequestError', (data: any) => {
    console.error('Quote request error:', data.message);
  });

  // Add this inside initializeSocketListeners function
  socket.on('notification', (data: any) => {
    if (process.env.NODE_ENV === 'development') {
      console.log('Notification received:', data);
    }

    // Only handle quote request notifications, not chat messages
    if (data.type === 'QUOTE_REQUEST') {
      if (process.env.NODE_ENV === 'development') {
        console.log('🔄 Quote request notification, showing modal');
      }
      useChatStore.getState().setQuoteNotifications(true);
      useChatStore.getState().setTenant(data.tenant);
      useChatStore.getState().setQuoteRequestId(data.quoteRequestId);
      useChatStore.getState().setChatRoomId(data.chatRoomId);
    } else if (data.type === 'CHAT_MESSAGE') {
      if (process.env.NODE_ENV === 'development') {
        console.log('💬 Chat message notification, not showing quote modal');
      }
      // Handle chat message notifications separately if needed
      // But don't trigger quote notifications
    } else {
      if (process.env.NODE_ENV === 'development') {
        console.log('❓ Unknown notification type:', data.type);
      }
    }
  });
};

export interface ChatRoom {
  id: string;
  tenant: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    image?: {
      id: string;
      assetId: string;
      publicId: string;
      secureUrl: string;
      format: string;
      width: number;
      height: number;
      resourceType: string;
      createdAt: string;
      updatedAt: string;
      deletedAt: string | null;
    };
  };
  owner: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    image?: {
      id: string;
      assetId: string;
      publicId: string;
      secureUrl: string;
      format: string;
      width: number;
      height: number;
      resourceType: string;
      createdAt: string;
      updatedAt: string;
      deletedAt: string | null;
    };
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
    createdAt: string; // Changed from Date to string
  };
  messages: Array<{
    id: string;
    content: string;
    type: string;
    isRead: boolean;
    createdAt: string; // Changed from Date to string
    senderId: string;
  }>;
  unreadCount: number;
  isOwner: boolean;
  otherUser: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    image?: {
      id: string;
      assetId: string;
      publicId: string;
      secureUrl: string;
      format: string;
      width: number;
      height: number;
      resourceType: string;
      createdAt: string;
      updatedAt: string;
      deletedAt: string | null;
    };
  };
  updatedAt: string; // Changed from Date to string
}

export interface Message {
  id: string;
  mid: string;
  content: string;
  senderId: string;
  receiverId: string;
  chatRoomId: string;
  type: string;
  isRead: boolean;
  createdAt: string; // Changed from Date to string to match backend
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

export interface QuoteRequest {
  id: string;
  message: string;
  createdAt: string; // Changed from Date to string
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
}

export interface ChatState {
  // Chat rooms
  rooms: ChatRoom[];
  activeRoom: ChatRoom | null;

  // Messages
  messages: Record<string, Message[]>; // chatRoomId -> messages[]

  // Quote requests
  quoteRequests: QuoteRequest[];

  // Quote notifications
  quoteNotifications: boolean;
  tenant: {
    name: string;
  } | null;
  quoteRequestId: string | null;
  chatRoomId: string | null;
  quoteRequestResponded: {
    success: boolean;
    status: string;
    chatRoomId?: string;
  } | null;

  // UI state
  isLoading: boolean;
  isTyping: Record<string, string[]>; // chatRoomId -> typing user IDs

  // Connection state
  isConnected: boolean;
  onlineUsers: Set<string>;

  // Sound notifications
  enableSoundNotifications: boolean;
  setSoundNotifications: (enabled: boolean) => void;
  playMessageSound: () => void;

  // Actions
  setRooms: (rooms: ChatRoom[]) => void;
  addRoom: (room: ChatRoom) => void;
  updateRoom: (roomId: string, updates: Partial<ChatRoom>) => void;
  setActiveRoom: (room: ChatRoom | null) => void;

  // Message actions
  addMessage: (message: Message) => void;
  addOptimisticMessage: (chatRoomId: string, content: string, mid: string, type?: string) => void;
  // updateOptimisticMessage: (chatRoomId: string, tempId: string, realMessage: Message) => void;
  replaceOptimisticMessage: (chatRoomId: string, content: string, realMessage: Message) => void;
  setMessages: (chatRoomId: string, messages: Message[]) => void;
  updateMessage: (chatRoomId: string, messageId: string, updates: Partial<Message>) => void;
  markRoomAsRead: (chatRoomId: string) => void;
  clearChat: (chatRoomId: string) => void;
  reset: () => void;

  // Quote request actions
  setQuoteRequests: (requests: QuoteRequest[]) => void;
  addQuoteRequest: (request: QuoteRequest) => void;
  updateQuoteRequest: (requestId: string, updates: Partial<QuoteRequest>) => void;

  // Quote notification actions
  setQuoteNotifications: (quoteNotifications: boolean) => void;
  setTenant: (tenant: { name: string } | null) => void;
  setQuoteRequestId: (quoteRequestId: string | null) => void;
  setChatRoomId: (chatRoomId: string | null) => void;
  setQuoteRequestResponded: (response: { success: boolean; status: string; chatRoomId?: string } | null) => void;

  // Typing indicators
  setTyping: (chatRoomId: string, userId: string, isTyping: boolean) => void;

  // Connection state
  setConnectionStatus: (isConnected: boolean) => void;
  setOnlineUsers: (users: string[]) => void;
  addOnlineUser: (userId: string) => void;
  removeOnlineUser: (userId: string) => void;

  // Socket operations
  joinRoom: (chatRoomId: string) => void;
  leaveRoom: (chatRoomId: string) => void;
  sendMessage: (chatRoomId: string, content: string, mid: string, type?: 'TEXT' | 'PAYMENT') => void;
  startTyping: (chatRoomId: string) => void;
  stopTyping: (chatRoomId: string) => void;
  markMessageAsRead: (messageId: string) => void;
  getChatRooms: () => void;
  getChatMessages: (chatRoomId: string) => void;
  createQuoteRequest: (data: any) => void;
  respondToQuoteRequest: (data: any) => void;
  getOnlineUsers: () => void;
  getUserStatus: (userId: string) => void;
  resetRoomUnreadCount: (chatRoomId: string) => void;
}

const initialState = {
  rooms: [],
  activeRoom: null,
  messages: {},
  quoteRequests: [],
  quoteNotifications: false,
  tenant: null,
  quoteRequestId: null,
  chatRoomId: null,
  quoteRequestResponded: null,
  isLoading: false,
  isTyping: {},
  isConnected: false,
  onlineUsers: new Set<string>(),
  enableSoundNotifications: true
};

export const useChatStore = create<ChatState>()(
  devtools(
    (set, get) => ({
      ...initialState,

      setRooms: (rooms) => set({ rooms }),

      addRoom: (room) =>
        set((state) => ({
          rooms: [...state.rooms.filter((r) => r.id !== room.id), room]
        })),

      updateRoom: (roomId, updates) =>
        set((state) => ({
          rooms: state.rooms.map((room) => (room.id === roomId ? { ...room, ...updates } : room)),
          activeRoom: state.activeRoom?.id === roomId ? { ...state.activeRoom, ...updates } : state.activeRoom
        })),

      setActiveRoom: (room) =>
        set((state) => {
          // If we're switching to a new room, reset its unread count to 0
          if (room && room.id !== state.activeRoom?.id) {
            if (process.env.NODE_ENV === 'development') {
              console.log('🔄 Switching to new room, resetting unread count:', room.id);
            }

            // Reset unread count for the new room
            const updatedRooms = state.rooms.map((r) => (r.id === room.id ? { ...r, unreadCount: 0 } : r));

            // Update the room object to have 0 unread count
            const updatedRoom = { ...room, unreadCount: 0 };

            return {
              activeRoom: updatedRoom,
              rooms: updatedRooms
            };
          }

          return { activeRoom: room };
        }),

      addMessage: (message) =>
        set((state) => {
          const existingMessages = state.messages[message.chatRoomId] || [];

          // Check if message already exists to prevent duplication
          const messageExists = existingMessages.some((msg) => msg.id === message.id);
          if (messageExists) {
            return state; // Don't add duplicate messages
          }

          const updatedMessages = [...existingMessages, message];

          // Get current user ID from auth store
          const currentUser = useAuthStore.getState().user;
          const isOwnMessage = message.senderId === currentUser?.id;
          const isActiveRoom = state.activeRoom?.id === message.chatRoomId;

          // Update room's last message and unread count
          const updatedRooms = state.rooms.map((room) => {
            if (room.id === message.chatRoomId) {
              // Smart unread count logic:
              // - If it's our own message: don't increment unread count
              // - If it's someone else's message AND we're NOT in this room: increment unread count
              // - If we're currently in this room: don't increment unread count (always 0)
              let newUnreadCount = room.unreadCount;

              if (!isOwnMessage && !isActiveRoom) {
                // Someone else sent a message and we're NOT in this room
                newUnreadCount = room.unreadCount + 1;
              } else {
                // Either our message OR we're in this room, so unread count stays 0
                newUnreadCount = 0;
              }

              if (process.env.NODE_ENV === 'development') {
                console.log('📊 Unread count update:', {
                  room: room.id,
                  messageFrom: isOwnMessage ? 'self' : 'other',
                  isActiveRoom,
                  oldCount: room.unreadCount,
                  newCount: newUnreadCount,
                  reason: isOwnMessage ? 'own message' : isActiveRoom ? 'in active room' : 'new message from other'
                });
              }

              return {
                ...room,
                messages: [message, ...room.messages.slice(0, -1)], // Replace last message
                unreadCount: newUnreadCount,
                updatedAt: message.createdAt
              };
            }
            return room;
          });

          // Update active room if it's the same room
          let updatedActiveRoom = state.activeRoom;
          if (state.activeRoom?.id === message.chatRoomId) {
            updatedActiveRoom = {
              ...state.activeRoom,
              messages: [message, ...state.activeRoom.messages.slice(0, -1)],
              unreadCount: 0 // Active room should ALWAYS have 0 unread count
            };
          }

          const result = {
            messages: { ...state.messages, [message.chatRoomId]: updatedMessages },
            rooms: updatedRooms,
            activeRoom: updatedActiveRoom
          };

          // Play sound notification for new messages from others
          if (!isOwnMessage) {
            if (process.env.NODE_ENV === 'development') {
              console.log('🔊 Playing sound notification for message from other user');
            }
            // Play sound for messages from others
            setTimeout(() => {
              useChatStore.getState().playMessageSound();
            }, 100);
          }

          return result;
        }),

      // Add optimistic message (temporary message before server confirmation)
      addOptimisticMessage: (chatRoomId: string, content: string, mid: string, type: string = 'TEXT') =>
        set((state) => {
          if (process.env.NODE_ENV === 'development') {
            console.log('Adding optimistic message:', { chatRoomId, content, type });
          }

          const tempMessage = {
            id: mid,
            mid,
            content,
            senderId: 'currentUser', // Will be replaced with actual user ID
            receiverId: '',
            chatRoomId,
            type,
            isRead: false,
            createdAt: new Date().toISOString(),
            sender: { id: 'currentUser', firstName: '', lastName: '', image: undefined },
            receiver: { id: '', firstName: '', lastName: '', image: undefined },
            chatRoom: { id: chatRoomId, property: { id: '', name: '', slug: '' } }
          };

          const existingMessages = state.messages[chatRoomId] || [];
          const updatedMessages = [...existingMessages, tempMessage];

          if (process.env.NODE_ENV === 'development') {
            console.log('Updated messages for room:', chatRoomId, updatedMessages);
          }

          return {
            messages: { ...state.messages, [chatRoomId]: updatedMessages }
          };
        }),

      // // Update temporary message with real message data
      // updateOptimisticMessage: (chatRoomId: string, tempId: string, realMessage: Message) =>
      //   set((state) => {
      //     const existingMessages = state.messages[chatRoomId] || [];
      //     const updatedMessages = existingMessages.map((msg) => (msg.id === tempId ? realMessage : msg));

      //     return {
      //       messages: { ...state.messages, [chatRoomId]: updatedMessages }
      //     };
      //   }),

      // Replace optimistic message with real message by content and timestamp
      replaceOptimisticMessage: (chatRoomId: string, content: string, realMessage: Message) =>
        set((state) => {
          const existingMessages = state.messages[chatRoomId] || [];

          // Find and replace the optimistic message with the same content
          const updatedMessages = existingMessages.map((msg) => {
            if (msg.mid === realMessage.mid) {
              return realMessage;
            }
            return msg;
          });

          return {
            messages: { ...state.messages, [chatRoomId]: updatedMessages }
          };
        }),

      setMessages: (chatRoomId, messages) =>
        set((state) => ({
          messages: { ...state.messages, [chatRoomId]: messages }
        })),

      updateMessage: (chatRoomId, messageId, updates) =>
        set((state) => ({
          messages: {
            ...state.messages,
            [chatRoomId]: (state.messages[chatRoomId] || []).map((msg) => (msg.id === messageId ? { ...msg, ...updates } : msg))
          }
        })),

      markMessageAsRead: (messageId) =>
        set((state) => {
          const updatedMessages = { ...state.messages };

          // Find and update the specific message in the correct room
          Object.keys(updatedMessages).forEach((chatRoomId) => {
            updatedMessages[chatRoomId] = updatedMessages[chatRoomId].map((msg) => (msg.id === messageId ? { ...msg, isRead: true } : msg));
          });

          return { messages: updatedMessages };
        }),

      setQuoteRequests: (requests) => set({ quoteRequests: requests }),

      addQuoteRequest: (request) =>
        set((state) => ({
          quoteRequests: [request, ...state.quoteRequests]
        })),

      updateQuoteRequest: (requestId, updates) =>
        set((state) => ({
          quoteRequests: state.quoteRequests.map((req) => (req.id === requestId ? { ...req, ...updates } : req))
        })),

      setQuoteNotifications: (quoteNotifications) => set({ quoteNotifications }),
      setTenant: (tenant) => set({ tenant }),
      setQuoteRequestId: (quoteRequestId) => set({ quoteRequestId }),
      setChatRoomId: (chatRoomId) => set({ chatRoomId }),
      setQuoteRequestResponded: (response) => set({ quoteRequestResponded: response }),

      setTyping: (chatRoomId, userId, isTyping) =>
        set((state) => {
          const currentTyping = state.isTyping[chatRoomId] || [];
          const updatedTyping = isTyping ? [...currentTyping.filter((id) => id !== userId), userId] : currentTyping.filter((id) => id !== userId);

          if (process.env.NODE_ENV === 'development') {
            console.log('🔄 setTyping called:', {
              room: chatRoomId,
              user: userId,
              isTyping: isTyping,
              before: currentTyping,
              after: updatedTyping,
              action: isTyping ? 'ADDED to typing' : 'REMOVED from typing'
            });
          }

          return {
            isTyping: { ...state.isTyping, [chatRoomId]: updatedTyping }
          };
        }),

      setConnectionStatus: (isConnected) => set({ isConnected }),

      setOnlineUsers: (users) => set({ onlineUsers: new Set(users) }),

      addOnlineUser: (userId) =>
        set((state) => {
          if (process.env.NODE_ENV === 'development') {
            console.log('➕ Adding user to online list:', {
              userId,
              wasOnline: state.onlineUsers.has(userId),
              currentCount: state.onlineUsers.size,
              newCount: state.onlineUsers.size + 1
            });
          }
          return {
            onlineUsers: new Set([...Array.from(state.onlineUsers), userId])
          };
        }),

      removeOnlineUser: (userId) =>
        set((state) => {
          if (process.env.NODE_ENV === 'development') {
            console.log('➖ Removing user from online list:', {
              userId,
              wasOnline: state.onlineUsers.has(userId),
              currentCount: state.onlineUsers.size,
              newCount: state.onlineUsers.size - 1
            });
          }
          const newSet = new Set(state.onlineUsers);
          newSet.delete(userId);
          return { onlineUsers: newSet };
        }),

      markRoomAsRead: (chatRoomId) =>
        set((state) => ({
          rooms: state.rooms.map((room) => (room.id === chatRoomId ? { ...room, unreadCount: 0 } : room)),
          activeRoom: state.activeRoom?.id === chatRoomId ? { ...state.activeRoom, unreadCount: 0 } : state.activeRoom
        })),

      clearChat: (chatRoomId) =>
        set((state) => ({
          messages: { ...state.messages, [chatRoomId]: [] }
        })),

      // Socket operations
      joinRoom: (chatRoomId: string) => {
        if (socketInstance?.connected) {
          if (process.env.NODE_ENV === 'development') {
            console.log('Joining room:', chatRoomId);
          }

          // Join the room
          socketInstance.emit('joinRoom', chatRoomId);

          // IMMEDIATELY reset unread count to 0 when joining
          useChatStore.getState().resetRoomUnreadCount(chatRoomId);

          // After joining, sync read status by fetching fresh messages
          setTimeout(() => {
            if (process.env.NODE_ENV === 'development') {
              console.log('🔄 Syncing read status after joining room...');
            }
            useChatStore.getState().getChatMessages(chatRoomId);
          }, 1000); // Wait for backend to process room join
        }
      },
      syncReadStatus: (chatRoomId: string) => {
        if (socketInstance?.connected) {
          if (process.env.NODE_ENV === 'development') {
            console.log('🔄 Smart read status sync for room:', chatRoomId);
          }

          // Get fresh messages to sync read status
          useChatStore.getState().getChatMessages(chatRoomId);
        }
      },
      leaveRoom: (chatRoomId: string) => {
        if (socketInstance?.connected) {
          if (process.env.NODE_ENV === 'development') {
            console.log('Leaving room:', chatRoomId);
          }
          socketInstance.emit('leaveRoom', { chatRoomId });
        }
      },
      sendMessage: (chatRoomId: string, content: string, mid: string, type: 'TEXT' | 'PAYMENT' = 'TEXT') => {
        if (socketInstance?.connected) {
          if (process.env.NODE_ENV === 'development') {
            console.log('Sending message:', { chatRoomId, content, type });
          }
          socketInstance.emit('sendMessage', { chatRoomId, content, type, mid });
          useChatStore.getState().addOptimisticMessage(chatRoomId, content, mid, type);
        } else {
          console.warn('Socket not connected, cannot send message');
        }
      },
      startTyping: (chatRoomId: string) => {
        if (socketInstance?.connected) {
          if (process.env.NODE_ENV === 'development') {
            console.log('🚀 SENDING startTyping:', {
              room: chatRoomId,
              action: 'START typing',
              timestamp: new Date().toLocaleTimeString()
            });
          }
          socketInstance.emit('typing', { chatRoomId, isTyping: true });
        } else {
          if (process.env.NODE_ENV === 'development') {
            console.log('❌ Cannot send startTyping - socket not connected');
          }
        }
      },
      stopTyping: (chatRoomId: string) => {
        if (socketInstance?.connected) {
          if (process.env.NODE_ENV === 'development') {
            console.log('🛑 SENDING stopTyping:', {
              room: chatRoomId,
              action: 'STOP typing',
              timestamp: new Date().toLocaleTimeString()
            });
          }
          socketInstance.emit('typing', { chatRoomId, isTyping: false });
        } else {
          if (process.env.NODE_ENV === 'development') {
            console.log('❌ Cannot send stopTyping - socket not connected');
          }
        }
      },
      getChatRooms: () => {
        if (socketInstance?.connected) {
          socketInstance.emit('getChatRooms');
        }
      },
      getChatMessages: (chatRoomId: string) => {
        if (socketInstance?.connected) {
          socketInstance.emit('getChatMessages', chatRoomId);
        }
      },
      createQuoteRequest: (data: any) => {
        if (socketInstance?.connected) {
          if (process.env.NODE_ENV === 'development') {
            console.log('Creating quote request:', data);
          }
          socketInstance.emit('createQuoteRequest', data);
        }
      },
      respondToQuoteRequest: (data: any) => {
        if (socketInstance?.connected) {
          if (socketInstance?.connected) {
            if (process.env.NODE_ENV === 'development') {
              console.log('Responding to quote request:', data);
            }
            socketInstance.emit('respondToQuoteRequest', data);
          }
        }
      },
      getOnlineUsers: () => {
        if (socketInstance?.connected) {
          socketInstance.emit('getOnlineUsers');
        }
      },
      getUserStatus: (userId: string) => {
        if (socketInstance?.connected) {
          socketInstance.emit('getUserStatus', userId);
        }
      },

      reset: () => set(initialState),
      resetRoomUnreadCount: (chatRoomId: string) =>
        set((state) => {
          if (process.env.NODE_ENV === 'development') {
            console.log('🔄 Immediately resetting unread count for room:', chatRoomId);
          }

          // Update room unread count to 0
          const updatedRooms = state.rooms.map((room) => (room.id === chatRoomId ? { ...room, unreadCount: 0 } : room));

          // Update active room if it's the same room
          const updatedActiveRoom = state.activeRoom?.id === chatRoomId ? { ...state.activeRoom, unreadCount: 0 } : state.activeRoom;

          return {
            rooms: updatedRooms,
            activeRoom: updatedActiveRoom
          };
        }),

      // Sound notification functions
      enableSoundNotifications: true,

      setSoundNotifications: (enabled: boolean) => set({ enableSoundNotifications: enabled }),

      // Play message notification sound
      playMessageSound: () => {
        const state = get();
        if (!state.enableSoundNotifications) return;

        try {
          // Create a pleasant notification sound
          const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

          // Resume audio context if it's suspended (common after page refresh)
          if (audioContext.state === 'suspended') {
            audioContext.resume();
          }

          const playNote = (frequency: number, startTime: number, duration: number, volume: number) => {
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(frequency, startTime);
            gainNode.gain.setValueAtTime(volume, startTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

            oscillator.start(startTime);
            oscillator.stop(startTime + duration);
          };

          const baseTime = audioContext.currentTime;

          // Play a pleasant "message received" melody: C-E-G (ascending)
          playNote(261.63, baseTime, 0.15, 0.6); // C4
          playNote(329.63, baseTime + 0.1, 0.15, 0.7); // E4
          playNote(392.0, baseTime + 0.2, 0.2, 0.8); // G4

          if (process.env.NODE_ENV === 'development') {
            console.log('🔊 Message notification sound played');
          }
        } catch (error) {
          if (process.env.NODE_ENV === 'development') {
            console.warn('Could not play notification sound:', error);
          }
        }
      }
    }),
    { name: 'chat-store' }
  )
);
