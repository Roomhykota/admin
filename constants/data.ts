import { NavItem } from '@/types';
import { RoomTenant } from '@/types/room';

// Safely access localStorage only on client side
const getSessionData = () => {
  try {
    if (typeof window !== 'undefined') {
      const session = localStorage.getItem('roomhy-session');
      const state = JSON.parse(session || '{}');
      return state?.state?.user?.role?.name;
    }
  } catch (error) {
    console.warn('Failed to get session data:', error);
  }
  return null;
};

// Don't call this at module level to avoid SSR issues
// const role = getSessionData();
// Role-based navigation should be handled at component level, not module level
// to avoid SSR issues. The navItems below are static and will be filtered
// by permissions in the AppSidebar component.
export type Roles = {
  id: string;
  name: string;
};
export type Members = {
  id: string;
  firstName: string;
  lastName?: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER'; // Assuming Gender is an enum
  dateOfBirth: Date;
  phone: string;
  email?: string;
  address: string;
  nationality?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelationship?: string;
  permanentAddress?: string;
  currentProof?: string;
  profession?: string;
  stayDuration?: string;
  roomPreference?: string;
  specialRequirements?: string;
  roleId?: string;
  role?: Roles;
  createdAt: Date;
  updatedAt: Date;
  location?: Location;
};
export type Clients = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  email: string;
  nationality: string;
  ifsc: string;
  accountNo: string;
  bankName: string;
  branchName: string;
  status: string;
};

export type Users = {
  id: string;
  name: string;
  dateOfBirth: string;
  email: string;
  phone: string;
  gender: string;
  status: string;
};

export type Tenants = {
  stayingIn: string;
  rentedPropertyId: string;
  rentedProperty: any;
  permanentAddress: string;
} & Clients;

export type Visitor = {
  id: string;
  property: {
    id: string;
    name: string;
    address: string;
    createdAt: string;
    updatedAt: string;
  };
  tenant: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    createdAt: string;
    updatedAt: string;
  };
  owner: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    createdAt: string;
    updatedAt: string;
  };
  date: Date;
  time: string;
  createdAt: string;
  updatedAt: string;
};
export type Properties = {
  id: string;
  name: string;
  thumbnail: any;
  owners: any;
  city: Location;
  description: string;
  region: any;
  area: Location;
  email: string;
  phone: string;
  address: string;
  status: string;
  size: string;
  images: any[];
  type: string;
  numberOfRooms: number;
  furnishing: string;
  pricePerWithDiscount: number;
  pricePerWithoutDiscount: number;
  discount: number;
  country: string;
  zipCode: string;
  amenities: any[];
};

export type Enquiry = {
  id: string;
  name: string;
  email: string;
  contact: string;
  query: string;
  createdAt: string;
  updatedAt: string;
};

export type Maintenances = {
  id: string;
  changes: string;
  reason: string;
  date: string;
  status: string;
};

export type Finances = {
  id: string;
  name: string;
  stayingIn: string;
  transactionId: string;
  amount: number;
  date: string;
  paymentStatus: string;
  paymentMode: string;
  User: User;
  property: Properties;
  paymentType: string;
  rentMonth: string;
  paymentReceipt: string;
};

export type TenantRooms = {
  id: string;
  tenantId: string;
  roomId: string;
  propertyId: string;
  startDate: string;
  endDate: string | null;
  status: string;
  rentAmount: number;
  depositAmount: number;
  checkInNotes: string | null;
  checkOutNotes: string | null;
  createdAt: string;
  updatedAt: string;
  tenant: {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    gender: string;
    dateOfBirth: string;
    profession: string;
    emergencyContactName: string;
    emergencyContactPhone: string;
    emergencyContactRelationship: string;
  };
  room: {
    id: string;
    roomNumber: string;
    floor: number;
    type: string;
    status: string;
    capacity: number;
    area: number;
    rent: number;
    amenities: string[];
    description: string;
  };
  property: {
    id: string;
    name: string;
    address: string;
  };
};

