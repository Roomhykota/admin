'use client';
import React, { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useGetPermissions, useGetRole, useUpdatePermissions } from '@/api/role-permissions-query';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
// import { rolePermissions } from '@/constants/data';

const formSchema = z.object({
  name: z.string().min(1, 'name is required.'),
  permissions: z.array(z.string()).min(1, 'Please select at least one permission.')
});

export default function UpdateRoleForm({ roleId }: { roleId: string }) {
  const { data: rolePermissions, isLoading, isFetching } = useGetPermissions();
  const { data: singleRole, isLoading: isLoadingRole, isFetching: isFetchingRole } = useGetRole(roleId);
  const { mutate: updatePermissions } = useUpdatePermissions();
  const queryClient = useQueryClient();
  const { push } = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      permissions: []
    }
  });

  // When the singleRole data is available, update the form values
  useEffect(() => {
    if (singleRole) {
      form.reset({
        name: singleRole.name.replace(/_/g, ' ').toLowerCase(),
        permissions: singleRole.permissions
      });
    }
  }, [singleRole, form]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    updatePermissions(
      {
        roleId,
        payload: { name: values.name, permissions: values.permissions }
      },
      {
        onSuccess: (data) => {
          queryClient
            .invalidateQueries({
              queryKey: ['role']
            })
            .catch();
          toast.success('Role Updated Successfully');

          push('/dashboard/role');
        },
        onError: (err: any) => {
          toast.error(err?.response?.data?.message, {
            position: 'top-right'
          });
        }
      }
    );
    form.reset();
  }

  if (isLoading || isFetching || isLoadingRole || isFetchingRole)
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="animate-spin" />
      </div>
    );

  return (
    <Card className="w-full flex-shrink-0 max-xl:flex-1 sm:min-w-80">
      <CardContent className="mt-5">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <div className="mb-4">
                    <FormLabel className="text-base">Enter Role Name</FormLabel>
                  </div>

                  <FormControl>
                    <Input className="h-10 w-full max-w-xs" placeholder="Enter role name here..." {...field} />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="permissions"
              render={() => (
                <FormItem>
                  <div className="mb-4">
                    <h3 className="text-base font-medium">Permissions</h3>
                    <FormDescription>select permissions that you want to give to this Roles</FormDescription>
                  </div>
                  <div className="grid grid-cols-2 gap-4 rounded-lg bg-secondary px-2 py-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                    {rolePermissions?.map((item: any) => (
                      <FormField
                        key={item.id}
                        control={form.control}
                        name="permissions"
                        render={({ field }) => {
                          return (
                            <FormItem key={item.id} className="flex items-center space-x-3 space-y-0">
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(item.id)}
                                  onCheckedChange={(checked) => {
                                    return checked ? field.onChange([...field.value, item.id]) : field.onChange(field.value?.filter((value: string) => value !== item.id));
                                  }}
                                />
                              </FormControl>
                              {/* <FormLabel className="font-normal">{item.name.replace(/_/g, ' ')}</FormLabel> */}
                              <FormLabel className="font-normal">
                                {item.name
                                  ? item.name
                                      .replace(/[._-]/g, ' ')
                                      .split(' ')
                                      .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
                                      .join(' ')
                                  : item.label}
                              </FormLabel>
                            </FormItem>
                          );
                        }}
                      />
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end">
              <Button size="lg" type="submit">
                Update Role
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
