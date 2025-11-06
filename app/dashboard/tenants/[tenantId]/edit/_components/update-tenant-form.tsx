'use client';
import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { dummyOptions, genderOptions } from '@/constants/data';
import DatePicker from '@/components/date-picker';
import { differenceInDays } from 'date-fns';
import DateRangePicker from '@/components/date-range-picker';
import { useGetTenant, useUpdateTenant } from '@/api/user-query';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { useParams } from 'next/navigation';

const formSchema = z.object({
  firstName: z.string().min(1, 'first name is required.'),
  lastName: z.string().min(1, 'last name is required.'),
  gender: z.string().min(1, 'gender is required.'),
  dateOfBirth: z.union([z.date(), z.string()], {
    required_error: 'date of birth is required.'
  }),
  phone: z.string().min(1, 'phone is required.'),
  email: z.string().min(1, 'email is required.').email(),
  emergencyContactName: z.string().min(1, 'name is required.'),
  emergencyContactPhone: z.string().min(1, 'emergency phone is required.'),
  emergencyContactRelationship: z.string().optional(),
  permanentAddress: z.string().min(1, 'permanent address is required.'),
  currentProof: z.string().optional(),
  profession: z.string().min(1, 'profession is required.'),
  stayDuration: z.union([
    z.object({
      from: z.date().nullable(),
      to: z.date().nullable()
    }),
    z.string().optional()
  ]),
  roomPreference: z.string().optional(),
  specialRequirements: z.string().optional()
});

