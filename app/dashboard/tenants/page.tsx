import { searchParamsCache } from '@/lib/searchparams';
import { SearchParams } from 'nuqs/parsers';
import React, { Suspense } from 'react';
import TentantListPage from './_components/tenant-list-page';
import { Loader2 } from 'lucide-react';
import RoleGuard from '../_components/role-guard';

type pageProps = {
  searchParams: SearchParams;
};

export const metadata = {
  title: 'Dashboard : Tenants'
};

export default async function Page({ searchParams }: pageProps) {
  // Allow nested RSCs to access the search params (in a type-safe way)
  searchParamsCache.parse(searchParams);
  return (
    <RoleGuard excludedRoles={['CITY_MANAGER', 'AREA_MANAGER']}>
      <Suspense
        fallback={
          <div className="flex h-full items-center justify-center">
            <Loader2 className="animate-spin" />
          </div>
        }
      >
        <TentantListPage />
      </Suspense>
    </RoleGuard>
  );
}
