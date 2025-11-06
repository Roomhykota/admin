'use client';
import { useChangePropertyStatus } from '@/api/property-query';
import { AlertModal } from '@/components/modal/alert-modal';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Properties } from '@/constants/data';
import axiosInstance from '@/lib/axios';
import { WithPermission } from '@/lib/permissions';
import { useAuthStore } from '@/store/userStore';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { MoreHorizontal, Edit, Trash, Eye, Check, Ban, Clock, Building, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Separator } from '@/components/ui/separator';

interface CellActionProps {
  data: Properties;
}

export const CellAction: React.FC<CellActionProps> = ({ data }) => {
  const [loading] = useState(false);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();

  const { mutate } = useChangePropertyStatus(data.id);

  const handleStatus = (status: string) => {
    mutate(
      { status },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['property'] });
          toast.success('Property status updated successfully!');
        },
        onError: () => {
          toast.error('Failed to update property status');
        }
      }
    );
  };

  const onConfirm = async () => {
    setOpen(false);
    deleteProperty();
  };

  const { mutate: deleteProperty } = useMutation({
    mutationFn: async () => {
      await axiosInstance.delete(`/property/${data.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['property'] });
      toast.success('Property deleted successfully!');
    },
    onError: () => {
      toast.error('Failed to delete property');
    }
  });

  const { permissions: userPermissions, user } = useAuthStore();

  return (
    <>
      <AlertModal isOpen={open} onClose={() => setOpen(false)} onConfirm={onConfirm} loading={loading} />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          {user?.role?.name === 'SUPER_ADMIN' && (
            <WithPermission userPermissions={userPermissions} requiredPermission={'property.update'}>
              <DropdownMenuItem onClick={() => handleStatus('APPROVED')}>
                <Check className="mr-2 h-4 w-4" /> Approve
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleStatus('PENDING')}>
                <Clock className="mr-2 h-4 w-4" /> Pending
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleStatus('DISABLED')}>
                <Ban className="mr-2 h-4 w-4" /> Disable
              </DropdownMenuItem>
            </WithPermission>
          )}
          <Separator />
          <WithPermission userPermissions={userPermissions} requiredPermission={'property.read'}>
            <DropdownMenuItem onClick={() => router.push(`/dashboard/properties/${data.id}/view`)}>
              <Eye className="mr-2 h-4 w-4" /> View Property
            </DropdownMenuItem>
          </WithPermission>

          <WithPermission userPermissions={userPermissions} requiredPermission={'room.read'}>
            <DropdownMenuItem onClick={() => router.push(`/dashboard/properties/${data.id}/rooms`)}>
              <Building className="mr-2 h-4 w-4" /> Manage Rooms
            </DropdownMenuItem>
          </WithPermission>

          <WithPermission userPermissions={userPermissions} requiredPermission={'tenant-room.read'}>
            <DropdownMenuItem onClick={() => router.push(`/dashboard/properties/${data.id}/current-tenant`)}>
              <Users className="mr-2 h-4 w-4" /> Current & Past Tenants
            </DropdownMenuItem>
          </WithPermission>

          <WithPermission userPermissions={userPermissions} requiredPermission={'property.update'}>
            <DropdownMenuItem onClick={() => router.push(`/dashboard/properties/${data.id}/edit`)}>
              <Edit className="mr-2 h-4 w-4" /> Edit
            </DropdownMenuItem>
          </WithPermission>

          {/* <WithPermission userPermissions={userPermissions} requiredPermission={'property.delete'}>
            <DropdownMenuItem onClick={() => setOpen(true)}>
              <Trash className="mr-2 h-4 w-4" /> Delete
            </DropdownMenuItem>
          </WithPermission> */}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
