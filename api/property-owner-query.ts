import axiosInstance from '@/lib/axios';
import { useMutation, useQuery } from '@tanstack/react-query';

// in this file client is the property owner and role is the PROPERTY_OWNER role in the system

export const useCreatePropertyOwner = () => {
  return useMutation({
    mutationKey: ['user', 'role'],
    mutationFn: async (formData: FormData) => {
      const { data } = await axiosInstance.post('/property-owner', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return data.data;
    }
  });
};

export const useUpdatePropertyOwner = () => {
  return useMutation({
    mutationKey: ['user', 'role'],
    mutationFn: async ({ formData, id }: { formData: FormData; id: string }) => {
      const { data } = await axiosInstance.put(`/property-owner/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return data.data;
    }
  });
};

export const useGetPropertyOwners = (query?: Record<string, any>) => {
  return useQuery({
    queryKey: ['user', 'role', query],
    queryFn: async () => {
      const params = new URLSearchParams(query as Record<string, string>);
      const { data } = await axiosInstance.get(`/property-owners?${params.toString()}`);
      return data.data;
    }
  });
};

export const useGetOwner = (id: string) => {
  return useQuery({
    queryKey: ['user', 'role', 'property-owner', id],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/property-owner/${id}`);
      return data.data;
    }
  });
};

// Property Owner Dashboard API
export const useGetPropertyOwnerDashboard = () => {
  return useQuery({
    queryKey: ['property-owner-dashboard'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/property-owner-dashboard');
      return data;
    }
  });
};
