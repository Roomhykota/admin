'use client';
import { useAssignRole, useGetRoles } from '@/api/role-permissions-query';
import { useDeleteUser } from '@/api/user-query';
import { ComboBox } from '@/components/combo-box';
import { AlertModal } from '@/components/modal/alert-modal';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Modal } from '@/components/ui/modal';
import { Members, Roles } from '@/constants/data';
import { useQueryClient } from '@tanstack/react-query';
import { MoreHorizontal } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { WithPermission } from '@/lib/permissions';
import { useAuthStore } from '@/store/userStore';

interface CellActionProps {
  data: Members;
}

export const CellAction: React.FC<CellActionProps> = ({ data }) => {
  const [loading] = useState(false);
  const [open, setOpen] = useState(false);
  const { mutate } = useDeleteUser();
  const queryClient = useQueryClient();
  const { permissions } = useAuthStore();
  const onConfirm = async () => {
    mutate(data.id, {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ['user', 'role']
        });
        toast.success('Team Member deleted successfully');
        setOpen(false);
      },
      onError: () => {
        toast.error('Something went wrong!');
      }
    });
  };
  const [modalopen, setModalOpen] = useState(false);

  return (
    <>
      <AlertModal isOpen={open} onClose={() => setOpen(false)} onConfirm={onConfirm} loading={loading} />
      <UpdateRoleModal open={modalopen} setOpen={setModalOpen} userData={data} />
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>

          {/* <WithPermission userPermissions={permissions} requiredPermission={'team.update'}>
            <DropdownMenuItem onClick={() => setModalOpen(true)}>Edit</DropdownMenuItem>
          </WithPermission>
          <WithPermission userPermissions={permissions} requiredPermission={'team.update'}>
            <DropdownMenuItem onClick={() => router.push(`/dashboard/user/${data.id}`)}>Disable</DropdownMenuItem>
          </WithPermission> */}
          {/* <WithPermission userPermissions={permissions} requiredPermission={'team.delete'}>
            <DropdownMenuItem onClick={() => setOpen(true)}>Delete</DropdownMenuItem>
          </WithPermission> */}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};

const UpdateRoleModal = ({ open, setOpen, userData }: { open: boolean; setOpen: (open: boolean) => void; userData: Members }) => {
  const { data, isLoading, isFetching } = useGetRoles({
    filter: true
  });
  const { mutate: assignRole } = useAssignRole();
  const queryClient = useQueryClient();

  const form = useForm({
    defaultValues: {
      email: '',
      role: userData?.role?.id
    }
  });

  if (isLoading || isFetching) return null;

  const roleOptions = data?.result?.map((role: Roles) => ({
    value: role.id,
    label: role.name.replace(/_/g, ' ').toLowerCase()
  }));

  const onSubmit = (data: any) => {
    assignRole(
      { userId: userData.id, roleId: data.role },
      {
        onSuccess: (data) => {
          queryClient.invalidateQueries({
            queryKey: ['user', 'role']
          });
          setOpen(false);
          toast.success('Role Assigned Successfully');
        },
        onError: (err) => {
          // console.error('Error assigning role:', err);
          toast.error('Something went wrong!');
        }
      }
    );
  };

  return (
    <Modal
      title={`Update Role for ${userData.firstName} ${userData.lastName}`}
      description="Changing the role will affect the user permissions"
      isOpen={open}
      onClose={() => setOpen(false)}
      // className="top-[10%] max-w-2xl translate-y-[-10%] bg-gradient-to-r from-card from-[30%] via-primary/30 via-90%
      //   to-primary/40  [&>button]:block [&>button]:opacity-100"
    >
      <Form {...form}>
        <form className="mt-2" onSubmit={form.handleSubmit(onSubmit)}>
          <FormField
            control={form.control}
            name="role"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="whitespace-nowrap">Select Role</FormLabel>
                <FormControl>
                  <ComboBox options={roleOptions} {...field} />
                </FormControl>
              </FormItem>
            )}
          />
          <Button type="submit" className="mt-7">
            Change Role
          </Button>
        </form>
      </Form>
    </Modal>
  );
};
