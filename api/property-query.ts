import { usePropertyTableFilters } from '@/app/dashboard/properties/_components/property-table/use-property-table-filters';
import axiosInstance from '@/lib/axios';
import { useMutation, useQuery } from '@tanstack/react-query';

export const useCreateProperty = () => {
  return useMutation({
    mutationKey: ['property'],
    mutationFn: async (formData: FormData) => {
      const { data } = await axiosInstance.post('/property', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return data.data;
    }
  });
};

export const useGetProperties = (query?: Record<string, any>) => {
  const { status } = usePropertyTableFilters();
  return useQuery({
    queryKey: ['property', query, status],
    queryFn: async () => {
      const params = new URLSearchParams(query as Record<string, string>);
      const { data } = await axiosInstance.get(`/admin/properties?${params.toString()}&status=${status}`);
      return data.data;
    }
  });
};

export const useGetAllProperties = () => {
  return useQuery({
    queryKey: ['all-properties'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/properties', {
        params: {
          page: 1,
          limit: 1000
        }
      });
      return data.data;
    }
  });
};

export const useGetAllAdminProperties = (searchText?: string, page: number = 1) => {
  return useQuery({
    queryKey: ['all-admin-properties', searchText, page],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/admin/properties', {
        params: {
          page,
          limit: 10,
          searchText: searchText || undefined
        }
      });
      return data.data;
    },
    enabled: true, // Always enable the query
    staleTime: 5 * 60 * 1000 // 5 minutes
  });
};

export const useGetProperty = (id: string) => {
  return useQuery({
    queryKey: ['property', id],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/property/${id}`);
      return data.data;
    },
    enabled: !!id
  });
};

export const useUpdatePropertyInfo = (id: string) => {
  return useMutation({
    mutationKey: ['property'],
    mutationFn: async (formData: any) => {
      const { data } = await axiosInstance.put(`/property/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return data.data;
    }
  });
};

export const useUpdatePropertyPhotos = (id: string) => {
  return useMutation({
    mutationKey: ['property'],

    mutationFn: async (formData: FormData) => {
      const { data } = await axiosInstance.patch(`/property-images/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return data.data;
    }
  });
};

export const useChangePropertyStatus = (id: string) => {
  return useMutation({
    mutationKey: ['property'],
    mutationFn: async (payload: { status: string }) => {
      const { data } = await axiosInstance.patch(`/property/${id}/status`, payload);
      return data.data;
    }
  });
};

export const useGetAmenities = () => {
  return useQuery({
    queryKey: ['amenity'],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/amenities`, {
        params: {
          page: 1,
          limit: 1000
        }
      });
      return data.data;
    }
  });
};