export type TenantRecords = {
  id: string;
  tenantId: string;
  roomId: string;
  propertyId: string;
  startDate: string;
  endDate: string | null;
  status: string;
  rentAmount: number;
  depositAmount: number;
  checkInNotes: string | null;
  checkOutNotes: string | null;
  createdAt: string;
  updatedAt: string;
  tenant: Tenants;
  room: {
    id: string;
    roomNumber: string;
    floor: number;
    type: string;
    status: string;
    capacity: number;
    area: number;
    rent: number;
    amenities: string[];
    description: string;
  };
  property: Properties;
};

export type FieldMaintenances = {
  id: string;
  name: string;
  reason: string;
  date: string;
  roomNo: string;
  fieldManagerState: string;
};

export type Review = {
  id: string;
  tenantId: string;
  propertyId: string;
  rating: number;
  review: string;
  createdAt: string;
  updatedAt: string;
  tenant: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  property: {
    id: string;
    name: string;
    address: string;
    thumbnail?: string;
  };
};

export type ReviewFilters = {
  propertyId?: string;
  tenantId?: string;
  rating?: number[];
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
};

export type ReviewResponse = {
  reviews: Review[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type RatingStats = {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: {
    [key: number]: number;
  };
};

/* roomhy types end */

export type Transaction = {
  id: string;
  mihpayid: string;
  bankRefNum: string;
  amount: string;
  txnId: string;
  productInfo: string;
  firstName: string;
  bankCode: string;
  paymentSource: string;
  cardType: string | null;
  netAmountDebit: string;
  disc: string;
  paymentMode: string;
  pgType: string;
  cardNo: string;
  status: string;
  errorMessage: string;
  errorCode: string;
  createdAt: string;
  updatedAt: string;
  tenantId: string;
  ownerId: string;
  roomId: string;
  txnType: string;
  tenant: User;
  owner: User;
};

export type Banner = {
  _id: string;
  title: string;
  image: string;
  description: string;
  category: any;

  createdAt: string;
  updatedAt: boolean;
};

export type User = {
  _id: string;
  title: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  image: string;
  createdAt: string;
  updatedAt: boolean;
  roles: string[];
};

export type Template = {
  _id: string;
  title: string;
  image: string;
  description: string;
  category: any;
  createdAt: string;
  updatedAt: boolean;
};

export type Employee = {
  _id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  gender: string;
  date_of_birth: string; // Cons_iderstring a proper date type if possible
  street: string;
  city: string;
  state: string;
  country: string;
  zipcode: string;
  longitude?: number; // Optional field
  latitude?: number; // Optional field
  job: string;
  profile_picture?: string | null; // Profile picture can be a string (URL) or null (if no picture)
};

export type Product = {
  photo_url: string;
  name: string;
  description: string;
  created_at: string;
  price: number;
  _id: string;
  category: string;
  requiredPermission?: string;
  updated_at: string;
};

export enum LocationType {
  CITY = 'CITY',
  AREA = 'AREA',
  LOCALITY = 'LOCALITY',
  COLONY = 'COLONY'
}

export type Location = {
  id: string;
  name: string;
  type: LocationType;
  description?: string;
  state?: string;
  country?: string;
  zipCode?: string;
  createdAt: Date;
  updatedAt: Date;
  parentId?: string;
  parent?: Location;
  children?: Location[];
  status: boolean;
};

export enum CollectionStatus {
  ACTIVE = 'ACTIVE',
  DRAFT = 'DRAFT',
  ARCHIVED = 'ARCHIVED'
}

export enum CollectionCategory {
  GENERAL = 'GENERAL',
  CITY = 'CITY'
}

export type Collection = {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  properties: Properties[];
  createdBy: string;
  creator: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  status: CollectionStatus;
  showOnHome: boolean;
  order: number;
  category: CollectionCategory;
  createdAt: string;
  updatedAt: string;
};

export type CollectionFilters = {
  search?: string;
  status?: string;
  createdBy?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  category?: string;
  order?: number;
};

export type CollectionResponse = {
  collections: Collection[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type CreateCollectionPayload = {
  title: string;
  subtitle?: string;
  description?: string;
  propertyIds: string[];
  showOnHome?: boolean;
  order?: number;
  category?: CollectionCategory;
};

export type UpdateCollectionPayload = {
  title?: string;
  subtitle?: string;
  description?: string;
  propertyIds?: string[];
  status?: CollectionStatus;
  showOnHome?: boolean;
  order?: number;
  category?: CollectionCategory;
};

export const navItems: NavItem[] = [
  {
    title: 'Dashboard',
    url: '/dashboard/overview',
    icon: 'dashboard' as const,
    isActive: false,
    items: [] // Empty array as there are no child items for Dashboard
  },

  {
    title: 'Roles & Permissions',
    url: '/dashboard/role',
    icon: 'key' as const,
    isActive: false,
    items: [], // No child items
    requiredPermission: 'role.read'
  },
  {
    title: 'Team Members',
    url: '/dashboard/teams',
    icon: 'users' as const,
    isActive: false,
    items: [], // No child items
    requiredPermission: 'team.read'
  },

  {
    title: 'Property Owners',
    url: '/dashboard/property-owners',
    icon: 'map-pin' as const,
    isActive: false,
    items: [], // No child items
    requiredPermission: 'property-owner.read'
  },

  {
    title: 'Properties',
    url: '/dashboard/properties',
    icon: 'building2' as const,
    isActive: false,
    items: [], // No child items
    requiredPermission: 'property.read'
  },

  {
    title: 'Rooms',
    url: '/dashboard/rooms',
    icon: 'house' as const,
    isActive: false,
    items: [], // No child items
    requiredPermission: 'room.read',
    roleRestriction: 'PROPERTY_OWNER'
  },

  {
    title: 'Tenants',
    url: '/dashboard/tenants',
    icon: 'users' as const,
    isActive: false,
    items: [], // No child items
    requiredPermission: 'tenant.read',
    excludedRoles: ['CITY_MANAGER', 'AREA_MANAGER']
  },

  {
    title: 'Tenant Records',
    url: '/dashboard/tenant-records',
    icon: 'library' as const,
    isActive: false,
    items: [], // No child items
    requiredPermission: 'tenant.read'
  },

  // ...(role === 'PROPERTY_OWNER'
  //   ? [
  //       {
  //         title: 'Active Tenants',
  //         url: '/dashboard/active-tenants',
  //         icon: 'users' as const,
  //         isActive: false,
  //         items: [], // No child items
  //         requiredPermission: 'tenant.read'
  //       }
  //     ]
  //   : []),

  // {
  //   title: 'Finance List',
  //   url: '/dashboard/finance-list',
  //   icon: 'wallet',
  //   isActive: false,
  //   items: [], // No child items
  //   requiredPermission: 'View_Payment'
  // },
  // {
  //   title: 'Handle Notifications',
  //   url: '/dashboard/handle-notification',
  //   icon: 'bell',
  //   isActive: false,
  //   items: [], // No child items
  //   requiredPermission: 'View_Notification'
  // },
  {
    title: 'Enquiries',
    url: '/dashboard/enquiry',
    icon: 'mail' as const,
    isActive: false,
    items: [], // No child items
    requiredPermission: 'enquiry.read'
  },

  // {
  //   title: 'Payment Collection',
  //   url: '/dashboard/payment-collection',
  //   icon: 'billing',
  //   isActive: false,
  //   items: [], // No child items
  //   requiredPermission: 'payment.read'
  // },

  // {
  //   title: 'Visitors',
  //   url: '/dashboard/visitor',
  //   icon: 'userPlus' as const,
  //   isActive: false,
  //   items: [], // No child items
  //   requiredPermission: 'visitor.read'
  // },
  {
    title: 'Bookings',
    url: '/dashboard/bookings',
    icon: 'ticket-check' as const,
    isActive: false,
    items: [], // No child items
    requiredPermission: 'transaction.read'
  },
  {
    title: 'Reviews',
    url: '/dashboard/reviews',
    icon: 'star' as const,
    isActive: false,
    items: [], // No child items
    requiredPermission: 'review.read'
  },

  {
    title: 'Payments',
    url: '/dashboard/payments',
    icon: 'badge-indian-rupee' as const,
    isActive: false,
    items: [], // No child items
    requiredPermission: 'payment.read'
  },

  {
    title: 'Chats',
    url: '/dashboard/chat',
    icon: 'chat' as const,
    isActive: false,
    items: [], // No child items
    requiredPermission: 'chat.read'
  },
  {
    title: 'RoomHy Location',
    url: '/dashboard/location',
    icon: 'location' as const,
    isActive: false,
    items: [
      {
        title: 'City',
        url: '/dashboard/location/city',
        icon: 'location' as const,
        isActive: false,
        items: [], // No child items
        requiredPermission: 'location.read'
      },
      {
        title: 'Area',
        url: '/dashboard/location/area',
        icon: 'location' as const,
        isActive: false,
        items: [], // No child items
        requiredPermission: 'location.read'
      }
    ], // No child items
    requiredPermission: 'location.read'
  },
  {
    title: 'Settings',
    url: '/dashboard/settings',
    icon: 'settings' as const,
    isActive: false,
    items: [
      {
        title: 'Initial Booking Amount',
        url: '/dashboard/settings/initial-booking-amount',
        icon: 'badge-indian-rupee' as const,
        isActive: false,
        items: []
      },
      {
        title: 'Collections',
        url: '/dashboard/collections',
        icon: 'bookmark' as const,
        isActive: false,
        items: [],
        requiredPermission: 'collection.read'
      }
      // Add more settings submenus here
    ],
    requiredPermission: 'settings.read'
  }
];

export const rolePermissions = [
  {
    id: 'add-property',
    label: 'Add Property'
  },
  {
    id: 'edit-property',
    label: 'Edit Property'
  },
  {
    id: 'delete-property',
    label: 'Delete Property'
  },
  {
    id: 'view-property-listings',
    label: 'View Property Listings'
  },
  {
    id: 'add-location',
    label: 'Add Location'
  },
  {
    id: 'delete-location',
    label: 'Delete Location'
  }
] as const;

export const propertyFeatures = [
  {
    id: 'wi-fi',
    label: 'Wi-Fi'
  },
  {
    id: 'heating',
    label: 'Heating'
  },
  {
    id: 'laundry-service',
    label: 'Laundry Service'
  },
  {
    id: 'wardrobe-closet',
    label: 'Wardrobe/Closet'
  },
  {
    id: 'pillows-blankets',
    label: 'Pillows and Blankets'
  },
  {
    id: 'dining-area',
    label: 'Dining Area'
  }
] as const;

export const dummyForCreateRoleTable = [
  {
    id: '1',
    role: 'Admin'
  },
  {
    id: '2',
    role: 'Super Admin'
  },
  {
    id: '3',
    role: 'Property Manager'
  },
  {
    id: '4',
    role: 'Location Manager'
  }
];

export const dummyUserRole = [
  {
    id: '1',
    label: 'Admin',
    value: 'admin'
  },
  {
    id: '2',
    label: 'Super Admin',
    value: 'super-admin'
  },
  {
    id: '3',
    label: 'Property Manager',
    value: 'property-manager'
  },
  {
    id: '4',
    label: 'Location Manager',
    value: 'location-manager'
  }
];

export const dummyForAssignUserTable = [
  {
    id: '1',
    name: 'Oliver Bennet',
    email: 'ken99@yahoo.com',
    phone: '123-456-7890',
    address: '123 Main St.',
    status: 'active',
    dateOfBirth: '2024-11-13T18:00:00.000Z',
    gender: 'Male',
    role: 'Admin',
    stayingIn: 'Sunshine Hostel'
  },
  {
    id: '2',
    name: 'Amelia Collins',
    email: 'abe45@gmail.com',
    phone: '123-456-7890',
    address: '123 Main St.',
    status: 'active',
    dateOfBirth: '2020-11-12T18:00:00.000Z',
    gender: 'Male',
    role: 'Super Admin',
    stayingIn: 'Mountain Retreat'
  },
  {
    id: '3',
    name: 'Ethan Parker',
    email: 'ethan02@gmail.com',
    phone: '123-456-7890',
    address: '123 Main St.',
    status: 'active',
    dateOfBirth: '2022-10-13T18:00:00.000Z',
    gender: 'Female',
    role: 'Area Manager',
    stayingIn: 'Sunshine Hostel'
  },
  {
    id: '4',
    name: 'Charlotte Reed',
    email: 'reed22@gmail.com',
    phone: '123-456-7890',
    address: '123 Main St.',
    status: 'active',
    dateOfBirth: '2016-07-22T18:00:00.000Z',
    gender: 'Female',
    role: 'Location Manager',
    stayingIn: 'Mountain Retreat'
  }
];

export const genderOptions = [
  { label: 'Male', value: 'MALE' },
  { label: 'Female', value: 'FEMALE' }
];
export const dummyOptions = [
  { label: 'Option A', value: 'a' },
  { label: 'Option B', value: 'b' },
  { label: 'Option C', value: 'c' }
];

export const cityOptions = [
  {
    label: 'Jaipur',
    value: 'jaipur'
  },
  {
    label: 'Mumbai',
    value: 'mumbai'
  },
  {
    label: 'Pune',
    value: 'pune'
  }
];

export const areaOptions = [
  {
    label: 'Area 1',
    value: 'area-1'
  },
  {
    label: 'Area 2',
    value: 'area-2'
  },
  {
    label: 'Area 3',
    value: 'area-3'
  }
];
export const regionOptions = [
  {
    label: 'Andhra Pradesh',
    value: 'andhra-pradesh'
  },
  {
    label: 'Arunachal Pradesh',
    value: 'arunachal-pradesh'
  },
  {
    label: 'Assam',
    value: 'assam'
  },
  {
    label: 'Bihar',
    value: 'bihar'
  },
  {
    label: 'Chhattisgarh',
    value: 'chhattisgarh'
  },
  {
    label: 'Goa',
    value: 'goa'
  },
  {
    label: 'Gujarat',
    value: 'gujarat'
  },
  {
    label: 'Haryana',
    value: 'haryana'
  },
  {
    label: 'Himachal Pradesh',
    value: 'himachal-pradesh'
  },
  {
    label: 'Jharkhand',
    value: 'jharkhand'
  },
  {
    label: 'Karnataka',
    value: 'karnataka'
  },
  {
    label: 'Kerala',
    value: 'kerala'
  },
  {
    label: 'Madhya Pradesh',
    value: 'madhya-pradesh'
  },
  {
    label: 'Maharashtra',
    value: 'maharashtra'
  },
  {
    label: 'Manipur',
    value: 'manipur'
  },
  {
    label: 'Meghalaya',
    value: 'meghalaya'
  },
  {
    label: 'Mizoram',
    value: 'mizoram'
  },
  {
    label: 'Nagaland',
    value: 'nagaland'
  },
  {
    label: 'Odisha',
    value: 'odisha'
  },
  {
    label: 'Punjab',
    value: 'punjab'
  },
  {
    label: 'Rajasthan',
    value: 'rajasthan'
  },
  {
    label: 'Sikkim',
    value: 'sikkim'
  },
  {
    label: 'Tamil Nadu',
    value: 'tamil-nadu'
  },

  {
    label: 'Tripura',
    value: 'tripura'
  },
  {
    label: 'Uttar Pradesh',
    value: 'uttar-pradesh'
  },
  {
    label: 'Uttarakhand',
    value: 'uttarakhand'
  },
  {
    label: 'West Bengal',
    value: 'west-bengal'
  },
  {
    label: 'Andaman and Nicobar Islands',
    value: 'andaman-and-nicobar-islands'
  },
  {
    label: 'Chandigarh',
    value: 'chandigarh'
  },
  {
    label: 'Dadra and Nagar Haveli and Daman and Diu',
    value: 'dadra-and-nagar-haveli-and-daman-and-diu'
  },
  {
    label: 'Delhi',
    value: 'delhi'
  },
  {
    label: 'Jammu and Kashmir',
    value: 'jammu-and-kashmir'
  },
  {
    label: 'Ladakh',
    value: 'ladakh'
  },
  {
    label: 'Lakshadweep',
    value: 'lakshadweep'
  },
  {
    label: 'Puducherry',
    value: 'puducherry'
  },
  {
    label: 'Telangana',
    value: 'telangana'
  }
] as const;

// Fallback export to ensure regionOptions is always available
export const getRegionOptions = () => regionOptions;

export const propertyTypeOptions = [
  {
    label: 'PG',
    value: 'pg'
  },
  {
    label: 'Hostel',
    value: 'hostel'
  },
  {
    label: 'Apartment',
    value: 'apartment'
  }
];

export const propertyGenderOptions = [
  {
    label: 'Male',
    value: 'male'
  },
  {
    label: 'Female',
    value: 'female'
  },
  {
    label: 'Co-living',
    value: 'co-living'
  }
];

export const furnishingOptions = [
  {
    label: 'Fully Furnished',
    value: 'FULLY_FURNISHED'
  },
  {
    label: 'Semi Furnished',
    value: 'SEMI_FURNISHED'
  },
  {
    label: 'Unfurnished',
    value: 'UNFURNISHED'
  }
];

export const Furnishing = [
  {
    label: 'Yes',
    value: 'true'
  },
  {
    label: 'No',
    value: 'false'
  }
];

export const countryOptions = [
  {
    label: 'India',
    value: 'india'
  }
] as const;

export const dummyPropertyLists = [
  {
    id: '1',
    propertyName: 'Sunshine Hotel',
    propertyImage: '',
    city: 'Kota',
    state: 'Rajasthan',
    email: 'ken99@yahoo.com',
    phone: '123-456-7890',
    address: '45 Shakti Nagar Talwandi, Kota, Rajasthan 324005 India',
    status: 'active'
  },
  {
    id: '2',
    propertyName: 'Oceanview Resort',
    propertyImage: '',
    city: 'Madgaon',
    state: 'Goa',
    email: 'info@oceanview.com',
    phone: '987-654-3210',
    address: '12 Beach Road, Panjim, Goa 403001 India',
    status: 'active'
  },
  {
    id: '3',
    propertyName: 'Mountain Retreat',
    propertyImage: '',
    city: 'Manali',
    state: 'Himachal Pradesh',
    email: 'contact@mountainretreat.com',
    phone: '456-789-1234',
    address: 'Mall Road, Old Manali, Himachal Pradesh 175131 India',
    status: 'active'
  }
];

export const dummyMaintenanceLists = [
  {
    id: '1',
    changes: 'Price',
    reason: 'The property price is above the market average in this region.',
    date: '2023-08-15T12:00:00.000Z',
    status: 'accepted',
    name: 'Oliver Bennet',
    roomNo: '101',
    fieldManagerState: 'resolved'
  },
  {
    id: '2',
    changes: 'Maintenance Fees',
    reason: 'Increase in labor costs for regular upkeep and repairs.',
    date: '2024-02-20T09:30:00.000Z',
    status: 'pending',
    name: 'Amelia Collins',
    roomNo: '106',
    fieldManagerState: 'pending'
  },
  {
    id: '3',
    changes: 'Utility Costs',
    reason: 'Spike in electricity and water bills due to increased usage.',
    date: '2023-12-10T15:45:00.000Z',
    status: 'declined',
    name: 'Ethan Green',
    roomNo: '204',
    fieldManagerState: 'in-progress'
  },
  {
    id: '4',
    changes: 'Property Tax',
    reason: 'Adjustment due to a recent tax rate hike in the area.',
    date: '2024-01-05T11:20:00.000Z',
    status: 'accepted',
    name: 'Charlotte reed',
    roomNo: '208',
    fieldManagerState: 'resolved'
  }
];

export const dummyForFinanceTable = [
  {
    id: '1',
    name: 'Oliver Bennet',
    stayingIn: 'Sunshine Hostel',
    transactionId: '8237849823HH23',
    amount: 1000,
    date: '2025-01-13T18:00:00.000Z',
    paymentStatus: 'paid',
    paymentMode: 'ONLINE'
  },
  {
    id: '2',
    name: 'Amelia Collins',
    transactionId: '8237849823HH24',
    amount: 1000,
    date: '2025-01-14T18:00:00.000Z',
    paymentStatus: 'due',
    stayingIn: 'Mountain Retreat',
    paymentMode: 'CASH'
  },
  {
    id: '3',
    name: 'Ethan Parker',
    transactionId: '8237849823HH25',
    amount: 1100,
    date: '2025-01-10T18:00:00.000Z',
    paymentStatus: 'paid',
    stayingIn: 'Sunshine Hostel',
    paymentMode: 'ONLINE'
  },
  {
    id: '4',
    name: 'Charlotte Reed',
    transactionId: '8237849823HH26',
    amount: 1200,
    date: '2025-01-20T18:00:00.000Z',
    paymentStatus: 'paid',
    stayingIn: 'Mountain Retreat',
    paymentMode: 'CASH'
  }
];

export const propertyOptions = [
  {
    label: 'Sunshine Hostel',
    value: 'sunshine-hostel'
  },
  {
    label: 'Mountain Retreat',
    value: 'mountain-retreat'
  }
];

export const tenantOptions = [
  {
    label: 'Oliver Bennet',
    value: 'oliver-bennet'
  },
  {
    label: 'Amelia Collins',
    value: 'amelia-collins'
  },
  {
    label: 'Ethan Parker',
    value: 'ethan-parker'
  },
  {
    label: 'Charlotte Reed',
    value: 'charlotte-reed'
  }
];

export const paymentModeOptions = [
  {
    label: 'Online',
    value: 'online'
  },
  {
    label: 'Cash',
    value: 'cash'
  }
];

export const dummyNotifications = [
  {
    id: '1234',
    name: 'Oliver Bennet',
    label: 'Owner of Property',
    message:
      'Oliver Bennett is attempting to change the price for Living Plus. Please review this action and approve or deny the modification to ensure the accuracy and integrity of the pricing data.',
    date: '2025-01-13T18:00:00.000Z',
    status: 'unread'
  },
  {
    id: '2345',
    name: 'Sophia Turner',
    label: 'Tenant',
    message: 'Sophia has reported a maintenance issue in her apartment. Please check the details and arrange for a technician to resolve it.',
    date: '2025-01-12T16:00:00.000Z',
    status: 'unread'
  },
  {
    id: '3456',
    name: 'James Carter',
    label: 'Hostel Manager',
    message: 'James has requested approval to renovate the common room in the hostel. Please review the proposed budget and provide your feedback.',
    date: '2025-01-11T11:30:00.000Z',
    status: 'read'
  },
  {
    id: '4567',
    name: 'Emily Johnson',
    label: 'Property Agent',
    message: 'Emily has added a new rental listing for a 2-bedroom apartment. Please review the listing details and publish it on the platform.',
    date: '2025-01-10T13:15:00.000Z',
    status: 'unread'
  }
];
export const dummyChatNotifications = [
  {
    id: '1234',
    name: 'Oliver Bennet',
    label: 'Potential Customer',
    message:
      'Good news! Your property matches the requirements of Oliver Bennet, who is currently looking for a rental room in your area. This could be a great opportunity to connect and finalize the rental. Take the necessary steps to reach out to Oliver Bennet or provide more information about your property.',
    date: '2025-01-13T18:00:00.000Z',
    declined: false
  },
  {
    id: '2345',
    name: 'Sophia Turner',
    label: 'Potential Customer',
    message:
      'Good news! Your property matches the requirements of Sophia Turner, who is currently looking for a rental room in your area. This could be a great opportunity to connect and finalize the rental. Take the necessary steps to reach out to Sophia Turner or provide more information about your property.',
    date: '2025-01-12T16:00:00.000Z',
    declined: true
  },
  {
    id: '3456',
    name: 'James Carter',
    label: 'Potential Customer',
    message:
      'Good news! Your property matches the requirements of James Carter, who is currently looking for a rental room in your area. This could be a great opportunity to connect and finalize the rental. Take the necessary steps to reach out to James Carter or provide more information about your property.',
    date: '2025-01-11T11:30:00.000Z',
    declined: true
  },
  {
    id: '4567',
    name: 'Emily Johnson',
    label: 'Potential Customer',
    message:
      'Good news! Your property matches the requirements of Emily Johnson, who is currently looking for a rental room in your area. This could be a great opportunity to connect and finalize the rental. Take the necessary steps to reach out to Emily Johnson or provide more information about your property.',
    date: '2025-01-10T13:15:00.000Z',
    declined: false
  }
];
