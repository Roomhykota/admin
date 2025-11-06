'use client';
import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { useQuery } from '@tanstack/react-query';
// import axiosInstance from '@/lib/axios';
import { dummyMaintenanceLists } from '@/constants/data';
import MaintenanceRequestsTable from './maintenance-requests-table';
import { useMaintenanceRequestsTableFilters } from './maintenance-requests-table/use-maintenance-table-filters';
import { Loader2 } from 'lucide-react';

type TUserListingPage = {};

export default function MaintenanceRequestsPage({}: TUserListingPage) {
  // const queryClient = useQueryClient()
  const { searchQuery } = useMaintenanceRequestsTableFilters();

  const { data, isLoading, isSuccess } = useQuery({
    queryKey: ['users', searchQuery],
    queryFn: async () => {
      // const response = await axiosInstance.get(`${apiUrl}/users`, {
      //   params: {
      //     searchFields: JSON.stringify({ name: searchQuery }),
      //     sort: JSON.stringify({ createdAt: 'desc' }),
      //     page: page,
      //     limit: limit
      //   }
      // });
      return true;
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
            <Heading title="View Maintenance Requests" description="Listing of all maintenance requests in the system" />

            <MaintenanceRequestsTable data={dummyMaintenanceLists} totalData={dummyMaintenanceLists.length} />
          </div>
        )
      )}
    </PageContainer>
  );
}
