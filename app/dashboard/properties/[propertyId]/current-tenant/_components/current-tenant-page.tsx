'use client';
import PageContainer from '@/components/layout/page-container';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { usePagination } from '@/hooks/use-pagination';
import axiosInstance from '@/lib/axios';
import { useParams } from 'next/navigation';
import CurrentTenantTable from './current-tenant-tables';
import { useCurrentTenantTableFilters } from './current-tenant-tables/use-current-tenant-table-filters';

type TUserListingPage = {};

export default function CurrentTenantPage({}: TUserListingPage) {
  // const queryClient = useQueryClient()
  const { searchQuery } = useCurrentTenantTableFilters();
  const { page, limit } = usePagination();
  const params = useParams();
  const { data, isLoading, isSuccess } = useQuery({
    queryKey: ['tenant-rooms', searchQuery, page, limit],
    queryFn: async () => {
      const response = await axiosInstance.get(`/properties/${params.propertyId}/tenant-rooms`, {
        params: {
          searchFields: JSON.stringify({ name: searchQuery }),
          sort: JSON.stringify({ createdAt: 'desc' }),
          page: page,
          limit: 100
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
          <div className="space-y-5">
            <CurrentTenantTable data={data.data} totalData={data.total} />
          </div>
        )
      )}
    </PageContainer>
  );
}
