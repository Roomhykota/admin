'use client';
// import { Checkbox } from '@/components/ui/checkbox';
import { Properties } from '@/constants/data';
import { ColumnDef } from '@tanstack/react-table';
import { CellAction } from './cell-action';
import { useState } from 'react';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

export const columns: ColumnDef<Properties>[] = [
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
    id: 'name',
    header: 'Property Name',
    cell: ({ row }) => (
      <div className="flex items-center gap-4 ">
        <ImageCell image={row?.original?.thumbnail?.secureUrl} />
        <p className="capitalize">{row?.original?.name}</p>
      </div>
    )
  },

  {
    id: 'owner',
    header: 'Owner Name',
    cell: ({ row }) => (
      <div className="w-24">
        <p className="capitalize">
          {row?.original?.owners?.firstName} {row?.original?.owners?.lastName}
        </p>
      </div>
    )
  },

  {
    id: 'city',
    header: 'City',
    cell: ({ row }) => (
      <div className="w-24 space-y-1">
        <p className="capitalize">{row?.original?.city?.name}</p>
      </div>
    )
  },
  {
    id: 'area',
    header: 'Area',
    cell: ({ row }) => (
      <div className="w-24 space-y-1">
        <p className="capitalize">{row?.original?.area?.name}</p>
      </div>
    )
  },
  {
    id: 'size',
    header: 'Property Size',
    cell: ({ row }) => <div className="w-40 space-y-1">{row?.original?.size}</div>
  },

  {
    accessorKey: 'about',
    header: 'Description',
    // this will html render the description
    cell: ({ row }) => <ScrollArea className="h-16 w-40 ">{row?.original?.description ? <div dangerouslySetInnerHTML={{ __html: row?.original?.description }} /> : 'N/A'}</ScrollArea>
  },
  {
    accessorKey: 'address',
    header: 'Address',

    cell: ({ row }) => <ScrollArea className="h-16 w-40 ">{row?.original?.address}</ScrollArea>
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const status = row?.original?.status?.toLowerCase() || 'n/a';
      return (
        <Badge variant={status === 'approved' ? 'default' : status === 'disabled' ? 'destructive' : status === 'pending' ? 'secondary' : 'outline'}>
          <p className="capitalize">{status}</p>
        </Badge>
      );
    }
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => <CellAction data={row?.original} />
  }
];

const ImageCell = ({ image }: { image: string }) => {
  const [hasError, setHasError] = useState(false);
  // const imageUrl1 = process.env.NEXT_PUBLIC_IMAGES;
  // const imageUrl = `${imageUrl1}/${image}`; // Assuming imageUrl is defined

  return (
    <div className="flex h-16  w-16 items-center justify-center overflow-hidden rounded-lg bg-muted-foreground/50">
      {image &&
        !hasError && ( // Check for image existence and error
          <Image
            src={image}
            alt="image"
            height={60}
            width={60}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="h-full w-full object-cover"
            onError={() => setHasError(true)} // Set error if image fails to load
          />
        )}
    </div>
  );
};

/* 
2024-11-13T18:00:00.000Z
*/
