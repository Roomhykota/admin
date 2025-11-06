'use client';
import { Checkbox } from '@/components/ui/checkbox';
import { FieldMaintenances } from '@/constants/data';
import { ColumnDef } from '@tanstack/react-table';
import { CellAction } from './cell-action';

export const columns: ColumnDef<FieldMaintenances>[] = [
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
    accessorKey: 'name',
    header: 'Name'
  },
  {
    accessorKey: 'reason',
    header: 'Description',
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
    accessorKey: 'roomNo',
    header: 'Room No'
  },
  {
    accessorKey: 'fieldManagerState',
    header: 'Status',
    cell: ({ row }) => (
      <p className="capitalize"> {row.original.fieldManagerState} </p>
    )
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
