'use client';
import { Checkbox } from '@/components/ui/checkbox';
import { Finances } from '@/constants/data';
import { ColumnDef } from '@tanstack/react-table';
import Image from 'next/image';
import { useState } from 'react';
import { CellAction } from './cell-action';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { Calendar, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Function to generate and download PDF invoice
const downloadInvoice = (payment: Finances) => {
  // Create invoice content
  const invoiceContent = `
    ROOMHY INVOICE
    
    Invoice Details:
    - Invoice Date: ${new Date().toLocaleDateString()}
    - Transaction ID: ${payment.transactionId}
    
    Tenant Information:
    - Name: ${payment.name}
    - Property: ${payment.stayingIn}
    
    Payment Details:
    - Amount: ₹${payment.amount}
    - Payment Type: ${payment.paymentType}
    - Payment Mode: ${payment.paymentMode}
    - Status: ${payment.paymentStatus}
    - Date: ${new Date(payment.date).toLocaleDateString()}
    - Rent Month: ${payment.rentMonth}
    
    Thank you for choosing Roomhy!
  `;

  // Create blob and download
  const blob = new Blob([invoiceContent], { type: 'text/plain' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Roomhy_Invoice_${payment.transactionId}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

export const columns: ColumnDef<Finances>[] = [
  // {
  //   id: 'select',
  //   header: ({ table }) => <Checkbox checked={table.getIsAllPageRowsSelected()} onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)} aria-label="Select all" />,
  //   cell: ({ row }) => <Checkbox checked={row.getIsSelected()} onCheckedChange={(value) => row.toggleSelected(!!value)} aria-label="Select row" />,
  //   enableSorting: false,
  //   enableHiding: false
  // },

  {
    header: 'Tenant Name',
    cell: ({ row }) => <div className="max-w-22 truncate font-medium">{row.original.name}</div>
  },

  {
    accessorKey: 'stayingIn',
    header: 'Property Name',
    cell: ({ row }) => <p className="whitespace-nowrap"> {row.original.stayingIn} </p>
  },
  {
    accessorKey: 'transactionId',
    header: 'Transaction ID',
    cell: ({ row }) => (
      <div className="group relative">
        <p className="max-w-20 cursor-help truncate">{row.original.transactionId}</p>
        {/* Tooltip */}
        <div className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2 transform whitespace-nowrap rounded-md bg-gray-900 px-3 py-2 text-xs text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          {row.original.transactionId}
          {/* Arrow */}
          <div className="absolute left-1/2 top-full h-0 w-0 -translate-x-1/2 transform border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
        </div>
      </div>
    )
  },
  {
    accessorKey: 'amount',
    header: 'Amount',
    cell: ({ row }) => <div className="font-semibold">₹{row.original.amount?.toLocaleString() || '0'}</div>
  },
  {
    accessorKey: 'paymentStatus',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.original.paymentStatus;
      return (
        <Badge
          variant={status === 'PAID' ? 'default' : 'secondary'}
          className={status === 'PAID' ? 'bg-green-100 text-green-800 hover:bg-green-100' : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100'}
        >
          {status === 'PAID' ? 'Paid' : status === 'DUE' ? 'Due' : status}
        </Badge>
      );
    }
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
            mode === 'ONLINE'
              ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-50'
              : mode === 'CASH'
              ? 'border-green-200 bg-green-50 text-green-700 hover:bg-green-50'
              : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-50'
          }
        >
          {mode === 'ONLINE' ? 'Online' : mode === 'CASH' ? 'Cash' : mode}
        </Badge>
      );
    }
  },
  {
    accessorKey: 'paymentType',
    header: 'Payment Type',
    cell: ({ row }) => {
      const paymentType = row.original.paymentType;

      const getBadgeVariant = (type: string) => {
        switch (type) {
          case 'MONTHLY':
            return 'bg-blue-100 text-blue-800 border-blue-200';
          case 'INITIAL_BOOKING':
            return 'bg-green-100 text-green-800 border-green-200';
          case 'DEPOSIT':
            return 'bg-yellow-100 text-yellow-800 border-yellow-200';
          case 'SECURITY_DEPOSIT':
            return 'bg-purple-100 text-purple-800 border-purple-200';
          case 'OTHER':
            return 'bg-gray-100 text-gray-800 border-gray-200';
          default:
            return 'bg-gray-100 text-gray-800 border-gray-200';
        }
      };

      const getDisplayText = (type: string) => {
        switch (type) {
          case 'MONTHLY':
            return 'Monthly';
          case 'INITIAL_BOOKING':
            return 'Initial Booking';
          case 'DEPOSIT':
            return 'Deposit';
          case 'SECURITY_DEPOSIT':
            return 'Security Deposit';
          case 'OTHER':
            return 'Other';
          default:
            return type;
        }
      };

      return (
        <span className={`inline-flex w-fit items-center whitespace-nowrap rounded-md border px-2.5 py-0.5 text-xs font-medium ${getBadgeVariant(paymentType)}`}>{getDisplayText(paymentType)}</span>
      );
    }
  },
  {
    accessorKey: 'rentMonth',
    header: 'Rent Month',
    cell: ({ row }) => {
      const rentMonth = row.original.rentMonth === 'N/A' ? 'N/A' : row.original.rentMonth?.charAt(0).toUpperCase() + row.original.rentMonth?.slice(1).toLowerCase();

      return (
        <div className="flex items-center gap-2 font-semibold">
          {rentMonth !== 'N/A' ? <Calendar className="h-4 w-4" /> : null} {rentMonth}
        </div>
      );
    }
  },
  {
    accessorKey: 'paymentReceipt',
    header: 'Payment Receipt',
    cell: ({ row }) => {
      const paymentReceipt = row.original.paymentReceipt;
      console.log('paymentReceipt', paymentReceipt);
      if (paymentReceipt === 'N/A' || paymentReceipt === null) {
        return <div className="font-semibold">N/A</div>;
      }
      return <ImageCell image={paymentReceipt} />;
    }
  },
  {
    accessorKey: 'date',
    header: 'Date',
    cell: ({ row }) => (
      <p className="max-xl:w-32">
        {' '}
        {new Date(row.original.date).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          timeZone: 'UTC'
        })}{' '}
      </p>
    )
  },

  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => <CellAction data={row.original} />
  }
];

const ImageCell = ({ image }: { image: string }) => {
  const [hasError, setHasError] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-md bg-gray-200">
        {image && !hasError ? ( // Check for image existence and error
          <Image
            src={image}
            alt="image"
            height={48}
            width={48}
            className="h-full w-full cursor-pointer object-cover"
            onError={() => setHasError(true)} // Set error if image fails to load
            onClick={() => setIsModalOpen(true)}
          />
        ) : (
          <div className="text-gray-500">NA</div> // Show NA if image not found or error
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Payment Receipt" description="View payment receipt image">
        <div className="flex justify-center">
          <Image src={image} alt="Payment Receipt" width={400} height={400} className="max-h-[70vh] w-auto object-contain" />
        </div>
      </Modal>
    </>
  );
};

export default ImageCell;