export default function UpdateTenantForm() {
  const { tenantId } = useParams();
  const initialValues = {
    firstName: '',
    lastName: '',
    gender: '',
    dateOfBirth: undefined,
    phone: '',
    // address: '',
    email: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyContactRelationship: '',
    permanentAddress: '',
    currentProof: '',
    profession: '',
    stayDuration: {
      from: null,
      to: null
    },
    roomPreference: '',
    specialRequirements: ''
  };

  const { data, isLoading, isFetched, isFetching } = useGetTenant(
    tenantId as string
  );

  if (isLoading || !isFetched || isFetching) {
    return (
      <div className="flex h-60 items-center justify-center">
        <Loader2 className="mr-2 animate-spin" />
        <span>Loading...</span>
      </div>
    );
  }

  const defaultValues = isFetched
    ? {
        firstName: data.firstName,
        lastName: data.lastName,
        gender: data.gender,
        dateOfBirth: new Date(data.dateOfBirth),
        phone: data.phone,
        // address: data.address,
        email: data.email,
        emergencyContactName: data.emergencyContactName,
        emergencyContactPhone: data.emergencyContactPhone,
        emergencyContactRelationship: data.emergencyContactRelationship,
        permanentAddress: data.permanentAddress,
        currentProof: data.currentProof,
        profession: data.profession,
        stayDuration: {
          from: null,
          to: null
        },
        roomPreference: data.roomPreference,
        specialRequirements: data.specialRequirements
      }
    : initialValues;

  return <UpdateForm previousValues={defaultValues} />;
}
function UpdateForm({ previousValues }: { previousValues?: any }) {
  const { tenantId } = useParams();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: previousValues
  });

  const { mutate: updateUser, isPending } = useUpdateTenant(tenantId as string);
  const queryClient = useQueryClient();

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (values.stayDuration && typeof values.stayDuration !== 'string') {
      const { from, to } = values.stayDuration;
      if (from && to) {
        const days = differenceInDays(to, from);
        values.stayDuration = days.toString();
      } else {
        values.stayDuration = '';
      }
    }
    values.dateOfBirth = (values.dateOfBirth as Date).toISOString();
    values.gender = values.gender.toUpperCase();

    updateUser(values, {
      onSuccess: (data) => {
        queryClient.invalidateQueries({
          queryKey: ['user']
        });
        form.reset();
        const message = data.message ?? 'Tenant Successfully Updated';
        toast(message, {
          position: 'top-right'
        });
      },
      onError: (err: any) => {
        const message = err?.response?.data?.message ?? 'Something went wrong!';
        toast.error(message, {
          position: 'top-right'
        });
      }
    });
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col gap-4"
      >
        <h3 className="mt-4">Personal Information</h3>
        <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>First Name</FormLabel>

                <FormControl>
                  <Input className="" placeholder="" {...field} />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Last Name</FormLabel>

                <FormControl>
                  <Input className="" placeholder="" {...field} />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="gender"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Gender</FormLabel>
                <Select
                  name="gender"
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Gender" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {genderOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <FormMessage />
              </FormItem>
            )}
          />

          <DatePicker
            name="dateOfBirth"
            label="Date of Birth"
            control={form.control}
            dateDisable="future"
          />

          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Phone Number</FormLabel>

                <FormControl>
                  <Input className="" placeholder="" {...field} />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />
          {/* <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Address</FormLabel>

                <FormControl>
                  <Input className="" placeholder="" {...field} />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          /> */}
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>

                <FormControl>
                  <Input type="email" className="" placeholder="" {...field} />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <h3 className="mt-4">Emergency Contact</h3>
        <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
          <FormField
            control={form.control}
            name="emergencyContactName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>

                <FormControl>
                  <Input className="" placeholder="" {...field} />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="emergencyContactPhone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Phone number</FormLabel>

                <FormControl>
                  <Input className="" placeholder="" {...field} />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="emergencyContactRelationship"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Relationship</FormLabel>

                <FormControl>
                  <Input className="" placeholder="" {...field} />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <h3 className="mt-4">General Information</h3>
        <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
          <FormField
            control={form.control}
            name="permanentAddress"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Permanent Address</FormLabel>

                <FormControl>
                  <Input className="" placeholder="" {...field} />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="currentProof"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Current Proof</FormLabel>

                <FormControl>
                  <Input className="" placeholder="" {...field} />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="profession"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Profession</FormLabel>

                <FormControl>
                  <Input className="" placeholder="" {...field} />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />

          <DateRangePicker
            control={form.control}
            name="stayDuration"
            label="Expected Stay Duration"
          />

          <FormField
            control={form.control}
            name="roomPreference"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Room Preferences</FormLabel>
                <Select
                  name="roomPreference"
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Preference" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {dummyOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="specialRequirements"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Special Requirements</FormLabel>

                <FormControl>
                  <Input className="" placeholder="" {...field} />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        {/* <h3 className="mt-4">Documentation</h3>
        <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
          <div className="space-y-2">
            <p className="text-xs">Identity Verification Document</p>
            <FormField
              control={form.control}
              name="adhar"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Upload Aadhaar card</FormLabel>

                  <FormControl>
                    <Input
                      type="file"
                      className="px-0 py-0 shadow-none file:mr-4 file:h-full file:cursor-pointer file:bg-secondary file:px-4 hover:file:bg-muted"
                      ref={adharRef}
                      onChange={(e) => field.onChange(e.target.files?.[0])}
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="space-y-2">
            <p className="text-xs">Property Ownership Document</p>
            <FormField
              control={form.control}
              name="taxReceipt"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Property Tax Receipt</FormLabel>
                  <FormControl>
                    <Input
                      type="file"
                      className="px-0 py-0 shadow-none file:mr-4 file:h-full file:cursor-pointer file:bg-secondary file:px-4 hover:file:bg-muted"
                      ref={taxReceiptRef}
                      onChange={(e) => field.onChange(e.target.files?.[0])}
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="space-y-2">
            <p className="text-xs">Address Proof</p>
            <FormField
              control={form.control}
              name="utilityBill"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Upload Utility Bill</FormLabel>
                  <FormControl>
                    <Input
                      type="file"
                      className="px-0 py-0 shadow-none file:mr-4 file:h-full file:cursor-pointer file:bg-secondary file:px-4 hover:file:bg-muted"
                      ref={utilityBillRef}
                      onChange={(e) => field.onChange(e.target.files?.[0])}
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div> */}
        <div className="mt-10 flex items-center gap-4">
          <Button className="px-8" type="submit">
            {isPending ? (
              <span className="flex items-center gap-2">
                <Loader2 strokeWidth={3} className="size-3.5 animate-spin" />{' '}
                Saving ..
              </span>
            ) : (
              'Save User'
            )}
          </Button>
          <Button variant="outline" type="reset" className="px-10">
            Cancel
          </Button>
        </div>
      </form>
    </Form>
  );
}
