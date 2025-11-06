import { NavItem, WithPermissionProps } from '@/types';

// for filtering sidebar nav items
export function filterNavItems(userPermissions: string[], navItems: NavItem[], userRole?: string): NavItem[] {
  return navItems.filter((item) => {
    // Check permission requirement
    if (item.requiredPermission && !userPermissions.includes(item.requiredPermission)) {
      return false;
    }

    // Check role restriction
    if (item.roleRestriction && userRole !== item.roleRestriction) {
      return false;
    }

    // Check excluded roles
    if (item.excludedRoles && userRole && item.excludedRoles.includes(userRole)) {
      return false;
    }

    return true;
  });
}

// for checking permissions for a specific component
export function WithPermission({ requiredPermission, userPermissions, children }: WithPermissionProps) {
  if (!userPermissions.includes(requiredPermission)) {
    return null;
  }
  return <>{children}</>;
}
