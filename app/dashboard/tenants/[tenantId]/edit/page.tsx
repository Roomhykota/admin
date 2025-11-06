import React from 'react';
import UpdateTenantPage from './_components/update-tenant-page';
import RoleGuard from '../../../_components/role-guard';

export const metadata = {
  title: 'Dashboard : Tenant Update'
};

export default async function Page() {
  return (
    <RoleGuard excludedRoles={['CITY_MANAGER', 'AREA_MANAGER']}>
      <UpdateTenantPage />
    </RoleGuard>
  );
}
