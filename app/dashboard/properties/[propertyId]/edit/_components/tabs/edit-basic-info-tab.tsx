'use client';
import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { ComboBox } from '@/components/combo-box';
import { propertyTypeOptions, propertyGenderOptions, furnishingOptions } from '@/constants/data';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { useUpdatePropertyInfo } from '@/api/property-query';
import CityDropdown from '@/app/dashboard/properties/create/components/city-dropdown';
import AreaDropdown from '@/app/dashboard/properties/create/components/area-dropdown';
import TiptapDescriptionEditor from '@/app/dashboard/properties/create/components/tiptap-description-editor';

// Basic info schema for edit
const basicInfoSchema = z.object({
  name: z.string().min(1, 'Property name is required'),
  address: z.string().min(1, 'Address is required'),
  description: z.string().min(1, 'Description is required'),
  city: z.string().min(1, 'City is required'),
  area: z.string().min(1, 'Area is required'),
  zipCode: z.string().min(1, 'Zip code is required'),
  size: z.string().min(1, 'Property size is required'),
  type: z.string().min(1, 'Property type is required'),
  gender: z.string().min(1, 'Property gender is required'),
  numberOfRooms: z.string().min(1, 'Number of rooms is required'),
  furnishing: z.string().min(1, 'Furnishing is required'),
  legalDocumentAvailability: z.string().min(1, 'Legal document availability is required'),
  latitude: z.string().min(1, 'Latitude is required'),
  longitude: z.string().min(1, 'Longitude is required'),
  pricePerWithoutDiscount: z.string().min(1, 'Price per without discount is required'),
  pricePerWithDiscount: z.string().min(1, 'Price per with discount is required')
});

type BasicInfoFormType = z.infer<typeof basicInfoSchema>;

interface EditBasicInfoTabProps {
  previousValues: any;
}

export default function EditBasicInfoTab({ previousValues }: EditBasicInfoTabProps) {
  const { propertyId } = useParams();
  const queryClient = useQueryClient();
  const { mutate: updateProperty, isPending } = useUpdatePropertyInfo(propertyId as string);

  const form = useForm<BasicInfoFormType>({
    resolver: zodResolver(basicInfoSchema),
    defaultValues: {
      name: previousValues.name || '',
      address: previousValues.address || '',
      description: previousValues.description || '',
      city: previousValues.city?.id || '',
      area: previousValues.area?.id || '',
      zipCode: previousValues.zipCode || '',
      size: previousValues.size || '',
      type: previousValues.type || '',
      gender: previousValues.gender || '',
      numberOfRooms: previousValues.numberOfRooms || '',
      furnishing: previousValues.furnishing || '',
      legalDocumentAvailability: previousValues.legalDocumentAvailability || '',
      latitude: previousValues.latitude || '',
      longitude: previousValues.longitude || '',
      pricePerWithoutDiscount: previousValues.pricePerWithoutDiscount?.toString() || '',
      pricePerWithDiscount: previousValues.pricePerWithDiscount?.toString() || ''
    }
  });

  const onSubmit = (values: BasicInfoFormType) => {
    const formData = new FormData();

    // Prepare basic property data
    const propertyData = {
      name: values.name,
      address: values.address,
      description: values.description,
      city: values.city,
      area: values.area,
      zipCode: values.zipCode,
      size: values.size,
      type: values.type,
      gender: values.gender,
      numberOfRooms: values.numberOfRooms,
      furnishing: values.furnishing,
      legalDocumentAvailability: values.legalDocumentAvailability,
      latitude: values.latitude,
      longitude: values.longitude,
      pricePerWithoutDiscount: parseFloat(values.pricePerWithoutDiscount),
      pricePerWithDiscount: parseFloat(values.pricePerWithDiscount)
    };

    formData.append('data', JSON.stringify(propertyData));

    updateProperty(formData, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['property'] });
        toast.success('Basic information updated successfully!');
      },
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.message || 'Failed to update basic information';
        toast.error(errorMessage);
      }
    });
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Basic Information</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Property Name</FormLabel>
                    <FormControl>
                      <Input {...field} className="h-10" disabled={true} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="size"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Property Size</FormLabel>
                    <FormControl>
                      <Input {...field} className="h-10" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Property Type</FormLabel>
                    <FormControl>
                      <ComboBox options={propertyTypeOptions} {...field} />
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
                    <FormLabel className="text-sm font-medium">Gender</FormLabel>
                    <FormControl>
                      <ComboBox options={propertyGenderOptions} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="numberOfRooms"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Number of Rooms</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} className="h-10" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="furnishing"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Furnishing</FormLabel>
                    <FormControl>
                      <ComboBox options={furnishingOptions} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="legalDocumentAvailability"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Legal Documents Available</FormLabel>
                    <FormControl>
                      <ComboBox
                        options={[
                          { label: 'Yes', value: 'YES' },
                          { label: 'No', value: 'NO' }
                        ]}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="zipCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Postal/Zip Code</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} className="h-10" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="pricePerWithoutDiscount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Price Per Month Without Discount</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} className="h-10" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="pricePerWithDiscount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Price Per Month With Discount</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} className="h-10" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="latitude"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Latitude</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} className="h-10" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="longitude"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Longitude</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} className="h-10" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">City</FormLabel>
                    <FormControl>
                      <CityDropdown name="city" control={form.control} placeholder="Search for a city..." searchPlaceholder="Search cities..." />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="area"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Area</FormLabel>
                    <FormControl>
                      <AreaDropdown name="area" control={form.control} placeholder="Search for an area..." searchPlaceholder="Search areas..." />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium">Address</FormLabel>
                  <FormControl>
                    <Textarea className="min-h-20 resize-none" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium">Description</FormLabel>
                  <FormControl>
                    <TiptapDescriptionEditor value={field.value} onChange={field.onChange} placeholder="Describe your property..." />
                  </FormControl>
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
