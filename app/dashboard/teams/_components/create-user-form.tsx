'use client';
import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
// import { dummyUserRole } from '@/constants/data';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useGetRoles } from '@/api/role-permissions-query';
import { useCreateTeam } from '@/api/user-query';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import SearchableCombobox from '@/components/combobox';

const formSchema = z.object({
  firstName: z.string().min(1, 'first name is required.'),
  lastName: z.string().optional(),
  roleId: z.string().min(1, 'user role is required.'),
  email: z.string().min(1, 'email is required.').email(),
  password: z.string().min(6, 'password needs to be at least six characters.'),
  location: z.string().optional()
});

export default function CreateUserForm({ onClose }: { onClose: () => void }) {
  const { data, isSuccess, isLoading, isError } = useGetRoles({
    filter: true
  });
  const { mutate: createTeam } = useCreateTeam();
  const queryClient = useQueryClient();
  const [selectedRole, setSelectedRole] = React.useState<string | null>(null);

  const roleOptions = React.useMemo(() => {
    if (!isSuccess || !data?.result || !Array.isArray(data.result)) {
      return [];
    }

    const options = data.result
      .map((role: any) => ({
        value: role?.id || '',
        label: role?.name?.replace(/_/g, ' ').toLowerCase() || 'Unknown Role'
      }))
      .filter((option: { value: string; label: string }) => option.value && option.label !== 'Unknown Role');

    return options;
  }, [data, isSuccess]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      roleId: '',
      location: '',
      email: '',
      password: ''
    }
  });

  const isCityManager = React.useCallback(() => {
    if (!selectedRole || !isSuccess || !data?.result) return false;
    const role = data.result.find((r: any) => r.id === selectedRole);
    return role?.name?.toLowerCase().includes('city');
  }, [selectedRole, data, isSuccess]);

  const isAreaManager = React.useCallback(() => {
    if (!selectedRole || !isSuccess || !data?.result) return false;
    const role = data.result.find((r: any) => r.id === selectedRole);
    return role?.name?.toLowerCase().includes('area');
  }, [selectedRole, data, isSuccess]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    createTeam(values, {
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: ['user'] });
        toast.success('Team created successfully');
        form.reset();
        setSelectedRole(null);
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
                    <div className="ml-auto w-8/12">
                      {isError ? (
                        <div className="flex h-10 items-center rounded-md border border-red-200 bg-red-50 px-3 text-sm text-red-600">Error loading roles. Please try again.</div>
                      ) : (
                        <Select
                          onValueChange={(value) => {
                            field.onChange(value);
                            setSelectedRole(value);
                          }}
                          value={field.value}
                          disabled={isLoading || isError}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder={isLoading ? 'Loading roles...' : 'Select an option...'} />
                          </SelectTrigger>
                          <SelectContent>
                            {roleOptions.map((option: { value: string; label: string }) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label
                                  .split(' ')
                                  .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
                                  .join(' ')}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                  </FormControl>
                </div>

                <FormMessage className="text-right" />
              </FormItem>
            )}
          />

          {isCityManager() && (
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center">
                    <FormLabel className="whitespace-nowrap">City</FormLabel>
                    <FormControl>
                      <div className="ml-auto w-8/12">
                        <SearchableCombobox
                          endpoint={`/location`}
                          placeholder="Search for a city..."
                          emptyMessage="No cities found"
                          onChange={field.onChange}
                          disabled={field.disabled}
                          name={field.name}
                          queryParams={{ type: 'CITY' }}
                          boxFor="CITY"
                          renderItem={(item) => item.name}
                        />
                      </div>
                    </FormControl>
                  </div>
                  <FormMessage className="text-right" />
                </FormItem>
              )}
            />
          )}

          {isAreaManager() && (
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center">
                    <FormLabel className="whitespace-nowrap">Area</FormLabel>
                    <FormControl>
                      <div className="ml-auto w-8/12">
                        <SearchableCombobox
                          endpoint={`/location`}
                          placeholder="Search for an area..."
                          emptyMessage="No areas found"
                          onChange={field.onChange}
                          disabled={field.disabled}
                          name={field.name}
                          queryParams={{ type: 'AREA' }}
                          renderItem={(item) => `${item.name} - ${item?.parent?.name}`}
                          boxFor="AREA"
                        />
                      </div>
                    </FormControl>
                  </div>
                  <FormMessage className="text-right" />
                </FormItem>
              )}
            />
          )}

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
