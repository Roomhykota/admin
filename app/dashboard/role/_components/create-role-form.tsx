'use client';
import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCreateRole, useGetPermissions } from '@/api/role-permissions-query';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { WithPermission } from '@/lib/permissions';
import { useAuthStore } from '@/store/userStore';

const formSchema = z.object({
  title: z.string().min(1, 'Role is required.'),
  permissions: z.array(z.string()).min(1, 'Please select at least one permission.')
});

export default function CreateRoleForm() {
  const { data: rolePermissions, isLoading, isFetching } = useGetPermissions();
  const { mutate: createRole } = useCreateRole();
  const queryClient = useQueryClient();
  const { permissions } = useAuthStore();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      permissions: []
    }
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    createRole(
      { title: values.title, permissions: values.permissions },
      {
        onSuccess: (data) => {
          queryClient
            .invalidateQueries({
              queryKey: ['role']
            })
            .catch();
          toast.success('Role created successfully!');
        },
        onError: (err) => {
          // console.error("Error creating role:", err);
          toast.error('Something went wrong!');
        }
      }
    );
    form.reset();
  }

  if (isLoading || isFetching) return null;

  return (
    <Card className="flex-shrink-0 max-xl:flex-1 sm:min-w-80">
      <CardContent className="mt-5">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <div className="mb-4">
                    <FormLabel className="text-base">Enter Role Name</FormLabel>
                    <FormDescription>Enter the role name that you want to create</FormDescription>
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
            <WithPermission userPermissions={permissions} requiredPermission={'role.create'}>
              <div className="flex justify-end">
                <Button size="lg" type="submit">
                  Create Role
                </Button>
              </div>
            </WithPermission>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
