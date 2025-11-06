'use client';
import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
// import { dummyUserRole } from '@/constants/data';
import { ComboBox } from '@/components/combo-box';
import { useGetRoles } from '@/api/role-permissions-query';
import { useCreateTeam } from '@/api/user-query';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';

const formSchema = z.object({
  firstName: z.string().min(1, 'first name is required.'),
  lastName: z.string().optional(),
  roleId: z.string().min(1, 'user role is required.'),
  email: z.string().min(1, 'email is required.').email(),
  password: z.string().min(6, 'password needs to be at least six characters.')
});

export default function CreateUserForm({ onClose }: { onClose: () => void }) {
  const { data, isSuccess } = useGetRoles({
    filter: true
  });
  const { mutate: createTeam } = useCreateTeam();
  const queryClient = useQueryClient();

  const roleOptions = isSuccess
    ? data.result.map((role: any) => ({
        value: role.id,
        label: role.name.replace('_', ' ').toLowerCase()
      }))
    : [];

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      roleId: '',
      email: '',
      password: ''
    }
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    createTeam(values, {
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: ['user'] });
        toast.success('Team created successfully');
        form.reset();
        onClose();
      },
      onError: () => {
        toast.error('Failed to create team');
      }
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">
        <div className="space-y-5">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center">
                  <FormLabel className="whitespace-nowrap">First Name</FormLabel>

                  <FormControl>
                    <Input className="ml-auto w-8/12" placeholder="" {...field} />
                  </FormControl>
                </div>

                <FormMessage className="text-right" />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center">
                  <FormLabel className="whitespace-nowrap">Last Name</FormLabel>

                  <FormControl>
                    <Input className="ml-auto w-8/12" placeholder="" {...field} />
                  </FormControl>
                </div>

                <FormMessage className="text-right" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="roleId"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center">
                  <FormLabel className="whitespace-nowrap">Team Role</FormLabel>

                  <FormControl>
                    <ComboBox options={roleOptions} className="ml-auto w-8/12" {...field} />
                  </FormControl>
                </div>

                <FormMessage className="text-right" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center">
                  <FormLabel className="whitespace-nowrap">Email</FormLabel>

                  <FormControl>
                    <Input className="ml-auto w-8/12" placeholder="" {...field} />
                  </FormControl>
                </div>

                <FormMessage className="text-right" />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center">
                  <FormLabel className="whitespace-nowrap">Password</FormLabel>

                  <FormControl>
                    <Input className="ml-auto w-8/12" placeholder="" {...field} />
                  </FormControl>
                </div>

                <FormMessage className="text-right" />
              </FormItem>
            )}
          />
        </div>

        <div className="flex items-center gap-4 ">
          <Button className="px-8" type="submit">
            Create
          </Button>
          <Button variant="outline" type="reset" className="px-8" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
    </Form>
  );
}
