import { User } from '@/types';

export type UserRole = 'SUPER_ADMIN' | 'PROPERTY_OWNER' | 'CITY_MANAGER' | 'AREA_MANAGER';

export const ROLE_DASHBOARD_MAP: Record<UserRole, string> = {
  SUPER_ADMIN: '/dashboard/overview',
  PROPERTY_OWNER: '/dashboard/property-owner',
  CITY_MANAGER: '/dashboard/city-manager',
  AREA_MANAGER: '/dashboard/area-manager'
};

export const ROLE_DISPLAY_NAMES: Record<UserRole, string> = {
  SUPER_ADMIN: 'Super Admin',
  PROPERTY_OWNER: 'Property Owner',
  CITY_MANAGER: 'City Manager',
  AREA_MANAGER: 'Area Manager'
};

/**
 * Get the dashboard path for a user based on their role
 */
export function getDashboardPath(user: User | null): string {
  if (!user?.role?.name) {
    return '/dashboard';
  }

  const role = user.role.name.toUpperCase() as UserRole;
  return ROLE_DASHBOARD_MAP[role] || '/dashboard';
}

/**
 * Check if a user has a specific role
 */
export function hasRole(user: User | null, role: UserRole): boolean {
  if (!user?.role?.name) {
    return false;
  }

  return user.role.name.toUpperCase() === role;
}

/**
 * Check if a user has any of the specified roles
 */
export function hasAnyRole(user: User | null, roles: UserRole[]): boolean {
  if (!user?.role?.name) {
    return false;
  }

  const userRole = user.role.name.toUpperCase() as UserRole;
  return roles.includes(userRole);
}

/**
 * Get the display name for a role
 */
export function getRoleDisplayName(role: string): string {
  const upperRole = role.toUpperCase() as UserRole;
  return ROLE_DISPLAY_NAMES[upperRole] || role;
}

/**
 * Get all available roles
 */
export function getAvailableRoles(): UserRole[] {
  return Object.keys(ROLE_DASHBOARD_MAP) as UserRole[];
}

/**
 * Check if a role is valid
 */
export function isValidRole(role: string): role is UserRole {
  return role.toUpperCase() in ROLE_DASHBOARD_MAP;
}
