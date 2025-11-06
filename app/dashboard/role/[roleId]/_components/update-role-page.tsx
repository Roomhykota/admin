'use client';
import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import RoleTable from './role-tables';
import { useGetRoles } from '@/api/role-permissions-query';
import UpdateRoleForm from './update-role-form';
import { Loader2 } from 'lucide-react';

export default function UpdateRolePage({ roleId }: { roleId: string }) {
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
            <Heading
              title="Update Role & Permissions"
              description="Update and configure roles with defined access permissions."
            />
            <div className="flex flex-wrap items-start gap-5">
              <UpdateRoleForm roleId={roleId as string} />
              <RoleTable data={data.result} totalData={data.totalDocuments} />
            </div>
          </div>
        )
      )}
    </PageContainer>
  );
}
