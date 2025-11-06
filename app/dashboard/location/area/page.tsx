import React, { Suspense } from 'react';
import Area from './_components/area';

export const metadata = {
  title: 'Dashboard : RoomHy Areas'
};

export default async function Page() {
  return (
    <Suspense fallback={null}>
      <Area />
    </Suspense>
  );
}
