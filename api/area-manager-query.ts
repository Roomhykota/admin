import axiosInstance from '@/lib/axios';
import { useQuery } from '@tanstack/react-query';

// Area Manager Dashboard API
export const useGetAreaManagerDashboard = () => {
  return useQuery({
    queryKey: ['area-manager-dashboard'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/area-manager-dashboard');
      return data;
    }
  });
};

// Get properties in area
export const useGetAreaProperties = (areaId: string) => {
  return useQuery({
    queryKey: ['area-properties', areaId],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/areas/${areaId}/properties`);
      return data;
    },
    enabled: !!areaId
  });
};

// Get area statistics
export const useGetAreaStats = (areaId: string) => {
  return useQuery({
    queryKey: ['area-stats', areaId],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/areas/${areaId}/stats`);
      return data;
    },
    enabled: !!areaId
  });
};
