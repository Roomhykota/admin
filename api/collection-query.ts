import axiosInstance from '@/lib/axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Collection, CollectionFilters, CreateCollectionPayload, UpdateCollectionPayload } from '@/constants/data';

// Get collections with filters
export const useGetCollections = (filters: CollectionFilters) => {
  return useQuery({
    queryKey: ['collections', filters],
    queryFn: async () => {
      const params: Record<string, string> = {};
      if (filters.page) params.page = filters.page.toString();
      if (filters.limit) params.limit = filters.limit.toString();
      if (filters.search) params.search = filters.search;
      if (filters.status) params.status = filters.status;
      if (filters.createdBy) params.createdBy = filters.createdBy;
      if (filters.dateFrom) params.dateFrom = filters.dateFrom;
      if (filters.dateTo) params.dateTo = filters.dateTo;
      if (filters.sortBy) params.sortBy = filters.sortBy;
      if (filters.sortOrder) params.sortOrder = filters.sortOrder;

      const { data } = await axiosInstance.get('/collections', { params });
      return data;
    },
    staleTime: 1000 * 60 * 5 // 5 minutes
  });
};

// Get single collection
export const useGetCollection = (id: string) => {
  return useQuery({
    queryKey: ['collection', id],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/collections/${id}`);
      return data.data;
    },
    enabled: !!id
  });
};

// Create collection
export const useCreateCollection = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['collection'],
    mutationFn: async (payload: CreateCollectionPayload) => {
      const { data } = await axiosInstance.post('/collections', payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      toast.success('Collection created successfully');
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || 'Failed to create collection';
      toast.error(errorMessage);
    }
  });
};

// Update collection
export const useUpdateCollection = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['collection'],
    mutationFn: async ({ id, payload }: { id: string; payload: UpdateCollectionPayload }) => {
      const { data } = await axiosInstance.patch(`/collections/${id}`, payload);
      return data.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      queryClient.invalidateQueries({ queryKey: ['collection', id] });
      toast.success('Collection updated successfully');
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || 'Failed to update collection';
      toast.error(errorMessage);
    }
  });
};

// Delete collection
export const useDeleteCollection = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['collection'],
    mutationFn: async (id: string) => {
      const { data } = await axiosInstance.delete(`/collections/${id}`);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      toast.success('Collection deleted successfully');
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || 'Failed to delete collection';
      toast.error(errorMessage);
    }
  });
};

// Get collections statistics
export const useGetCollectionStats = () => {
  return useQuery({
    queryKey: ['collection-stats'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/collections/stats');
      return data;
    },
    staleTime: 1000 * 60 * 5 // 5 minutes
  });
};
