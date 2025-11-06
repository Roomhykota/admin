'use client';
import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2, Plus, X } from 'lucide-react';
import { useUpdatePropertyInfo } from '@/api/property-query';

// Nearby places schema for edit
const nearbyPlacesSchema = z.object({
  nearbyPlaces: z
    .array(
      z.object({
        name: z.string().min(1, 'Place name is required'),
        distance: z.number().min(0.1, 'Distance must be at least 0.1'),
        unit: z.enum(['meters', 'kilometers'])
      })
    )
    .min(2, 'Please add at least 2 nearby places')
    .max(10, 'Maximum 10 nearby places allowed')
});

type NearbyPlacesFormType = z.infer<typeof nearbyPlacesSchema>;

interface EditNearbyPlacesTabProps {
  previousValues: any;
}

export default function EditNearbyPlacesTab({ previousValues }: EditNearbyPlacesTabProps) {
  const { propertyId } = useParams();
  const queryClient = useQueryClient();
  const { mutate: updateProperty, isPending } = useUpdatePropertyInfo(propertyId as string);

  const form = useForm<NearbyPlacesFormType>({
    resolver: zodResolver(nearbyPlacesSchema),
    defaultValues: {
      nearbyPlaces: previousValues.nearbyPlaces || []
    }
  });

  const onSubmit = (values: NearbyPlacesFormType) => {
    const formData = new FormData();

    // Prepare nearby places data
    const nearbyPlacesData = {
      nearbyPlaces: values.nearbyPlaces
    };

    formData.append('data', JSON.stringify(nearbyPlacesData));

    updateProperty(formData, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['property'] });
        toast.success('Nearby places updated successfully!');
      },
      onError: () => {
        toast.error('Failed to update nearby places');
      }
    });
  };

  const addNearbyPlace = () => {
    const currentPlaces = form.getValues('nearbyPlaces');
    form.setValue('nearbyPlaces', [...currentPlaces, { name: '', distance: 0, unit: 'meters' }]);
  };

  const removeNearbyPlace = (index: number) => {
    const currentPlaces = form.getValues('nearbyPlaces');
    form.setValue(
      'nearbyPlaces',
      currentPlaces.filter((_, i) => i !== index)
    );
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Nearby Places</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Add Nearby Places</h3>
                <Button type="button" variant="outline" size="sm" onClick={addNearbyPlace} disabled={form.watch('nearbyPlaces').length >= 10}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Place
                </Button>
              </div>

              {form.watch('nearbyPlaces').map((place, index) => (
                <Card key={index} className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-3">
                      <FormField
                        control={form.control}
                        name={`nearbyPlaces.${index}.name`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium">Place Name</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="e.g., Metro Station" className="h-10" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name={`nearbyPlaces.${index}.distance`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium">Distance</FormLabel>
                            <FormControl>
                              <Input type="number" step="0.1" min="0.1" {...field} onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)} placeholder="0.5" className="h-10" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name={`nearbyPlaces.${index}.unit`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium">Unit</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger className="h-10">
                                  <SelectValue placeholder="Select unit" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="meters">Meters</SelectItem>
                                <SelectItem value="kilometers">Kilometers</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <Button type="button" variant="destructive" size="icon" onClick={() => removeNearbyPlace(index)} className="mt-8">
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              ))}

              {form.watch('nearbyPlaces').length === 0 && (
                <div className="py-8 text-center text-muted-foreground">
                  <p>No nearby places added yet.</p>
                  <p className="text-sm">Click &quot;Add Place&quot; to get started.</p>
                </div>
              )}
            </div>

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
