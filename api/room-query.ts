import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Room, RoomTenant } from '@/types/room';
import axiosInstance from '@/lib/axios';

// Room Management Queries
export const useGetRooms = (propertyId: string) => {
  return useQuery({
    queryKey: ['rooms', propertyId],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/property/${propertyId}/rooms`);
      return data;
    },
    enabled: !!propertyId
  });
};

export const useGetRoom = (propertyId: string, roomId: string) => {
  return useQuery({
    queryKey: ['rooms', propertyId, roomId],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/property/${propertyId}/rooms/${roomId}`);
      return data;
    }
  });
};

export const useCreateRoom = (propertyId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (room: Partial<Room>) => {
      const { data } = await axiosInstance.post(`/property/${propertyId}/room`, room);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms', propertyId] });
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      queryClient.invalidateQueries({ queryKey: ['property'] });
      queryClient.invalidateQueries({ queryKey: ['all-admin-properties'] });
    }
  });
};

export const useUpdateRoom = (propertyId: string, roomId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (room: Partial<Room>) => {
      const { data } = await axiosInstance.patch(`/room/${roomId}`, room);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['rooms', propertyId, roomId]
      });
      queryClient.invalidateQueries({ queryKey: ['rooms', propertyId] });
    }
  });
};

export const useDeleteRoom = (propertyId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (roomId: string) => {
      const { data } = await axiosInstance.delete(`/room/${roomId}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms', propertyId] });
    }
  });
};

// Room Assignment Queries
export const useAssignRoom = (propertyId: string, roomId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['rooms', propertyId, roomId],
    mutationFn: async (assignment: Partial<RoomTenant>) => {
      const { data } = await axiosInstance.post(`/tenant-assign`, {
        roomId,
        propertyId,
        ...assignment
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms', propertyId] });
      queryClient.invalidateQueries({ queryKey: ['rooms', propertyId, roomId] });
    }
  });
};

export const useUnassignRoom = (propertyId: string, roomId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['rooms', propertyId, roomId],
    mutationFn: async (tenantRoomId: string) => {
      const { data } = await axiosInstance.patch(`/tenant-unassign`, {
        tenantRoomId,
        status: 'COMPLETED',
        propertyId,
        roomId
      });
      return data;
    },
    onSuccess: () => {
      // Invalidate both the list and the single room
      queryClient.invalidateQueries({ queryKey: ['rooms', propertyId] });
      queryClient.invalidateQueries({ queryKey: ['rooms', propertyId, roomId] });
    }
  });
};

export const useGetRoomHistory = (propertyId: string, roomId: string) => {
  return useQuery({
    queryKey: ['rooms', propertyId, roomId, 'history'],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/property/${propertyId}/rooms/${roomId}/history`);
      return data;
    }
  });
};

export const useUpdateRoomStatus = (propertyId: string, roomId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ status, maintenanceStatus }: { status?: string; maintenanceStatus?: string }) => {
      const { data } = await axiosInstance.put(`/property/${propertyId}/rooms/${roomId}/status`, { status, maintenanceStatus });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['rooms', propertyId, roomId]
      });
    }
  });
};
