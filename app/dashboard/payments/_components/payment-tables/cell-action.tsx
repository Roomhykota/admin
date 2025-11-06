'use client';

import { AlertModal } from '@/components/modal/alert-modal';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Finances } from '@/constants/data';
import { MoreHorizontal, Trash, FileText } from 'lucide-react';
// import { useRouter } from 'next/navigation';
import { useState } from 'react';
import jsPDF from 'jspdf';

interface CellActionProps {
  data: Finances;
}

export const CellAction: React.FC<CellActionProps> = ({ data }) => {
  const [loading] = useState(false);
  const [open, setOpen] = useState(false);
  // const router = useRouter();

  const onConfirm = async () => {
    setOpen(false);
  };

  // Try to load a unicode font to properly render the ₹ symbol.
  // Place a font file at public/fonts/NotoSans-Regular.ttf to enable this.
  const tryLoadUnicodeFont = async (doc: jsPDF): Promise<boolean> => {
    try {
      const res = await fetch('/fonts/NotoSans-Regular.ttf');
      if (!res.ok) return false;
      const buf = await res.arrayBuffer();
      let binary = '';
      const bytes = new Uint8Array(buf);
      for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
      const base64 = typeof window !== 'undefined' ? btoa(binary) : '';
      // @ts-ignore - jsPDF types don't expose VFS helpers
      doc.addFileToVFS('NotoSans-Regular.ttf', base64);
      // @ts-ignore
      doc.addFont('NotoSans-Regular.ttf', 'NotoSans', 'normal');
      doc.setFont('NotoSans');
      return true;
    } catch {
      return false;
    }
  };

  const handleDownloadInvoice = async () => {
    const doc = new jsPDF({ unit: 'pt' });

    const rupeeFontLoaded = await tryLoadUnicodeFont(doc);

    // Header
    doc.setFontSize(20);
    doc.text('ROOMHY INVOICE', 40, 50);

    doc.setFontSize(10);
    doc.text(`Invoice Date: ${new Date().toLocaleDateString()}`, 40, 70);
    doc.text(`Transaction ID: ${data.transactionId}`, 40, 85);

    // Separator
    doc.setDrawColor(200);
    doc.line(40, 95, 555, 95);

    // Tenant and Property
    doc.setFontSize(12);
    doc.text('Tenant Information', 40, 120);
    doc.setFontSize(10);
    doc.text(`Name: ${data.name}`, 40, 140);
    doc.text(`Property: ${data.stayingIn}`, 40, 155);

    // Payment Details
    doc.setFontSize(12);
    doc.text('Payment Details', 40, 185);
    doc.setFontSize(10);
    // Format amount with INR locale; prefer the ₹ symbol if a unicode font is loaded
    const amountString = (data.amount || 0).toLocaleString('en-IN');
    const formattedAmount = rupeeFontLoaded ? `₹ ${amountString}` : `INR ${amountString}`;
    doc.text(`Amount: ${formattedAmount}`, 40, 205);
    doc.text(`Payment Type: ${data.paymentType}`, 40, 220);
    doc.text(`Payment Mode: ${data.paymentMode}`, 40, 235);
    doc.text(`Status: ${data.paymentStatus}`, 40, 250);
    doc.text(`Date: ${new Date(data.date).toLocaleDateString()}`, 40, 265);
    doc.text(`Rent Month: ${data.rentMonth}`, 40, 280);

    // Footer
    doc.setFontSize(10);
    doc.text('Thank you for choosing Roomhy!', 40, 320);

    doc.save(`Roomhy_Invoice_${data.transactionId}.pdf`);
  };

  return (
    <>
      <AlertModal isOpen={open} onClose={() => setOpen(false)} onConfirm={onConfirm} loading={loading} />
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem onClick={handleDownloadInvoice}>
            <FileText className="mr-2 h-4 w-4" /> Download Invoice (PDF)
          </DropdownMenuItem>
          {/* <DropdownMenuItem onClick={() => setOpen(true)}>
            <Trash className="mr-2 h-4 w-4" /> 
            Delete
          </DropdownMenuItem> */}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
