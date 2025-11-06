'use client';
import { useDeleteRole } from '@/api/role-permissions-query';
import { AlertModal } from '@/components/modal/alert-modal';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { WithPermission } from '@/lib/permissions';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/userStore';
import { Role } from '@/types';
import { useQueryClient } from '@tanstack/react-query';
import { MoreHorizontal } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

interface CellActionProps {
  role: Role;
}

export const CellAction: React.FC<CellActionProps> = ({ role }) => {
  const [loading] = useState(false);
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const { mutate: deleteRole } = useDeleteRole();
  const queryClient = useQueryClient();

  const onConfirm = async () => {
    deleteRole(role.id, {
      onSuccess: () => {
        toast.success('Role deleted successfully!');
        queryClient
          .invalidateQueries({
            queryKey: ['role']
          })
          .catch();
        setOpen(false);
      },
      onError: (err) => {
        // console.error('Error deleting role:', err);
        toast.error('Something went wrong!');
      }
    });
  };

  const { permissions: userPermissions } = useAuthStore();

  return (
    <>
      <AlertModal isOpen={open} onClose={() => setOpen(false)} onConfirm={onConfirm} loading={loading} />
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild className={cn(role.name === 'SUPER_ADMIN' ? 'hidden' : '')}>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className={cn(role.name === 'SUPER_ADMIN' ? 'hidden' : '')}>
          <DropdownMenuLabel>Actions</DropdownMenuLabel>

          <WithPermission userPermissions={userPermissions} requiredPermission={'role.update'}>
            <DropdownMenuItem
              className={cn(role.name === 'SUPER_ADMIN' ? 'hidden' : '')}
              onClick={() => {
                router.push(`/dashboard/role/${role.id}`);
              }}
            >
              Edit
            </DropdownMenuItem>
          </WithPermission>
          {/* <DropdownMenuItem
            // onClick={() => router.push(`/dashboard/user/${role.id}`)}
            onClick={() => {
              router.push(`/dashboard/user/${role.id}`);
            }}
          >
            <Ban className="mr-2 h-4 w-4" />
            Disable
          </DropdownMenuItem> */}
          {/* <WithPermission userPermissions={userPermissions} requiredPermission={'role.delete'}>
            <DropdownMenuItem
              onClick={() => {
                setOpen(true);
              }}
            >
              Delete
            </DropdownMenuItem>
          </WithPermission> */}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
