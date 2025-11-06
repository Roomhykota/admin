import { Metadata } from 'next';
import { ReviewsPage } from './_components/reviews-page';
import PageContainer from '@/components/layout/page-container';

export const metadata: Metadata = {
  title: 'Reviews Management',
  description: 'Manage and monitor property reviews in the system'
};

export default function ReviewsPageWrapper() {
  return (
    <PageContainer scrollable>
      <ReviewsPage />
    </PageContainer>
  );
}
