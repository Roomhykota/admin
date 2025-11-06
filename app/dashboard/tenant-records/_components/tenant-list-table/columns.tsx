'use client';
import { Checkbox } from '@/components/ui/checkbox';
import { ColumnDef } from '@tanstack/react-table';
import { CellAction } from './cell-action';
import { convertDate, convertToINR } from '@/lib/utils';
import { TenantRecords } from '@/constants/data';

export const columns: ColumnDef<TenantRecords>[] = [
  // {
  //   id: 'select',
  //   header: ({ table }) => <Checkbox checked={table.getIsAllPageRowsSelected()} onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)} aria-label="Select all" />,
  //   cell: ({ row }) => <Checkbox checked={row.getIsSelected()} onCheckedChange={(value) => row.toggleSelected(!!value)} aria-label="Select row" />,
  //   enableSorting: false,
  //   enableHiding: false
  // },

  {
    accessorKey: 'firstName',
    header: 'Name',
    cell: ({ row }) => (
      <p className="whitespace-nowrap capitalize">
        {row.original.tenant.firstName} {row.original.tenant.lastName}
      </p>
    )
  },
  {
    accessorKey: 'email',
    header: 'Email',
    cell: ({ row }) => <p className=""> {row.original.tenant.email} </p>
  },
  {
    accessorKey: 'phone',
    header: 'Phone',
    cell: ({ row }) => <p className="capitalize"> {row.original.tenant.phone} </p>
  },
  {
    accessorKey: 'room',
    header: 'Room',
    cell: ({ row }) => <p className="capitalize"> {row.original.room.roomNumber} </p>
  },

  {
    accessorKey: 'rentAmount',
    header: 'Rent Amount',
    cell: ({ row }) => <p className="whitespace-nowrap capitalize"> {convertToINR(row.original.rentAmount)} </p>
  },

  {
    accessorKey: 'depositAmount',
    header: 'Deposit Amount',
    cell: ({ row }) => <p className="whitespace-nowrap capitalize"> {convertToINR(row.original.depositAmount)} </p>
  },
  {
    accessorKey: 'startDate',
    header: 'Start Date',
    cell: ({ row }) => <p className="whitespace-nowrap capitalize"> {convertDate(row.original.startDate)} </p>
  },

  {
    accessorKey: 'endDate',
    header: 'End Date',
    cell: ({ row }) => <p className="whitespace-nowrap capitalize"> {row.original.endDate ? convertDate(row.original.endDate) : 'N/A'} </p>
  },

  {
    header: 'Status',
    cell: ({ row }) => <p className="whitespace-nowrap"> {row.original.status.toLowerCase() === 'active' ? 'Staying' : 'Left'} </p>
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
