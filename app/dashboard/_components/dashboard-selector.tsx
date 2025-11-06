'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/userStore';
import { Loader2 } from 'lucide-react';
import { getDashboardPath } from '@/lib/role-utils';

export default function DashboardSelector() {
  const router = useRouter();
  const { user } = useAuthStore();

  useEffect(() => {
    if (!user) {
      router.push('/');
      return;
    }

    const dashboardPath = getDashboardPath(user);
    router.push(dashboardPath);
  }, [user, router]);

  return (
    <div className="flex h-screen items-center justify-center">
      <div className="flex flex-col items-center space-y-4">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="text-sm text-muted-foreground">Loading your dashboard...</p>
      </div>
    </div>
  );
}
