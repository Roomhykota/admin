'use client';
import { DataTable } from '@/components/ui/table/data-table';
import { columns } from './columns';
import { Role } from '@/types';

export default function RoleTable({
  data,
  totalData
}: {
  data: Role[];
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
