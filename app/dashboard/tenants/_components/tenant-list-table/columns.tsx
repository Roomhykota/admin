'use client';
import { Checkbox } from '@/components/ui/checkbox';
import { Tenants } from '@/constants/data';
import { ColumnDef } from '@tanstack/react-table';
import { CellAction } from './cell-action';

export const columns: ColumnDef<Tenants>[] = [
  // {
  //   id: 'select',
  //   header: ({ table }) => <Checkbox checked={table.getIsAllPageRowsSelected()} onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)} aria-label="Select all" />,
  //   cell: ({ row }) => <Checkbox checked={row.getIsSelected()} onCheckedChange={(value) => row.toggleSelected(!!value)} aria-label="Select row" />,
  //   enableSorting: false,
  //   enableHiding: false
  // },

  {
    id: 'name',
    header: 'Name',
    cell: ({ row }) => {
      const name = row.original.firstName + ' ' + (row.original.lastName ? row.original.lastName : '');
      return <div className="capitalize">{name || 'N/A'}</div>;
    }
  },
  // {
  //   id: 'stayingIn',
  //   header: 'Staying In',
  //   cell: ({ row }) => <p className="capitalize"> {row.original.stayingIn ? row.original.stayingIn : 'N/A'} </p>
  // },
  // {
  //   id: 'address',
  //   header: 'Address',
  //   cell: ({ row }) => (
  //     <p className="w-40">
  //       {' '}
  //       {row.original.address ?? row.original.permanentAddress}{' '}
  //     </p>
  //   )
  // },
  {
    id: 'email',
    header: 'Email',
    cell: ({ row }) => <div>{row.original.email || 'N/A'}</div>
  },
  {
    id: 'phone',
    header: 'Phone',
    cell: ({ row }) => <div>{row.original.phone || 'N/A'}</div>
  },

  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => <p className="capitalize"> {row.original.status.toLowerCase() || 'N/A'} </p>
  }
  // {
  //   id: 'actions',
  //   header: 'Actions',
  //   cell: ({ row }) => <CellAction data={row.original} />
  // }
];

/* 
2024-11-13T18:00:00.000Z
*/
