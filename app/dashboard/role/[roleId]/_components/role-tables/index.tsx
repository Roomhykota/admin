'use client';

import { DataTable } from '@/components/ui/table/data-table';
import { Roles } from '@/constants/data';
import { columns } from './columns';

export default function RoleTable({
  data,
  totalData
}: {
  data: Roles[];
  totalData: number;
}) {
  return (
    <div className="w-full flex-1">
      <DataTable
        columns={columns}
        data={data}
        totalItems={totalData}
        className="h-fit md:h-fit"
      />
    </div>
  );
}
