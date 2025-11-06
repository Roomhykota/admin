'use client';
import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { useGetAmenities, useUpdatePropertyInfo } from '@/api/property-query';
import { useAuthStore } from '@/store/userStore';
import { WithPermission } from '@/lib/permissions';
import { AmenityProps } from '@/types';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2, Settings } from 'lucide-react';

const amenitiesSchema = z.object({
  amenities: z.array(z.string()).min(1, 'Please select at least one facility')
});

type AmenitiesFormType = z.infer<typeof amenitiesSchema>;

interface EditAmenitiesTabProps {
  previousValues: any;
}

export default function EditAmenitiesTab({ previousValues }: EditAmenitiesTabProps) {
  const { propertyId } = useParams();
  const queryClient = useQueryClient();
  const { mutate: updateProperty, isPending } = useUpdatePropertyInfo(propertyId as string);
  const { permissions: userPermissions } = useAuthStore();

  const { data: amenities, isLoading, isSuccess } = useGetAmenities();

  const form = useForm<AmenitiesFormType>({
    resolver: zodResolver(amenitiesSchema),
    defaultValues: {
      amenities: previousValues.amenities?.map((amenity: AmenityProps) => amenity.id) || []
    }
  });

  const onSubmit = (values: AmenitiesFormType) => {
    const formData = new FormData();

    // Prepare amenities data
    const amenitiesData = {
      amenities: values.amenities
    };

    formData.append('data', JSON.stringify(amenitiesData));

    updateProperty(formData, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['property'] });
        toast.success('Amenities updated successfully!');
      },
      onError: () => {
        toast.error('Failed to update amenities');
      }
    });
  };

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Amenities</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="text-muted-foreground">Loading amenities...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Amenities</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="amenities"
              render={() => (
                <FormItem>
                  <div className="mb-6">
                    <h3 className="text-lg font-medium">Select Amenities</h3>
                    <p className="text-sm text-muted-foreground">Please select all the facilities that you can offer</p>
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <WithPermission userPermissions={userPermissions} requiredPermission={'property.update'}>
                      {isSuccess &&
                        amenities.result.map((amenity: AmenityProps) => (
                          <FormField
                            key={amenity.id}
                            control={form.control}
                            name="amenities"
                            render={({ field }) => {
                              const currentAmenities = field.value || [];
                              const isSelected = currentAmenities.includes(amenity.id);

                              return (
                                <FormItem key={amenity.id} className="flex flex-row items-start space-x-3 space-y-0">
                                  <FormControl>
                                    <Checkbox
                                      checked={isSelected}
                                      onCheckedChange={(checked) => {
                                        if (checked) {
                                          field.onChange([...currentAmenities, amenity.id]);
                                        } else {
                                          field.onChange(currentAmenities.filter((id: string) => id !== amenity.id));
                                        }
                                      }}
                                    />
                                  </FormControl>
                                  <FormLabel className="flex items-center gap-2 text-sm font-normal">
                                    <span className="text-lg">{amenity.icon}</span>
                                    {amenity.name}
                                  </FormLabel>
                                </FormItem>
                              );
                            }}
                          />
                        ))}
                    </WithPermission>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end">
              <Button type="submit" disabled={isPending} className="px-8">
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save Changes'
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
