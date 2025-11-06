import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Review } from '@/constants/data';
import axiosInstance from '@/lib/axios';

// Get reviews with filters
export const useGetReviews = (filters: Record<string, any>) => {
  return useQuery({
    queryKey: ['reviews', filters],
    queryFn: async () => {
      const params: Record<string, string> = {};
      if (filters.page) params.page = filters.page;
      if (filters.limit) params.limit = filters.limit;
      if (filters.search) params.search = filters.search;
      if (filters.propertyId) params.propertyId = filters.propertyId;
      if (filters.tenantId) params.tenantId = filters.tenantId;
      if (filters.dateFrom) params.dateFrom = filters.dateFrom;
      if (filters.dateTo) params.dateTo = filters.dateTo;
      if (filters.rating) params.rating = filters.rating;
      if (filters.ratings && filters.ratings.length > 0) params.ratings = filters.ratings.join(',');
      if (filters.sortBy) params.sortBy = filters.sortBy;
      if (filters.sortOrder) params.sortOrder = filters.sortOrder;
      const { data } = await axiosInstance.get(`/reviews`, { params });
      return data;
    },
    staleTime: 1000 // 1s, adjust as needed
  });
};

// Get review stats
export const useGetReviewStats = () => {
  return useQuery({
    queryKey: ['review-stats'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/reviews/stats');
      return data;
    }
  });
};

// Update review
export const useUpdateReview = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['review-update'],
    mutationFn: async ({ id, payload }: { id: string; payload: { rating: number; review: string } }) => {
      const { data } = await axiosInstance.patch(`/reviews/${id}`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      queryClient.invalidateQueries({ queryKey: ['review-stats'] });
    }
  });
};

// Delete review
export const useDeleteReview = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['review-delete'],
    mutationFn: async (id: string) => {
      const { data } = await axiosInstance.delete(`/reviews/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      queryClient.invalidateQueries({ queryKey: ['review-stats'] });
    }
  });
};
