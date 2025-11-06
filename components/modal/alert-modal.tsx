'use client';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '../ui/dialog';

interface AlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading: boolean;
  title?: string;
  description?: string;
}

export const AlertModal: React.FC<AlertModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  loading,
  title,
  description
}) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }
  const onChange = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onChange}>
      <DialogContent className="[&>button]:hidden">
        <h2 className="text-center text-2xl font-bold leading-8 text-destructive">
          Warning
        </h2>
        <DialogHeader className="space-y-2">
          <DialogTitle className="text-center">
            {title || 'Are you sure you want to delete this item ?'}
          </DialogTitle>
          <DialogDescription className="text-center">
            {description ||
              'This action cannot be undone. All data associated with this item will be permanently removed.'}
            will be permanently removed.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 flex items-center justify-center gap-3">
          <Button
            disabled={loading}
            variant="destructive"
            onClick={onConfirm}
            className="px-8"
          >
            Delete
          </Button>
          <Button
            disabled={loading}
            variant="outline"
            onClick={onClose}
            className="px-8"
          >
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
