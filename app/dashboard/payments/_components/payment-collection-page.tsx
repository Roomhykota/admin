'use client';
import PageContainer from '@/components/layout/page-container';
import { usePaymentTableFilters } from './payment-tables/use-finance-table-filters';
import PaymentTable from './payment-tables';
import { Loader2 } from 'lucide-react';
import { useGetPayments } from '@/api/payment-query';

type TUserListingPage = {};

export default function PaymentCollectionPage({}: TUserListingPage) {
  const { searchQuery, page, limit, dateRange, statusFilter, paymentModeFilter } = usePaymentTableFilters();

  // Prepare filters for API
  const filters = {
    page: page.toString(),
    limit: limit.toString(),
    sortBy: 'createdAt',
    sortOrder: 'desc' as const,
    ...(statusFilter && { status: statusFilter as 'PAID' | 'DUE' }),
    ...(paymentModeFilter && { paymentMode: paymentModeFilter as 'ONLINE' | 'CASH' }),
    ...(dateRange.from && { startDate: dateRange.from }),
    ...(dateRange.to && { endDate: dateRange.to })
  };

  const { data, isLoading, isSuccess, error } = useGetPayments(filters);

  // Handle loading state
  if (isLoading) {
    return (
      <PageContainer scrollable>
        <div className="flex h-full items-center justify-center">
          <Loader2 className="animate-spin" />
        </div>
      </PageContainer>
    );
  }

  // Handle error state
  if (error) {
    return (
      <PageContainer scrollable>
        <div className="flex h-full items-center justify-center">
          <div className="text-center">
            <p className="text-red-500">Failed to load payments</p>
            <p className="text-sm text-muted-foreground">Please try again later</p>
          </div>
        </div>
      </PageContainer>
    );
  }

  // Transform API data to match table structure
  const transformedData =
    data?.result?.map((payment: any) => ({
      id: payment.id,
      name: payment.User ? `${payment.User.firstName || ''} ${payment.User.lastName || ''}`.trim() : 'Unknown User',
      stayingIn: payment.property?.name || 'Unknown Property',
      transactionId: payment.transactionId || 'N/A',
      amount: payment.amount,
      date: payment.createdAt,
      paymentStatus: payment.status || 'N/A',
      paymentMode: payment.modeOfPayment || 'N/A',
      paymentType: payment.paymentType || 'N/A',
      rentMonth: payment.rentMonth || 'N/A',
      paymentReceipt: payment.paymentRecipt?.secureUrl || 'N/A'
    })) || [];

  return (
    <PageContainer scrollable>
      {isSuccess && (
        <div className="my-1 space-y-5">
          <PaymentTable data={transformedData} totalData={data?.totalDocuments || 0} />
        </div>
      )}
    </PageContainer>
  );
}
