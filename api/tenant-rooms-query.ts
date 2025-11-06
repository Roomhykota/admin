import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/lib/axios';

export const useTenantRooms = (propertyId: string) => {
  return useQuery({
    queryKey: ['tenant-rooms', propertyId],
    queryFn: async () => {
      const response = await axiosInstance.get(`/properties/${propertyId}/tenant-rooms`);
      return response.data;
    }
  });
};
