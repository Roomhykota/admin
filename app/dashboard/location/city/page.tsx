import React, { Suspense } from 'react';
import City from './_components/city';

export const metadata = {
  title: 'Dashboard : RoomHy Cities'
};

export default async function Page() {
  return (
    <Suspense fallback={null}>
      <City />
    </Suspense>
  );
}
