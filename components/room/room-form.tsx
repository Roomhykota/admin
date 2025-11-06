'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Room, RoomStatus, RoomType } from '@/types/room';
import { useCreateRoom, useUpdateRoom } from '@/api/room-query';
import { toast } from 'sonner';
import { useEffect } from 'react';

const formSchema = z.object({
  roomNumber: z.string().min(1, 'Room number is required'),
  // floor: z.string().transform((val) => parseInt(val, 10)),
  type: z.nativeEnum(RoomType),
  status: z.nativeEnum(RoomStatus),
  capacity: z.coerce.number().min(1, 'Capacity must be at least 1'),
  // area: z.string().transform((val) => parseFloat(val)),
  rent: z.coerce.number().min(0, 'Rent must be non-negative'),
  // amenities: z.string(),
  description: z.string().optional()
});

interface RoomFormProps {
  propertyId: string;
  initialData?: Room;
  onSuccess?: () => void;
}

export function RoomForm({ propertyId, initialData, onSuccess }: RoomFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      roomNumber: initialData?.roomNumber || '',
      // floor: initialData?.floor || 0,
      type: initialData?.type || RoomType.SINGLE,
      status: initialData?.status || RoomStatus.VACANT,
      capacity: initialData?.capacity || 0,
      // area: initialData?.area || 0,
      rent: initialData?.rent || 0,
      // amenities: initialData?.amenities?.join(', ') || '',
      description: initialData?.description || ''
    }
  });

  const { mutate: createRoom, isPending: isCreating } = useCreateRoom(propertyId);
  const { mutate: updateRoom, isPending: isUpdating } = useUpdateRoom(propertyId, initialData?.id || '');

  const isLoading = isCreating || isUpdating;

  // Watch the room type to automatically set capacity
  const watchedType = form.watch('type');

  // Effect to automatically set capacity based on room type
  useEffect(() => {
    if (watchedType === RoomType.SINGLE) {
      form.setValue('capacity', 1);
    } else if (watchedType === RoomType.DOUBLE) {
      form.setValue('capacity', 2);
    }
  }, [watchedType, form]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    const formattedValues = {
      ...values,
      propertyId: propertyId
      // amenities: values.amenities.split(',').map((item) => item.trim())
    };

    if (initialData) {
      updateRoom(formattedValues, {
        onSuccess: () => {
          toast.success('Room updated successfully');
          onSuccess?.();
        },
        onError: (error: any) => {
          toast.error(error?.response?.data?.message || 'Something went wrong');
        }
      });
    } else {
      createRoom(formattedValues, {
        onSuccess: () => {
          toast.success('Room created successfully');
          onSuccess?.();
        },
        onError: (error: any) => {
          toast.error(error?.response?.data?.message || 'Something went wrong');
        }
      });
    }
  }

  // Check if capacity should be disabled
  const isCapacityDisabled = watchedType === RoomType.SINGLE || watchedType === RoomType.DOUBLE;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            control={form.control}
            name="roomNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Room Number</FormLabel>
                <FormControl>
                  <Input placeholder="101" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          {/* <FormField
            control={form.control}
            name="floor"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Floor</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="1" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          /> */}
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Room Type</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select room type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.values(RoomType).map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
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
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.values(RoomStatus).map((status) => (
                      <SelectItem key={status} value={status}>
                        {status}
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
            name="capacity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Capacity (Persons)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="2"
                    {...field}
                    value={field.value?.toString() || ''}
                    onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value, 10) : 0)}
                    disabled={isCapacityDisabled}
                    className={isCapacityDisabled ? 'cursor-not-allowed opacity-50' : ''}
                  />
                </FormControl>
                {isCapacityDisabled && (
                  <p className="text-sm text-muted-foreground">
                    Capacity automatically set to {watchedType === RoomType.SINGLE ? '1' : '2'} for {watchedType} room type
                  </p>
                )}
                <FormMessage />
              </FormItem>
            )}
          />
          {/* <FormField
            control={form.control}
            name="area"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Area (sq ft)</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="200" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          /> */}
          <FormField
            control={form.control}
            name="rent"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Monthly Rent (₹)</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="5000" {...field} value={field.value?.toString() || ''} onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : 0)} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          {/* <FormField
            control={form.control}
            name="amenities"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Amenities (comma-separated)</FormLabel>
                <FormControl>
                  <Input placeholder="AC, Geyser, TV" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          /> */}
        </div>
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="Room description..." className="resize-none" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isLoading}>
          {isLoading ? <>Saving...</> : <>{initialData ? 'Update Room' : 'Create Room'}</>}
        </Button>
      </form>
    </Form>
  );
}
