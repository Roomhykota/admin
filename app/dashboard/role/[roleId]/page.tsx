import React from 'react';
import UpdateRolePage from './_components/update-role-page';

export const metadata = {
  title: 'Dashboard : Update Role'
};

export default async function Page({ params }: { params: { roleId: string } }) {
  return <UpdateRolePage roleId={params.roleId} />;
}
