'use client';
import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { paymentModeOptions } from '@/constants/data';
import { ComboBox } from '@/components/combo-box';
import DatePicker from '@/components/date-picker';
import { useCreatePayment } from '@/api/payment-query';
import { useGetProperties } from '@/api/property-query';
import { useGetTenants } from '@/api/user-query';
import { useAuthStore } from '@/store/userStore';
import { Loader2 } from 'lucide-react';

const formSchema = z.object({
  propertyId: z.string().min(1, 'Property is required.'),
  tenantId: z.string().min(1, 'Tenant is required.'),
  amount: z.number().min(0.01, 'Amount must be greater than 0'),
  modeOfPayment: z.string().min(1, 'Mode of payment is required.'),
  date: z.preprocess(
    (value) => (typeof value === 'string' ? new Date(value) : value),
    z.date({ invalid_type_error: 'Date is required and must be valid.' }).refine((date) => !isNaN(date.getTime()), 'Date must be valid.')
  ),
  receipt: z.union([z.instanceof(File), z.undefined()]).optional()
});

export default function PaymentForm({ onClose }: { onClose: () => void }) {
  const { user } = useAuthStore();
  const { mutate: createPayment, isPending } = useCreatePayment();

  // Fetch properties and tenants
  const { data: propertiesData } = useGetProperties();
  const { data: tenantsData } = useGetTenants({
    sortBy: 'createdAt',
    sortOrder: 'asc',
    page: 1,
    limit: 1000
  });

  // Transform data for ComboBox
  const propertyOptions =
    propertiesData?.result?.map((property: any) => ({
      label: property.name,
      value: property.id
    })) || [];

  const tenantOptions =
    tenantsData?.result?.map((tenant: any) => ({
      label: `${tenant.firstName} ${tenant.lastName}`,
      value: tenant.id
    })) || [];

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      propertyId: '',
      tenantId: '',
      amount: 0,
      modeOfPayment: '',
      date: undefined,
      receipt: undefined
    }
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user?.id) {
      console.error('User ID not found');
      return;
    }

    // Create FormData for API
    const formData = new FormData();

    // Create payment data object
    const paymentData = {
      tenantId: values.tenantId,
      propertyId: values.propertyId,
      amount: values.amount,
      status: 'PAID',
      modeOfPayment: values.modeOfPayment.toUpperCase(),
      transactionId: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };

    // Append payment data as JSON string
    formData.append('data', JSON.stringify(paymentData));

    // Append receipt file if provided
    if (values.receipt) {
      formData.append('paymentReceipt', values.receipt);
    }

    // Submit to API
    createPayment(formData, {
      onSuccess: () => {
        form.reset();
        onClose();
      }
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">
        <div className="grid gap-1 lg:grid-cols-2 lg:gap-3">
          <FormField
            control={form.control}
            name="propertyId"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="whitespace-nowrap">Select Property</FormLabel>
                <FormControl>
                  <ComboBox options={propertyOptions} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="tenantId"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="whitespace-nowrap">Select Tenant</FormLabel>
                <FormControl>
                  <ComboBox options={tenantOptions} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="whitespace-nowrap">Amount</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" min="0" placeholder="Enter amount" {...field} onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="modeOfPayment"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="whitespace-nowrap">Mode of Payment</FormLabel>
                <FormControl>
                  <ComboBox options={paymentModeOptions} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <DatePicker name="date" label="Date" control={form.control} dateDisable="none" />

          <FormField
            control={form.control}
            name="receipt"
            render={({ field }) => (
              <FormItem className="col-span-full">
                <FormLabel>Upload Receipt (Optional)</FormLabel>
                <FormControl>
                  <Input
                    type="file"
                    accept="image/*"
                    className="px-0 py-0 shadow-none file:mr-4 file:h-full file:cursor-pointer file:bg-secondary file:px-4 hover:file:bg-muted"
                    onChange={(e) => field.onChange(e.target.files?.[0])}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex items-center gap-4">
          <Button className="px-8" type="submit" disabled={isPending}>
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              'Submit'
            )}
          </Button>
          <Button variant="outline" type="reset" className="px-8" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
        </div>
      </form>
    </Form>
  );
}
