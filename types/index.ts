import { Icons } from '@/components/icons';

export interface NavItem {
  title: string;
  url: string;
  disabled?: boolean;
  external?: boolean;
  icon?: keyof typeof Icons;
  label?: string;
  description?: string;
  isActive?: boolean;
  items?: NavItem[];
  requiredPermission?: string;
  roleRestriction?: string;
  excludedRoles?: string[];
}

export interface WithPermissionProps {
  requiredPermission: string;
  userPermissions: string[];
  children: React.ReactNode;
}

export interface NavItemWithChildren extends NavItem {
  items: NavItemWithChildren[];
}

export interface NavItemWithOptionalChildren extends NavItem {
  items?: NavItemWithChildren[];
}

export interface FooterItem {
  title: string;
  items: {
    title: string;
    href: string;
    external?: boolean;
  }[];
}

export type MainNavItem = NavItemWithOptionalChildren;

export type SidebarNavItem = NavItemWithChildren;

export type AmenityProps = {
  id: string;
  name: string;
  icon: string;
  value: string;
};

export interface Permission {
  name: string;
  id: string;
}

export interface Role {
  id: string;
  name: string;
  permissions: Permission[];
}

type ImgAsset = {
  secureUrl: string;
};

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string | null;
  status: string;
  role: Role;
  image?: ImgAsset;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  accessTokenExp: number;
  refreshTokenExp: number;
  user: User;
}

export interface Property {
  id: string;
  name: string;
  address: string;
  description: string;
  region: string;
  city: any;
  area: any;
  country: string;
  zipCode: string;
  size: string;
  type: string;
  furnishing: string;
  legalDocumentAvailability: string;
  thumbnailId: string;
  slug: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  ownerId: string;
  amenities: Amenity[];
  images: ImageAsset[];
  thumbnail: ImageAsset;
  owners: User;
  email: string;
  phone: string;
  pricePerWithDiscount: number;
  pricePerWithoutDiscount: number;
  discount: number;
  numberOfRooms: number;
  singleBedCount: number;
  doubleBedCount: number;
  balconyCount: number;
  singleBedRentWithDiscount: number;
  singleBedRentWithoutDiscount: number;
  doubleBedRentWithDiscount: number;
  doubleBedRentWithoutDiscount: number;
  balconyRentWithDiscount: number;
  balconyRentWithoutDiscount: number;
}

interface Amenity {
  id: string;
  name: string;
  icon: string | null;
  createdAt: string;
}

export interface ImageAsset {
  id: string;
  assetId: string;
  publicId: string;
  secureUrl: string;
  format: string;
  width: number;
  height: number;
  resourceType: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  category: string | null;
}
