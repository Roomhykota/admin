'use client';
import { Checkbox } from '@/components/ui/checkbox';
import { ColumnDef } from '@tanstack/react-table';
import Image from 'next/image';
import { useState } from 'react';
import { CellAction } from './cell-action';
import { Role } from '@/types';

export const columns: ColumnDef<Role>[] = [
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
    id: 'serial',
    header: 'ID',
    cell: ({ row }) => (
      <div className="flex items-center gap-x-2">
        <div className="text-sm leading-none">{row.index + 1}</div>
      </div>
    )
  },
  {
    accessorKey: 'name',
    header: 'Role',
    cell: ({ row }) => <div className="text-sm capitalize leading-none">{row.original.name.replace(/_/g, ' ').toLowerCase()}</div>
  },
  {
    header: 'CREATED BY',
    cell: ({ row }) => {
      let createdBy = '';
      if (row.original.name === 'SUPER_ADMIN' || row.original.name === 'TENANT' || row.original.name === 'PROPERTY_OWNER') {
        createdBy = 'SYSTEM';
      } else {
        createdBy = 'ADMIN';
      }
      return (
        <div className="flex min-h-8 items-center gap-x-2 capitalize">
          <div className="text-sm leading-none">{createdBy.toLowerCase()}</div>
        </div>
      );
    }
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => <CellAction role={row.original} />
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
