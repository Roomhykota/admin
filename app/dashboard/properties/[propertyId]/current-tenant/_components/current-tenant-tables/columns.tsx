'use client';
import { Checkbox } from '@/components/ui/checkbox';
import { TenantRooms } from '@/constants/data';
import { ColumnDef } from '@tanstack/react-table';
import Image from 'next/image';
import { useState } from 'react';
import { convertDate, convertToINR } from '@/lib/utils';

export const columns: ColumnDef<TenantRooms>[] = [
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
        {' '}
        {row.original.tenant.firstName} {row.original.tenant.lastName}{' '}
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

  // {
  //   accessorKey: 'stayingIn',
  //   header: 'Staying In',
  //   cell: ({ row }) => (
  //     <p className="whitespace-nowrap"> {row.original.stayingIn} </p>
  //   )
  // },

  {
    accessorKey: 'paymentStatus',
    header: 'Status',
    cell: ({ row }) => <p className="capitalize"> {row.original.status === 'ACTIVE' ? 'Staying' : 'Left'} </p>
  }
  // {
  //   id: 'actions',
  //   header: 'Actions',
  //   cell: ({ row }) => <CellAction data={row.original} />
  // }
];

const ImageCell = ({ image }: { image: string }) => {
  const [hasError, setHasError] = useState(false);
  const imageUrl1 = process.env.NEXT_PUBLIC_IMAGES;
  const imageUrl = `${imageUrl1}/${image}`; // Assuming imageUrl is defined

  return (
    <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-md bg-gray-200">
      {image && !hasError ? ( // Check for image existence and error
        <Image
          src={imageUrl}
          alt="image"
          height={48}
          width={48}
          className="h-full w-full object-cover"
          onError={() => setHasError(true)} // Set error if image fails to load
        />
      ) : (
        <div className="text-gray-500">NA</div> // Show NA if image not found or error
      )}
    </div>
  );
};

export default ImageCell;
