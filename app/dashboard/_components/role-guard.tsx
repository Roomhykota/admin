'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/userStore';
import { Loader2 } from 'lucide-react';
import { hasAnyRole, getDashboardPath, UserRole } from '@/lib/role-utils';
import { useGetNotification } from '@/api/user-query';

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  excludedRoles?: UserRole[];
  fallbackPath?: string;
}

export default function RoleGuard({ children, allowedRoles, excludedRoles, fallbackPath }: RoleGuardProps) {
  const router = useRouter();
  const { user, loading } = useAuthStore();
  const { data } = useGetNotification();

  // Store notifiations in Zustand store when they arrive

  useEffect(() => {
    if (!loading && !user) {
      router.push('/');
      return;
    }

    if (!loading && user) {
      // Check if user is in excluded roles
      if (excludedRoles && excludedRoles.length > 0 && hasAnyRole(user, excludedRoles)) {
        const redirectPath = fallbackPath || getDashboardPath(user);
        router.push(redirectPath);
        return;
      }

      // Check if user has any of the allowed roles (if allowedRoles is specified)
      if (allowedRoles && allowedRoles.length > 0 && !hasAnyRole(user, allowedRoles)) {
        const redirectPath = fallbackPath || getDashboardPath(user);
        router.push(redirectPath);
        return;
      }
    }
  }, [user, loading, router, allowedRoles, excludedRoles, fallbackPath]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin" />
          <p className="text-sm text-muted-foreground">Redirecting...</p>
        </div>
      </div>
    );
  }

  // Check if user is in excluded roles
  if (excludedRoles && excludedRoles.length > 0 && hasAnyRole(user, excludedRoles)) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin" />
          <p className="text-sm text-muted-foreground">Redirecting...</p>
        </div>
      </div>
    );
  }

  // Check if user has any of the allowed roles (if allowedRoles is specified)
  if (allowedRoles && allowedRoles.length > 0 && !hasAnyRole(user, allowedRoles)) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin" />
          <p className="text-sm text-muted-foreground">Redirecting...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
