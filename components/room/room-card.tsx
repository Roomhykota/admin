'use client';

import { OccupancyStatus, Room, RoomStatus } from '@/types/room';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Edit, User, UserMinus } from 'lucide-react';

interface RoomCardProps {
  room: Room;
  onEdit?: () => void;
  onDelete?: () => void;
  onAssign?: () => void;
  onUnassign?: (roomId: string, tenantRoomId?: string) => void;
}

const statusColors = {
  [RoomStatus.VACANT]: 'bg-green-500',
  [RoomStatus.OCCUPIED]: 'bg-blue-500',
  [RoomStatus.MAINTENANCE]: 'bg-yellow-500',
  [RoomStatus.RESERVED]: 'bg-purple-500'
};

export function RoomCard({ room, onEdit, onDelete, onAssign, onUnassign }: RoomCardProps) {
  // Get tenant data from tenantRooms array
  const tenantRooms = room.roomTenants || [];
  const currentTenantCount = tenantRooms?.filter((tenant) => tenant.status === OccupancyStatus.ACTIVE).length || 0;

  // Determine if we should show the assign button based on capacity
  const showAssignButton = room.status === RoomStatus.VACANT || (room.status === RoomStatus.OCCUPIED && currentTenantCount < room.capacity);

  const handleUnassign = (tenantRoomId?: string) => {
    if (onUnassign && room.id) {
      // Pass the tenantRoom ID instead of tenant ID
      onUnassign(room.id, tenantRoomId);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div>
          <CardTitle className="text-xl">Room {room.roomNumber}</CardTitle>
          {/* <CardDescription>Floor {room.floor}</CardDescription> */}
        </div>
        <Badge variant="secondary" className={`${statusColors[room.status]} cursor-default text-white hover:bg-white hover:text-black`}>
          {room.status}
        </Badge>
      </CardHeader>
      <CardContent>
        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Type</span>
            <span className="font-medium">{room.type}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Capacity</span>
            <span className="font-medium">{currentTenantCount > 0 ? `${currentTenantCount}/${room.capacity}` : `${room.capacity}`} Person(s)</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Rent</span>
            <span className="font-medium">₹{room.rent}/month</span>
          </div>

          {room.status === RoomStatus.OCCUPIED && tenantRooms && tenantRooms.length > 0 && (
            <div className="mt-2 border-t pt-2">
              <div className="mb-1">
                <span className="text-sm font-medium">Current Tenant{tenantRooms.length > 1 ? 's' : ''}</span>
              </div>

              {tenantRooms
                ?.filter((tenant) => tenant.status === OccupancyStatus.ACTIVE)
                .map((tenantRoom, index) => (
                  <div key={tenantRoom.id || index} className="mb-2 rounded-md border p-2">
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-sm font-medium">
                        {tenantRoom.tenant?.firstName} {tenantRoom.tenant?.lastName}
                      </span>
                      <Button variant="outline" size="sm" className="h-7 px-2 text-xs" onClick={() => handleUnassign(tenantRoom.id)}>
                        <UserMinus className="mr-1 h-3 w-3" />
                        Unassign
                      </Button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Phone</span>
                      <span className="font-medium">{tenantRoom.tenant?.phone}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Email</span>
                      <span className="  font-medium" title={tenantRoom.tenant?.email}>
                        {tenantRoom.tenant?.email}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Start Date</span>
                      <span className="font-medium">{new Date(tenantRoom.startDate).toLocaleDateString()}</span>
                    </div>

                    {tenantRoom.endDate && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">End Date</span>
                        <span className="font-medium">{new Date(tenantRoom.endDate).toLocaleDateString()}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Rent Amount</span>
                      <span className="font-medium">₹{tenantRoom.rentAmount}/month</span>
                    </div>
                  </div>
                ))}
            </div>
          )}

          <div className="mt-4 flex items-center justify-between gap-2">
            <Button variant="outline" size="sm" className="flex-1" onClick={onEdit}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Button>

            {showAssignButton && (
              <Button variant="outline" size="sm" className="flex-1" onClick={onAssign}>
                <User className="mr-2 h-4 w-4" />
                Assign
              </Button>
            )}

            {/* <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={onDelete}
            >
              <Trash className="mr-2 h-4 w-4" />
              Delete
            </Button> */}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
