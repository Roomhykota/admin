'use client';
import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import DatePicker from '@/components/date-picker';
import { useCreatePayment } from '@/api/payment-query';
import { useAuthStore } from '@/store/userStore';
import { Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import TenantDropdown from './tenant-dropdown';
import PropertyDropdown from './property-dropdown';

const formSchema = z
  .object({
    propertyId: z.string().min(1, 'Property is required.'),
    tenantId: z.string().min(1, 'Tenant is required.'),
    amount: z.number().min(0.01, 'Amount must be greater than 0'),
    modeOfPayment: z.string().min(1, 'Mode of payment is required.'),
    date: z.preprocess(
      (value) => (typeof value === 'string' ? new Date(value) : value),
      z.date({ invalid_type_error: 'Date is required and must be valid.' }).refine((date) => !isNaN(date.getTime()), 'Date must be valid.')
    ),
    receipt: z.union([z.instanceof(File), z.undefined()]).optional(),
    paymentType: z.string().min(1, 'Payment type is required.'),
    rentMonth: z.string().optional()
  })
  .superRefine((data, ctx) => {
    // Only require rentMonth if paymentType is MONTHLY
    if (data.paymentType === 'MONTHLY' && (!data.rentMonth || data.rentMonth.trim() === '')) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Rent month is required for monthly payments',
        path: ['rentMonth']
      });
    }
  });

export default function PaymentForm({ onClose }: { onClose: () => void }) {
  const { user } = useAuthStore();
  const { mutate: createPayment, isPending } = useCreatePayment();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      propertyId: '',
      tenantId: '',
      amount: 0,
      modeOfPayment: '',
      date: undefined,
      receipt: undefined,
      paymentType: '',
      rentMonth: ''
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
      transactionId: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      paymentType: values.paymentType.toUpperCase(),
      rentMonth: values.rentMonth?.toUpperCase() || null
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
                  <PropertyDropdown name="propertyId" control={form.control} />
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
                  <TenantDropdown name="tenantId" control={form.control} />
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
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Mode of Payment" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="online">Online</SelectItem>
                      <SelectItem value="cash">Cash</SelectItem>
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <DatePicker name="date" label="Date" control={form.control} dateDisable="none" />
          <FormField
            control={form.control}
            name="paymentType"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="whitespace-nowrap">Payment Type</FormLabel>
                <FormControl>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Payment Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MONTHLY">Monthly</SelectItem>
                      <SelectItem value="INITIAL_BOOKING">Initial Booking</SelectItem>
                      <SelectItem value="DEPOSIT">Deposit</SelectItem>
                      <SelectItem value="SECURITY_DEPOSIT">Security Deposit</SelectItem>
                      <SelectItem value="OTHER">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          {form.watch('paymentType') === 'MONTHLY' && (
            <FormField
              control={form.control}
              name="rentMonth"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="whitespace-nowrap">Rent Month</FormLabel>
                  <FormControl>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Rent Month" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="JANUARY">January</SelectItem>
                        <SelectItem value="FEBRUARY">February</SelectItem>
                        <SelectItem value="MARCH">March</SelectItem>
                        <SelectItem value="APRIL">April</SelectItem>
                        <SelectItem value="MAY">May</SelectItem>
                        <SelectItem value="JUNE">June</SelectItem>
                        <SelectItem value="JULY">July</SelectItem>
                        <SelectItem value="AUGUST">August</SelectItem>
                        <SelectItem value="SEPTEMBER">September</SelectItem>
                        <SelectItem value="OCTOBER">October</SelectItem>
                        <SelectItem value="NOVEMBER">November</SelectItem>
                        <SelectItem value="DECEMBER">December</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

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
