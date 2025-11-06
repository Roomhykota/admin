'use client';
import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { Separator } from '@/components/ui/separator';
import EnquiryTable from './enquiry-tables';
import { useQuery } from '@tanstack/react-query';

import { usePagination } from '@/hooks/use-pagination';
import axiosInstance from '@/lib/axios';
import { useEnquiryTableFilters } from './enquiry-tables/use-enquiry-table-filters';

type TEnquiryListingPage = {};

export default function EnquiryListingPage({}: TEnquiryListingPage) {
  // const queryClient = useQueryClient()
  // const [hello, setHello] = useQueryState('hello', { defaultValue: '' });
  // const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(0));

  // localhost:4000/api/v1/enquiries?searchFields={"title":"drinks"}&sort={"createdAt":"desc"}&page=1&limit=10&filter={"enquiry":"beverages"}

  const { page, limit } = usePagination();
  const { searchQuery } = useEnquiryTableFilters();
  const { data, isLoading, isSuccess } = useQuery({
    queryKey: ['enquiries', { page, limit, searchQuery }],
    queryFn: async () => {
      const response = await axiosInstance.get(`/enquiries`, {
        params: {
          searchFields: JSON.stringify({ name: searchQuery }),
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
        <div>Loading...</div>
      ) : (
        isSuccess && (
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <Heading
                title={`Enquiry (${data?.data?.totalDocuments})`}
                description="All enquiries in the app are listed here."
              />

              {/* <Button asChild className="w-fit whitespace-nowrap px-2">
                <Link href="/dashboard/enquiry/new">
                  <Plus className="mr-1 h-4 w-4" /> Add New
                </Link>
              </Button> */}
            </div>
            <Separator />

            <EnquiryTable
              data={data.data.result}
              totalData={data.data.totalDocuments}
            />
          </div>
        )
      )}
    </PageContainer>
  );
}
