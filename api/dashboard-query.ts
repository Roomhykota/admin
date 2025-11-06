import axiosInstance from '@/lib/axios';
import { useQuery } from '@tanstack/react-query';

// Super Admin Dashboard API
export const useGetSuperAdminDashboard = () => {
  return useQuery({
    queryKey: ['super-admin-dashboard'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/super-admin-dashboard');
      return data;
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

// Legacy General Dashboard API (if needed)
export const useGetLegacyDashboard = () => {
  return useQuery({
    queryKey: ['dashboard-legacy'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/dashboard');
      return data;
    }
  });
};

// Generic dashboard data fetcher based on role
export const useGetDashboardData = (role: string) => {
  return useQuery({
    queryKey: ['dashboard-data', role],
    queryFn: async () => {
      let endpoint = '';
      switch (role.toUpperCase()) {
        case 'SUPER_ADMIN':
          endpoint = '/super-admin-dashboard';
          break;
        case 'PROPERTY_OWNER':
          endpoint = '/property-owner-dashboard';
          break;
        case 'CITY_MANAGER':
          endpoint = '/city-manager-dashboard';
          break;
        case 'AREA_MANAGER':
          endpoint = '/area-manager-dashboard';
          break;
        default:
          throw new Error(`Unsupported role: ${role}`);
      }
      const { data } = await axiosInstance.get(endpoint);
      return data;
    },
    enabled: !!role
  });
};
