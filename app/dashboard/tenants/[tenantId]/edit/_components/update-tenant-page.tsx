'use client';
import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import UpdateTenantForm from './update-tenant-form';

export default function UpdateTenantPage() {
  return (
    <PageContainer className="overflow-y-hidden" scrollable>
      <div className="space-y-1">
        <Heading
          title={'Update Tenant'}
          description="fill all the necessary information correctly."
        />
        <UpdateTenantForm />
      </div>
    </PageContainer>
  );
}
