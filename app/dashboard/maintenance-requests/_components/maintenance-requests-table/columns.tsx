'use client';
import { Checkbox } from '@/components/ui/checkbox';
import { Maintenances } from '@/constants/data';
import { ColumnDef } from '@tanstack/react-table';
import { CellAction } from './cell-action';

export const columns: ColumnDef<Maintenances>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected()}
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false
  },

  {
    accessorKey: 'id',
    header: 'Request ID'
  },
  {
    accessorKey: 'changes',
    header: 'Changes'
  },
  {
    accessorKey: 'reason',
    header: 'Reason',
    cell: ({ row }) => <p className="w-60"> {row.original.reason} </p>
  },
  {
    accessorKey: 'date',
    header: 'Date',
    cell: ({ row }) => (
      <p className="max-xl:w-32">
        {new Date(row.original.date).toLocaleString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: 'numeric',
          minute: 'numeric',
          timeZone: 'UTC'
        })}
      </p>
    )
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => <p className="capitalize"> {row.original.status} </p>
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => <CellAction data={row.original} />
  }
];

/* 
2024-11-13T18:00:00.000Z
*/
