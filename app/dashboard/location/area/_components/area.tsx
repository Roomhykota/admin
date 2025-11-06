'use client';
import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';

import AreaTable from './area-tables';
import { Loader2 } from 'lucide-react';
import { usePagination } from '@/hooks/use-pagination';
import { useTableSearch } from '@/hooks/use-table-search';
import axiosInstance from '@/lib/axios';
import { useQuery } from '@tanstack/react-query';
import { useAreaTableFilters } from './area-tables/use-area-table-filters';

export default function Area() {
  const { page, limit } = usePagination();
  const { locType } = useAreaTableFilters();
  const { searchQuery } = useTableSearch();

  const { data, isLoading, isSuccess } = useQuery({
    queryKey: ['cities', locType, page, limit, searchQuery],
    queryFn: async () => {
      const { data } = await axiosInstance.get(
        `/location?page=${page}&limit=${limit}&q={"name":"${searchQuery}"}&type=${locType}`
      );
      return data.data;
    }
  });

  return (
    <PageContainer scrollable>
      {isLoading ? (
        <div className="flex h-full items-center justify-center">
          <Loader2 className="animate-spin" size={30} />
        </div>
      ) : (
        isSuccess && (
          <div className="space-y-5">
            <Heading
              title="RoomHy Areas"
              description="These are the areas that are available in RoomHy."
            />

            <AreaTable data={data?.result} totalData={data?.totalDocuments} />
          </div>
        )
      )}
    </PageContainer>
  );
}
