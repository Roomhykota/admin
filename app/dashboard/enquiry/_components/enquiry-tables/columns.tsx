'use client';
// import { Checkbox } from '@/components/ui/checkbox';
import { Enquiry } from '@/constants/data';
import { ColumnDef } from '@tanstack/react-table';
import Image from 'next/image';
import { useState } from 'react';

export const columns: ColumnDef<Enquiry>[] = [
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
    accessorKey: 'name',
    header: 'NAME'
  },
  // {
  //   header: 'EMAIL',
  //   cell: ({ row }) => <div>{row.original.email}</div>
  // },
  {
    header: 'CONTACT NO.',
    cell: ({ row }) => <div>{row.original.contact}</div>
  },
  {
    header: 'MESSAGE',
    cell: ({ row }) => <div>{row.original.query}</div>
  },
  {
    header: 'CREATED AT',
    cell: ({ row }) => <div>{new Date(row.original.createdAt).toLocaleDateString('en-IN')}</div>
  }

  // {
  //   id: 'actions',
  //   cell: ({ row }) => <CellAction data={row.original} />
  // }
];

const ImageCell = ({ image }: { image: string }) => {
  const [hasError, setHasError] = useState(false);

  return (
    <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-md bg-gray-200">
      {image && !hasError ? ( // Check for image existence and error
        <Image
          src={image}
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
