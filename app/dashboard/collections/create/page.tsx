import { searchParamsCache } from '@/lib/searchparams';
import { SearchParams } from 'nuqs/parsers';
import React, { Suspense } from 'react';
import CreateCollectionPage from '../_components/create-collection-page';
import { Loader2 } from 'lucide-react';

type pageProps = {
  searchParams: SearchParams;
};

export const metadata = {
  title: 'Dashboard : Create Collection'
};

export default async function Page({ searchParams }: pageProps) {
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
      <CreateCollectionPage />
    </Suspense>
  );
}
