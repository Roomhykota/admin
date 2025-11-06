'use client';
import PageContainer from '@/components/layout/page-container';
import { useQuery } from '@tanstack/react-query';

import TransactionTable from './transaction-tables';
import axiosInstance from '@/lib/axios';
import { Loader2 } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { useState } from 'react';

type TTransactionListingPage = {};

export default function TransactionListingPage({}: TTransactionListingPage) {
  // const queryClient = useQueryClient()
  const searchparams = useSearchParams();

  const [filterObj, setFilterObj] = useState<Record<string, any>>({}); // Make it a state

  // You can update the filter here dynamically
  useEffect(() => {
    setFilterObj((prev) => ({
      ...prev,
      searchText: searchparams.get('search') || '',
      sortBy: searchparams.get('sortBy') || 'createdAt',
      sortOrder: searchparams.get('sortOrder') || 'asc',
      page: searchparams.get('page') || 1,
      limit: searchparams.get('limit') || 10
    }));
  }, [searchparams]); // Run whenever searchparams change
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const { data, isLoading, isSuccess } = useQuery({
    queryKey: ['transactions', filterObj],
    queryFn: async () => {
      const response = await axiosInstance.get(`${apiUrl}/transactions`, {
        params: {
          searchFields: JSON.stringify({}),
          sort: JSON.stringify({ [filterObj.sortBy]: filterObj.sortOrder }),
          page: filterObj.page,
          limit: filterObj.limit
        }
      });
      return response.data;
    }
  });
  return (
    <PageContainer scrollable>
      {isLoading ? (
        <div className="flex h-full items-center justify-center">
          <Loader2 className="animate-spin" />
        </div>
      ) : (
        isSuccess && (
          <div className="space-y-4">
            {/* <div className="flex items-start justify-between">
              <Heading title={`Transaction (${data.data.totalDocuments})`} description="All the transactions are listed here." />
            </div> */}
            {/* <Separator /> */}
            <TransactionTable data={data.data.result} totalData={data.data.totalDocuments} />
          </div>
        )
      )}
    </PageContainer>
  );
}
