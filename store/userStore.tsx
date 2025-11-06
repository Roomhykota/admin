import { User } from '@/types';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface IAuth {
  user: User | null;
  setUser: (user: User | null) => void;
  permissions: string[];
  setPermissions: (permissions: string[]) => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
  accessToken: string | null;
  setAccessToken: (accessToken: string | null) => void;
  refreshToken: string | null;
  setRefreshToken: (refreshToken: string | null) => void;
}

export const useAuthStore = create<IAuth>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user, loading: false }),
      permissions: [],
      setPermissions: (permissions) => set({ permissions }),
      loading: true,
      setLoading: (loading) => set({ loading }),
      accessToken: null,
      setAccessToken: (accessToken) => set({ accessToken }),
      refreshToken: null,
      setRefreshToken: (refreshToken) => set({ refreshToken })
    }),
    { name: 'roomhy-session' }
  )
);
