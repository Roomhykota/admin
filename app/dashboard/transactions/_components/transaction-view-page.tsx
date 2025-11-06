import UserForm from './transaction-form';
import PageContainer from '@/components/layout/page-container';

export default function UserViewPage() {
  return (
    <PageContainer>
      <div className="flex-1 space-y-4 p-4 lg:p-8">
        <UserForm />
      </div>
    </PageContainer>
  );
}
