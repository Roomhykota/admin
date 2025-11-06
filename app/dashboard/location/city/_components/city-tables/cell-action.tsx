'use client';
import { useDeleteUser } from '@/api/user-query';
import { AlertModal } from '@/components/modal/alert-modal';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Location } from '@/constants/data';
import axiosInstance from '@/lib/axios';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Edit, MoreHorizontal, Plus } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { UpdateCityModal } from '../edit-city';
import { WithPermission } from '@/lib/permissions';
import { useAuthStore } from '@/store/userStore';
interface CellActionProps {
  data: Location;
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
          queryKey: ['cities']
        });
        toast.success('Location deleted successfully');
        setOpen(false);
      },
      onError: () => {
        toast.error('Something went wrong!');
      }
    });
  };
  const [modalopen, setModalOpen] = useState(false);
  const [areaModalOpen, setAreaModalOpen] = useState(false);
  return (
    <>
      <AlertModal isOpen={open} onClose={() => setOpen(false)} onConfirm={onConfirm} loading={loading} />
      <UpdateCityModal open={modalopen} setOpen={setModalOpen} data={data} />
      <AddAreaModal open={areaModalOpen} setOpen={setAreaModalOpen} data={data} />
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>

          <WithPermission userPermissions={permissions} requiredPermission={'location.update'}>
            <DropdownMenuItem onClick={() => setModalOpen(true)}>
              <Edit className="mr-2 h-4 w-4" /> Edit
            </DropdownMenuItem>
          </WithPermission>
          <WithPermission userPermissions={permissions} requiredPermission={'location.create'}>
            <DropdownMenuItem onClick={() => setAreaModalOpen(true)}>
              <Plus className="mr-2 h-4 w-4" /> Add Area
            </DropdownMenuItem>
          </WithPermission>
          {/* <DropdownMenuItem
            onClick={() => router.push(`/dashboard/user/${data.id}`)}
          >
            Disable
          </DropdownMenuItem> */}
          {/* <DropdownMenuItem onClick={() => setOpen(true)}>
            <Trash className="mr-2 h-4 w-4" /> Delete
          </DropdownMenuItem> */}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};

const AddAreaModal = ({ open, setOpen, data }: { open: boolean; setOpen: (open: boolean) => void; data: any }) => {
  const queryClient = useQueryClient();

  const form = useForm({
    defaultValues: {
      name: '',
      parentId: data?.id,
      type: 'AREA'
    }
  });

  const onSubmit = (data: any) => {
    if (!data.name) {
      return toast.error('Area name is required');
    }
    data.name = data.name.trim();
    mutate(data);
  };

  const { mutate } = useMutation({
    mutationKey: ['cities'],
    mutationFn: async (payload: any) => {
      const { data } = await axiosInstance.post('/location', payload, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      return data.data;
    },

    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ['cities']
      });
      setOpen(false);
      toast.success('Location Added successfully.');
    },
    onError: (err) => {
      toast.error('Something went wrong!');
    }
  });

  return (
    <Modal
      title={`Add Area to ${data.name} city`}
      description={`This will add an area to the selected city. right now you are adding area to ${data.name} city.`}
      isOpen={open}
      onClose={() => setOpen(false)}
      // className="top-[10%] max-w-2xl translate-y-[-10%] bg-gradient-to-r from-card from-[30%] via-primary/30 via-90%
      //   to-primary/40  [&>button]:block [&>button]:opacity-100"
    >
      <Form {...form}>
        <form className="mt-2" onSubmit={form.handleSubmit(onSubmit)}>
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="whitespace-nowrap">Area Name</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
              </FormItem>
            )}
          />
          <Button type="submit" className="mt-7">
            Add Area to {data.name}
          </Button>
        </form>
      </Form>
    </Modal>
  );
};
