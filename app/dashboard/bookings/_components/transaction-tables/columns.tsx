'use client';
import { Checkbox } from '@/components/ui/checkbox';
import { Transaction } from '@/constants/data';
import { ColumnDef } from '@tanstack/react-table';
import Image from 'next/image';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { convertToINR } from '@/lib/utils';

export const columns: ColumnDef<Transaction>[] = [
  // {
  //   id: 'select',
  //   header: ({ table }) => <Checkbox checked={table.getIsAllPageRowsSelected()} onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)} aria-label="Select all" />,
  //   cell: ({ row }) => <Checkbox checked={row.getIsSelected()} onCheckedChange={(value) => row.toggleSelected(!!value)} aria-label="Select row" />,
  //   enableSorting: false,
  //   enableHiding: false
  // },

  {
    header: 'Tenant',
    cell: ({ row }) => (
      <div className="space-y-1">
        <div className="font-medium">
          {row.original.tenant?.firstName} {row.original.tenant?.lastName}
        </div>
        <div className="text-sm text-muted-foreground">{row.original.tenant?.email}</div>
      </div>
    )
  },

  {
    header: 'Owner',
    cell: ({ row }) => (
      <div className="space-y-1">
        <div className="font-medium">
          {row.original.owner?.firstName} {row.original.owner?.lastName}
        </div>
        <div className="text-sm text-muted-foreground">{row.original.owner?.email}</div>
      </div>
    )
  },

  {
    accessorKey: 'amount',
    header: 'Amount',
    cell: ({ row }) => <div className="font-semibold">₹{parseFloat(row.original.amount).toLocaleString()}</div>
  },

  {
    accessorKey: 'netAmountDebit',
    header: 'Net Amount',
    cell: ({ row }) => <div className="w-fit whitespace-nowrap text-sm">₹{parseFloat(row.original.netAmountDebit).toLocaleString()}</div>
  },

  {
    accessorKey: 'paymentMode',
    header: 'Payment Mode',
    cell: ({ row }) => {
      const mode = row.original.paymentMode;
      return (
        <Badge
          variant="outline"
          className={
            mode === 'NB'
              ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-50'
              : mode === 'CARD'
              ? 'border-green-200 bg-green-50 text-green-700 hover:bg-green-50'
              : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-50'
          }
        >
          {mode}
        </Badge>
      );
    }
  },
  {
    accessorKey: 'txnId',
    header: 'Transaction ID',
    cell: ({ row }) => <div className="max-w-32 truncate font-mono text-sm">{row.original.txnId}</div>
  },

  {
    accessorKey: 'mihpayid',
    header: 'Payment ID',
    cell: ({ row }) => <div className="font-mono text-sm">{row.original.mihpayid}</div>
  },
  {
    accessorKey: 'bankCode',
    header: 'Bank Code',
    cell: ({ row }) => <div className="font-mono text-sm">{row.original.bankCode}</div>
  },

  {
    accessorKey: 'pgType',
    header: 'PG Type',
    cell: ({ row }) => <div className="w-14 text-sm">{row.original.pgType}</div>
  },

  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.original.status;
      return (
        <Badge
          variant={status === 'success' ? 'default' : status === 'pending' ? 'secondary' : 'destructive'}
          className={
            status === 'success'
              ? 'bg-green-100 text-green-800 hover:bg-green-100'
              : status === 'pending'
              ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100'
              : 'bg-red-100 text-red-800 hover:bg-red-100'
          }
        >
          {status.toUpperCase()}
        </Badge>
      );
    }
  },

  {
    accessorKey: 'txnType',
    header: 'Transaction Type',
    cell: ({ row }) => {
      const txnType = row.original.txnType;
      return (
        <Badge variant="outline" className="w-fit whitespace-nowrap text-xs">
          {txnType.replace(/_/g, ' ')}
        </Badge>
      );
    }
  },

  {
    accessorKey: 'productInfo',
    header: 'Product Info',
    cell: ({ row }) => (
      <div className="max-w-32 truncate text-sm" title={row.original.productInfo}>
        {row.original.productInfo}
      </div>
    )
  },

  {
    accessorKey: 'errorCode',
    header: 'Error Code',
    cell: ({ row }) => <div className="font-mono text-sm">{row.original.errorCode}</div>
  },

  {
    accessorKey: 'bankRefNum',
    header: 'Bank Ref',
    cell: ({ row }) => (
      <div className="max-w-32 truncate font-mono text-sm" title={row.original.bankRefNum}>
        {row.original.bankRefNum}
      </div>
    )
  },

  {
    accessorKey: 'createdAt',
    header: 'Created At',
    cell: ({ row }) => (
      <div className="w-fit whitespace-nowrap text-sm">
        {new Date(row.original.createdAt).toLocaleDateString('en-IN', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })}
      </div>
    )
  },

  {
    accessorKey: 'updatedAt',
    header: 'Updated At',
    cell: ({ row }) => (
      <div className="w-fit whitespace-nowrap text-sm">
        {new Date(row.original.updatedAt).toLocaleDateString('en-IN', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })}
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
