import axiosInstance from '@/lib/axios';
import { useQuery } from '@tanstack/react-query';

// City Manager Dashboard API
export const useGetCityManagerDashboard = () => {
  return useQuery({
    queryKey: ['city-manager-dashboard'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/city-manager-dashboard');
      return data;
    }
  });
};

// Get properties in city
export const useGetCityProperties = (cityId: string) => {
  return useQuery({
    queryKey: ['city-properties', cityId],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/cities/${cityId}/properties`);
      return data;
    },
    enabled: !!cityId
  });
};

// Get city statistics
export const useGetCityStats = (cityId: string) => {
  return useQuery({
    queryKey: ['city-stats', cityId],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/cities/${cityId}/stats`);
      return data;
    },
    enabled: !!cityId
  });
};
