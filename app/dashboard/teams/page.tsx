import React, { Suspense } from 'react';
import AssignUserPage from './_components/assign-user-page';

export const metadata = {
  title: 'Dashboard : Team Members'
};

export default async function Page() {
  return (
    <Suspense fallback={null}>
      <AssignUserPage />
    </Suspense>
  );
}
