'use client';
import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import CreateRoleForm from './create-role-form';
import RoleTable from './role-tables';
import { useGetRoles } from '@/api/role-permissions-query';
import { Loader2 } from 'lucide-react';

export default function CreateRolePage() {
  const { data, isLoading, isSuccess } = useGetRoles();

  return (
    <PageContainer scrollable>
      {isLoading ? (
        <div className="flex h-full items-center justify-center">
          <Loader2 className="animate-spin" />
        </div>
      ) : (
        isSuccess && (
          <div className="space-y-5">
            <Heading title="Create Role & Permissions" description="Create and configure new roles with defined access permissions." />
            <div className="flex flex-col gap-5">
              <CreateRoleForm />
              <RoleTable data={data.result} totalData={data.totalDocuments} />
            </div>
          </div>
        )
      )}
    </PageContainer>
  );
}
