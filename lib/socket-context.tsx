'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/store/userStore';
import { useChatStore, setSocketInstance } from '@/store/chatStore';

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false
});

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);

  // Get store actions
  const setConnectionStatus = useChatStore((state) => state.setConnectionStatus);

  // Get tokens from auth store
  const accessToken = useAuthStore((state) => state.accessToken);
  const refreshToken = useAuthStore((state) => state.refreshToken);

  useEffect(() => {
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'https://api.roomhy.com';

    // Don't try to connect if no tokens
    if (!accessToken) {
      // Clean up existing socket if tokens are removed
      if (socket) {
        if (process.env.NODE_ENV === 'development') {
          console.log('Socket context - Tokens removed, disconnecting socket');
        }
        socket.disconnect();
        setSocket(null);
        setIsConnected(false);
        setIsConnecting(false);
        setConnectionStatus(false);
      }
      return;
    }

    // Don't create a new socket if we already have one or are connecting
    if (socket || isConnecting) {
      return;
    }

    if (process.env.NODE_ENV === 'development') {
      console.log('Socket context - Initializing socket connection...');
    }
    setIsConnecting(true);

    // Initialize socket connection with more robust configuration
    const socketInstance = io(socketUrl, {
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      transports: ['polling', 'websocket'],
      path: '/socket.io/',
      withCredentials: true,
      timeout: 20000, // 20 second timeout
      auth: {
        accessToken: accessToken,
        refreshToken: refreshToken,
        appType: 'admin'
      }
    });

    // Set up basic connection event listeners
    socketInstance.on('connect', () => {
      if (process.env.NODE_ENV === 'development') {
        console.log('Socket context - Connected to socket successfully');
      }
      setIsConnected(true);
      setIsConnecting(false);
      setConnectionStatus(true);

      // Get online users and user status on initial connection
      setTimeout(() => {
        if (process.env.NODE_ENV === 'development') {
          console.log('🔄 Getting online users on initial connection...');
        }
        useChatStore.getState().getOnlineUsers();
        const currentUser = useAuthStore.getState().user;
        if (currentUser?.id) {
          useChatStore.getState().getUserStatus(currentUser.id);
        }
      }, 500);
    });

    socketInstance.on('connect_error', (error) => {
      if (process.env.NODE_ENV === 'development') {
        console.log('Socket context - Error connecting to socket:', error);
      }
      setIsConnected(false);
      setIsConnecting(false);
      setConnectionStatus(false);
    });

    socketInstance.on('disconnect', (reason) => {
      if (process.env.NODE_ENV === 'development') {
        console.log('Socket context - Disconnected:', reason);
      }
      setIsConnected(false);
      setIsConnecting(false);
      setConnectionStatus(false);
    });

    socketInstance.on('reconnect', (attemptNumber) => {
      if (process.env.NODE_ENV === 'development') {
        console.log('Socket context - Reconnected after', attemptNumber, 'attempts');
      }
      setIsConnected(true);
      setIsConnecting(false);
      setConnectionStatus(true);

      // Restore user presence and get updated online users after reconnection
      setTimeout(() => {
        if (process.env.NODE_ENV === 'development') {
          console.log('🔄 Restoring user presence after reconnection...');
        }
        // Get updated online users list
        useChatStore.getState().getOnlineUsers();
        // Get current user status
        const currentUser = useAuthStore.getState().user;
        if (currentUser?.id) {
          useChatStore.getState().getUserStatus(currentUser.id);
        }
      }, 1000); // Small delay to ensure connection is stable
    });

    setSocket(socketInstance);

    // Initialize socket event listeners in the store
    setSocketInstance(socketInstance);

    // Cleanup on unmount
    return () => {
      if (process.env.NODE_ENV === 'development') {
        console.log('Socket context - Cleaning up socket connection');
      }
      socketInstance.disconnect();
      setSocket(null);
      setIsConnected(false);
      setIsConnecting(false);
      setConnectionStatus(false);

      // Clear socket instance in store
      setSocketInstance(null);
    };
  }, [accessToken, refreshToken, setConnectionStatus]); // Removed socket and isConnecting from dependencies

  return <SocketContext.Provider value={{ socket, isConnected }}>{children}</SocketContext.Provider>;
}
