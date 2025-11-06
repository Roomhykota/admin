'use client';
import { Checkbox } from '@/components/ui/checkbox';
import { Members } from '@/constants/data';
import { ColumnDef } from '@tanstack/react-table';
import Image from 'next/image';
import { useState } from 'react';
import { CellAction } from './cell-action';
import { cn } from '@/lib/utils';

export const columns: ColumnDef<Members>[] = [
  // {
  //   id: 'select',
  //   header: ({ table }) => (
  //     <Checkbox
  //       checked={table.getIsAllPageRowsSelected()}
  //       onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
  //       aria-label="Select all"
  //     />
  //   ),
  //   cell: ({ row }) => (
  //     <Checkbox
  //       checked={row.getIsSelected()}
  //       onCheckedChange={(value) => row.toggleSelected(!!value)}
  //       aria-label="Select row"
  //     />
  //   ),
  //   enableSorting: false,
  //   enableHiding: false
  // },

  {
    id: 'index serial',
    header: 'ID',
    cell: ({ row }) => <div>{row.index + 1}</div>
  },

  {
    id: 'name',
    header: 'Name',
    cell: ({ row }) => (
      <div>
        {row.original.firstName} {row.original.lastName}{' '}
      </div>
    )
  },
  {
    accessorKey: 'email',
    header: 'Email'
  },
  {
    accessorKey: 'role',
    header: 'Role',
    cell: ({ row }) => <div className="capitalize">{row.original.role ? row.original.role?.name.replace('_', ' ').toLowerCase() : 'N/A'}</div>
  },

  {
    accessorKey: 'location',
    header: 'Location',
    cell: ({ row }) => <div className="capitalize">{row.original.location ? row.original.location?.name : 'N/A'}</div>
  },

  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => (
      <div className={cn(row.original.role?.name === 'SUPER_ADMIN' ? 'invisible' : '')}>
        <CellAction data={row.original} />
      </div>
    )
  }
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
