'use client';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import * as VisuallyHidden from '@radix-ui/react-visually-hidden';

interface ModalProps {
  title?: string;
  description?: string;
  isOpen: boolean;
  onClose: () => void;
  children?: React.ReactNode;
}

export const Modal: React.FC<
  ModalProps & React.HTMLAttributes<HTMLDivElement>
> = ({ title, description, isOpen, onClose, children, ...props }) => {
  const onChange = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  const ModalHeader = () => (
    <DialogHeader>
      <DialogTitle className="tracking-normal">{title}</DialogTitle>
      <DialogDescription>{description}</DialogDescription>
    </DialogHeader>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onChange}>
      <DialogContent className={cn('[&>button]:hidden', props.className)}>
        {title ? (
          <ModalHeader />
        ) : (
          <VisuallyHidden.Root>
            <ModalHeader />
          </VisuallyHidden.Root>
        )}
        <div>{children}</div>
      </DialogContent>
    </Dialog>
  );
};
