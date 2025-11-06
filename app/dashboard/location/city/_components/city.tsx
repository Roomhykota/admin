'use client';
import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import CityTable from './city-tables';
import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/lib/axios';
import { usePagination } from '@/hooks/use-pagination';
import { useCityTableFilters } from './city-tables/use-city-table-filters';
import { useTableSearch } from '@/hooks/use-table-search';
import { Loader2 } from 'lucide-react';
export default function City() {
  const { page, limit } = usePagination();
  const { locType } = useCityTableFilters();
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
          <Loader2 className="animate-spin" />
        </div>
      ) : (
        isSuccess && (
          <div className="space-y-5">
            <Heading
              title="RoomHy Cities"
              description="These are the cities that are available in RoomHy."
            />

            <CityTable data={data?.result} totalData={data?.totalDocuments} />
          </div>
        )
      )}
    </PageContainer>
  );
}
