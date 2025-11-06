'use client';

import { useParams } from 'next/navigation';
import { useGetTenantRecord } from '@/api/user-query';
import { Loader2 } from 'lucide-react';
import PageContainer from '@/components/layout/page-container';
import TenantRecordView from './_components/tenant-record-view';

export default function TenantRecordViewPage() {
  const { id } = useParams();
  const { data: tenantRecord, isLoading, error } = useGetTenantRecord(id as string);

  if (isLoading) {
    return (
      <PageContainer>
        <div className="flex h-full items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="text-muted-foreground">Loading tenant record...</p>
          </div>
        </div>
      </PageContainer>
    );
  }

  if (error || !tenantRecord) {
    return (
      <PageContainer>
        <div className="flex h-full items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-destructive">Error Loading Tenant Record</h2>
            <p className="text-muted-foreground">Unable to load the tenant record. Please try again.</p>
          </div>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <TenantRecordView tenantRecord={tenantRecord} />
    </PageContainer>
  );
}
