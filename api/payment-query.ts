import axiosInstance from '@/lib/axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

// Payment creation mutation
export const useCreatePayment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['payment'],
    mutationFn: async (formData: FormData) => {
      const { data } = await axiosInstance.post('/payment', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      toast.success('Payment created successfully');
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || 'Failed to create payment';
      toast.error(errorMessage);
    }
  });
};

// Get payments query with comprehensive filtering
export const useGetPayments = (filters?: {
  status?: 'PAID' | 'DUE';
  startDate?: string;
  endDate?: string;
  paymentMode?: 'ONLINE' | 'CASH';
  page?: string;
  limit?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}) => {
  return useQuery({
    queryKey: ['payments', filters],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/payments', {
        params: filters
      });
      return data.data;
    }
  });
};

// Get payment by ID
export const useGetPayment = (id: string) => {
  return useQuery({
    queryKey: ['payment', id],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/payment/${id}`);
      return data.data;
    },
    enabled: !!id
  });
};

// Update payment mutation
export const useUpdatePayment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['payment'],
    mutationFn: async ({ id, formData }: { id: string; formData: FormData }) => {
      const { data } = await axiosInstance.patch(`/payment/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      toast.success('Payment updated successfully');
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || 'Failed to update payment';
      toast.error(errorMessage);
    }
  });
};

// Delete payment mutation
export const useDeletePayment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['payment'],
    mutationFn: async (id: string) => {
      const { data } = await axiosInstance.delete(`/payment/${id}`);
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      toast.success('Payment deleted successfully');
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || 'Failed to delete payment';
      toast.error(errorMessage);
    }
  });
};
