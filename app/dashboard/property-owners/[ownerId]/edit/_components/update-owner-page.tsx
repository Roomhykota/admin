'use client';
import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import UpdateOwnerForm from './update-owner-form';

export default function UpdateOwnerPage() {
  return (
    <PageContainer scrollable>
      <div className="space-y-5">
        <Heading
          title={'Update Property Owner'}
          description="Review and update all the necessary information correctly"
        />
        <UpdateOwnerForm />
      </div>
    </PageContainer>
  );
}
