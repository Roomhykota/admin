export type Room = {
  id: string;
  propertyId: string;
  roomNumber: string;
  floor: number;
  type: RoomType;
  status: RoomStatus;
  capacity: number;
  area: number;
  rent: number;
  amenities: string[];
  description: string;
  currentTenantId?: string;
  isAvailable: boolean;
  maintenanceStatus: MaintenanceStatus;
  createdAt: Date;
  updatedAt: Date;

  roomTenants?: RoomTenant[];
};

export enum RoomType {
  SINGLE = 'SINGLE',
  DOUBLE = 'DOUBLE',
  BALCONY = 'BALCONY',
  OTHER = 'OTHER'
}

export enum RoomStatus {
  VACANT = 'VACANT',
  OCCUPIED = 'OCCUPIED',
  MAINTENANCE = 'MAINTENANCE',
  RESERVED = 'RESERVED'
}

export enum MaintenanceStatus {
  NONE = 'NONE',
  SCHEDULED = 'SCHEDULED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED'
}

export type RoomTenant = {
  id: string;
  tenantId: string;
  roomId: string;
  propertyId: string;
  startDate: Date;
  endDate?: Date;
  status: OccupancyStatus;
  rentAmount: number;
  depositAmount: number;
  checkInNotes?: string;
  checkOutNotes?: string;
  createdAt: Date;
  updatedAt: Date;
  tenant: Tenant;
};

export type Tenant = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
};
export enum OccupancyStatus {
  ACTIVE = 'ACTIVE',
  SCHEDULED = 'SCHEDULED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}
