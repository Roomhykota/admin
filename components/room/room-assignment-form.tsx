'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Room, RoomTenant } from '@/types/room';
import { useAssignRoom } from '@/api/room-query';
import { toast } from 'sonner';
import DatePicker from '@/components/date-picker';

const formSchema = z.object({
  startDate: z.date({
    required_error: 'Start date is required'
  }),
  // endDate: z.date({
  //   required_error: 'End date is required'
  // }),
  rentAmount: z.coerce
    .number({
      required_error: 'Rent amount is required',
      invalid_type_error: 'Rent amount must be a number'
    })
    .positive('Rent amount must be positive'),
  depositAmount: z.coerce
    .number({
      required_error: 'Deposit amount is required',
      invalid_type_error: 'Deposit amount must be a number'
    })
    .positive('Deposit amount must be positive'),
  checkInNotes: z.string().optional()
});

interface RoomAssignmentFormProps {
  propertyId: string;
  room: Room;
  tenantId: string;
  onSuccess?: () => void;
}

export function RoomAssignmentForm({ propertyId, room, tenantId, onSuccess }: RoomAssignmentFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      startDate: new Date(),
      // endDate: undefined,
      rentAmount: room.rent,
      depositAmount: room.rent * 2, // Default 2 months deposit
      checkInNotes: ''
    }
  });

  const { mutate: assignRoom, isPending: isAssigning } = useAssignRoom(propertyId, room.id);

  function onSubmit(values: z.infer<typeof formSchema>) {
    const assignment: Partial<RoomTenant> = {
      tenantId,
      startDate: values.startDate,
      // endDate: values.endDate,
      rentAmount: values.rentAmount,
      depositAmount: values.depositAmount,
      checkInNotes: values.checkInNotes?.trim() || undefined
    };

    assignRoom(assignment, {
      onSuccess: () => {
        toast.success('Room assigned successfully');
        onSuccess?.();
      },
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.error?.explanation || 'Failed to assign room. Please try again.';
        toast.error(errorMessage);
      }
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            control={form.control}
            name="startDate"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <DatePicker control={form.control} name="startDate" label="Start Date" placeholder="Select start date" dateDisable="future" />
                <FormMessage />
              </FormItem>
            )}
          />
          {/* <FormField
            control={form.control}
            name="endDate"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <DatePicker
                  control={form.control}
                  name="endDate"
                  label="End Date (Optional)"
                  placeholder="Select end date"
                  dateDisable="previous"
                />
                <FormMessage />
              </FormItem>
            )}
          /> */}
          <FormField
            control={form.control}
            name="rentAmount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Monthly Rent Amount (₹)</FormLabel>
                <FormControl>
                  <Input type="number" min="0" step="100" {...field} onChange={(e) => field.onChange(e.target.valueAsNumber)} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="depositAmount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Security Deposit (₹)</FormLabel>
                <FormControl>
                  <Input type="number" min="0" step="100" {...field} onChange={(e) => field.onChange(e.target.valueAsNumber)} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="checkInNotes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Remarks</FormLabel>
              <FormControl>
                <Textarea placeholder="Any special notes or conditions..." className="resize-none" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isAssigning}>
          {isAssigning ? 'Assigning...' : 'Assign Room'}
        </Button>
      </form>
    </Form>
  );
}
