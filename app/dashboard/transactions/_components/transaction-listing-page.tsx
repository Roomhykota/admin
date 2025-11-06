'use client';
import PageContainer from '@/components/layout/page-container';
import { useQuery } from '@tanstack/react-query';

import { useTransactionTableFilters } from './transaction-tables/use-transaction-table-filters';
import TransactionTable from './transaction-tables';
import axiosInstance from '@/lib/axios';
import { Loader2 } from 'lucide-react';

type TTransactionListingPage = {};

export default function TransactionListingPage({}: TTransactionListingPage) {
  // const queryClient = useQueryClient()
  const { searchQuery, page, limit } = useTransactionTableFilters();

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const { data, isLoading, isSuccess } = useQuery({
    queryKey: ['transactions', searchQuery],
    queryFn: async () => {
      const response = await axiosInstance.get(`${apiUrl}/transactions`, {
        params: {
          searchFields: JSON.stringify({}),
          sort: JSON.stringify({ createdAt: 'desc' }),
          page: page,
          limit: limit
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
