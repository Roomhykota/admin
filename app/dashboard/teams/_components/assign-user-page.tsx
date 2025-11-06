'use client';
import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import MemberTable from './member-tables';
import { useGetTeams } from '@/api/user-query';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

export default function AssignUserPage() {
  const searchparams = useSearchParams();

  const [filterObj, setFilterObj] = useState<Record<string, any>>({});
  const { data, isLoading, isSuccess } = useGetTeams(filterObj);

  // You can update the filter here dynamically
  useEffect(() => {
    setFilterObj((prev) => ({
      ...prev,
      searchText: searchparams.get('search') || '',
      sortBy: searchparams.get('sortBy') || 'createdAt',
      sortOrder: searchparams.get('sortOrder') || 'asc'
    }));
  }, [searchparams]);

  return (
    <PageContainer scrollable>
      {isLoading ? (
        <div className="flex h-full items-center justify-center">
          <Loader2 className="animate-spin" />
        </div>
      ) : (
        isSuccess && (
          <div className="space-y-5">
            <Heading
              title="Team Members"
              description="Configure new roles with defined access permissions to the selected user."
            />

            <MemberTable data={data?.result} totalData={data?.totalDocuments} />
          </div>
        )
      )}
    </PageContainer>
  );
}
