import axiosInstance from '@/lib/axios';
import { useNotificationStore } from '@/store/notificationStore';
import { useMutation, useQuery } from '@tanstack/react-query';

export const useDashboardLogin = () => {
  return useMutation({
    mutationKey: ['user'],
    mutationFn: async (payload: { email: string; password: string }) => {
      const { data } = await axiosInstance.post(`/login`, payload, {
        headers: {
          'Content-Type': 'application/json'
        },
        withCredentials: true
      });
      return data.data;
    }
  });
};

export const useForgotPassword = () => {
  return useMutation({
    mutationKey: ['user', 'forgot-password'],
    mutationFn: async (payload: { email: string }) => {
      const { data } = await axiosInstance.post(`/reset-password-link`, payload, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      return data;
    }
  });
};

export const useCreateTeam = () => {
  return useMutation({
    mutationKey: ['user'],
    mutationFn: async (payload: any) => {
      const { data } = await axiosInstance.post('/team', payload, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      return data.data;
    }
  });
};

export const useGetTeams = (query?: Record<string, any>) => {
  return useQuery({
    queryKey: ['user', 'role', query],
    queryFn: async () => {
      const params = new URLSearchParams(query as Record<string, string>);
      const { data } = await axiosInstance.get(`/teams?${params.toString()}`);
      return data.data;
    }
  });
};

export const useCreateTenant = () => {
  return useMutation({
    mutationKey: ['user'],
    mutationFn: async (formData: any) => {
      const { data } = await axiosInstance.post('/tenant', formData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      return data.data;
    }
  });
};

export const useGetTenants = (query?: Record<string, any>) => {
  return useQuery({
    queryKey: ['user', query?.page, query?.limit, query?.sortBy, query?.sortOrder],
    queryFn: async () => {
      const params = new URLSearchParams(query as Record<string, string>);
      const { data } = await axiosInstance.get(`/tenants?${params.toString()}`);
      return data.data;
    }
  });
};

export const useGetTenantRecords = (query?: Record<string, any>) => {
  return useQuery({
    queryKey: ['user', query?.page, query?.limit, query?.sortBy, query?.sortOrder],
    queryFn: async () => {
      const params = new URLSearchParams(query as Record<string, string>);
      const { data } = await axiosInstance.get(`/tenant-records?${params.toString()}`);
      return data.data;
    }
  });
};

export const useGetTenantRecord = (id: string) => {
  return useQuery({
    queryKey: ['tenant-record', id],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/tenant-records/${id}`);
      return data.data;
    },
    enabled: !!id
  });
};

export const useGetTenant = (id: string) => {
  return useQuery({
    queryKey: ['user', id],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/tenant/${id}`);
      return data.data;
    }
  });
};
export const useUpdateTenant = (id: string) => {
  return useMutation({
    mutationKey: ['user', id],
    mutationFn: async (formData: any) => {
      const { data } = await axiosInstance.patch(`/tenant/${id}`, formData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      return data;
    }
  });
};

export const useDeleteUser = () => {
  return useMutation({
    mutationKey: ['user', 'role'],
    mutationFn: async (id: string) => {
      const { data } = await axiosInstance.delete(`/team/${id}`);
      return data.data;
    }
  });
};

export const useLogout = () => {
  return useMutation({
    mutationFn: async () => {
      try {
        const response = await axiosInstance.post(`/logout`, {
          withCredentials: true
        });
        return response.data.data;
      } catch (error: any) {
        throw new Error(error?.response?.data?.message || 'Request failed');
      }
    }
  });
};

export const useGetProfile = () => {
  return useQuery({
    queryKey: ['user'],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/me`);
      return data.data;
    }
  });
};

export const useUpdateProfile = () => {
  return useMutation({
    mutationKey: ['user'],
    mutationFn: async (formData: FormData) => {
      const { data } = await axiosInstance.patch(`/profile`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return data.data;
    }
  });
};

export const useGetNotification = (page = 1, limit = 20) => {
  const { addNotifications } = useNotificationStore();
  return useQuery({
    queryKey: ['notification', page, limit],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/noti`, {
        params: { page, limit }
      });
      addNotifications(data.data.data);
      return data.data;
    }
  });
};
