import { searchParamsCache } from '@/lib/searchparams';
import { SearchParams } from 'nuqs/parsers';
import React, { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import CollectionDetailPage from '../_components/collection-detail-page';

type pageProps = {
  searchParams: SearchParams;
  params: { id: string };
};

export const metadata = {
  title: 'Dashboard : Collection Details'
};

export default async function Page({ searchParams, params }: pageProps) {
  // Allow nested RSCs to access the search params (in a type-safe way)
  searchParamsCache.parse(searchParams);
  return (
    <Suspense
      fallback={
        <div className="flex h-full items-center justify-center">
          <Loader2 className="animate-spin" />
        </div>
      }
    >
      <CollectionDetailPage id={params.id} />
    </Suspense>
  );
}
