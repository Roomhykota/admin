'use client';
import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import UpdatePropertyForm from './update-property-form';

export default function UpdatePropertyPage() {
  return (
    <PageContainer className="overflow-y-hidden" scrollable>
      <div className="space-y-5">
        <Heading title="Update Property" description="Fill all the necessary details correctly" />
        <UpdatePropertyForm />
      </div>
    </PageContainer>
  );
}
