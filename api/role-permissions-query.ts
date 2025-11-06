import axiosInstance from '@/lib/axios';
import { useMutation, useQuery } from '@tanstack/react-query';

export const useGetPermissions = () => {
  return useQuery({
    queryKey: ['permission'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/permissions');
      return data.data;
    }
  });
};

export const useGetRoles = (query?: Record<string, any>) => {
  return useQuery({
    queryKey: ['role', 'user', query],
    queryFn: async () => {
      const params = new URLSearchParams(query as Record<string, string>);
      const { data } = await axiosInstance.get(`/roles?${params.toString()}`);
      return data.data;
    }
  });
};

export const useCreateRole = () => {
  return useMutation({
    mutationKey: ['role'],
    mutationFn: async ({ title, permissions }: { title: string; permissions: string[] }) => {
      const { data } = await axiosInstance.post('/role', {
        title,
        permissions
      });
      return data.data;
    }
  });
};

export const useUpdatePermissions = () => {
  return useMutation({
    mutationKey: ['role', 'user'],
    mutationFn: async (data: { roleId: string; payload: any }) => {
      const { data: responseData } = await axiosInstance.patch(`/role/${data.roleId}/permissions`, data.payload);
      return responseData.data;
    }
  });
};

export const useGetRole = (id: string) => {
  return useQuery({
    queryKey: ['role', id],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/role/${id}`);
      return data.data;
    }
  });
};

export const useDeleteRole = () => {
  return useMutation({
    mutationKey: ['role'],
    mutationFn: async (id: string) => {
      const { data } = await axiosInstance.delete(`/role/${id}`);
      return data.data;
    }
  });
};

export const useAssignRole = () => {
  return useMutation({
    mutationKey: ['user', 'role'],
    mutationFn: async (data: { userId: string; roleId: string }) => {
      const { data: responseData } = await axiosInstance.patch('/assign-role', data);
      return responseData;
    }
  });
};
