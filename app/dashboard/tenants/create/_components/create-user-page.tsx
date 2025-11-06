'use client';
import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { useParams } from 'next/navigation';
import CreateUserForm from './create-user-form';

type TUserListingPage = {};

export default function CreateUserPage({}: TUserListingPage) {
  // const queryClient = useQueryClient()

  const params = useParams();
  const { slug } = params;

  return (
    <PageContainer className="overflow-y-hidden" scrollable>
      <div className="space-y-1">
        <Heading
          title={slug ? 'Update User' : 'Create Tenant'}
          description="fill all the necessary information correctly."
        />
        <CreateUserForm />
      </div>
    </PageContainer>
  );
}
