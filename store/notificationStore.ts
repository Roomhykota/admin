import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export interface Notification {
  id: string;
  userId: string;
  createdAt: string;
  dealDone: boolean;
  isRead: boolean;
  message: string;
  quoteRequest?: {
    id: string;
    quoteRequestId: string;
    title: string;
    type: string;
    updatedAt: string;
    userId: string;
  };
  // Legacy fields for backward compatibility
  title?: string;
  type?: 'QUOTE_REQUEST' | 'DEAL_UPDATE' | 'SYSTEM' | 'CHAT_MESSAGE';
  quoteRequestId?: string;
  chatRoomId?: string;
  sender?: {
    id: string;
    firstName: string;
    lastName: string;
    image?: { secureUrl: string };
  };
  propertyName?: string;
  roomDetails?: string;
  price?: number;
}

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  hasMore: boolean;
  currentPage: number;

  // Actions
  setNotifications: (notifications: Notification[]) => void;
  addNotification: (notification: Notification) => void;
  addNotifications: (notifications: Notification[]) => void;
  markAsRead: (notificationId: string) => void;
  markAllAsRead: () => void;
  removeNotification: (notificationId: string) => void;
  clearNotifications: () => void;
  setLoading: (loading: boolean) => void;
  setHasMore: (hasMore: boolean) => void;
  setCurrentPage: (page: number) => void;
  incrementPage: () => void;
}

const initialState = {
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  hasMore: true,
  currentPage: 1
};

export const useNotificationStore = create<NotificationState>()(
  devtools(
    (set, get) => ({
      ...initialState,

      setNotifications: (notifications) => {
        // Ensure notifications is an array
        if (!Array.isArray(notifications)) {
          console.warn('setNotifications: notifications is not an array:', notifications);
          return;
        }

        const unreadCount = notifications.filter((n) => !n.isRead).length;
        set({ notifications, unreadCount });
      },

      addNotification: (notification) => {
        set((state) => {
          // Ensure notification is a valid object
          if (!notification || typeof notification !== 'object' || !notification.id) {
            console.warn('addNotification: invalid notification object:', notification);
            return state;
          }

          const exists = state.notifications.some((n) => n.id === notification.id);
          if (exists) return state;

          const newNotifications = [notification, ...state.notifications];
          const unreadCount = newNotifications.filter((n) => !n.isRead).length;

          return {
            notifications: newNotifications,
            unreadCount
          };
        });
      },

      addNotifications: (newNotifications) => {
        set((state) => {
          // Ensure newNotifications is an array
          if (!Array.isArray(newNotifications)) {
            console.warn('addNotifications: newNotifications is not an array:', newNotifications);
            return state;
          }

          const existingIds = new Set(state.notifications.map((n) => n.id));
          const uniqueNewNotifications = newNotifications.filter((n) => !existingIds.has(n.id));

          const allNotifications = [...state.notifications, ...uniqueNewNotifications];
          const unreadCount = allNotifications.filter((n) => !n.isRead).length;

          return {
            notifications: allNotifications,
            unreadCount
          };
        });
      },

      markAsRead: (notificationId) => {
        set((state) => {
          const updatedNotifications = state.notifications.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n));
          const unreadCount = updatedNotifications.filter((n) => !n.isRead).length;

          return {
            notifications: updatedNotifications,
            unreadCount
          };
        });
      },

      markAllAsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
          unreadCount: 0
        }));
      },

      removeNotification: (notificationId) => {
        set((state) => {
          const updatedNotifications = state.notifications.filter((n) => n.id !== notificationId);
          const unreadCount = updatedNotifications.filter((n) => !n.isRead).length;

          return {
            notifications: updatedNotifications,
            unreadCount
          };
        });
      },

      clearNotifications: () => set(initialState),

      setLoading: (loading) => set({ isLoading: loading }),

      setHasMore: (hasMore) => set({ hasMore }),

      setCurrentPage: (page) => set({ currentPage: page }),

      incrementPage: () => set((state) => ({ currentPage: state.currentPage + 1 })),

      // Utility function to recalculate unread count
      recalculateUnreadCount: () => {
        set((state) => {
          const unreadCount = state.notifications.filter((n) => !n.isRead).length;
          return { unreadCount };
        });
      }
    }),
    { name: 'notification-store' }
  )
);
