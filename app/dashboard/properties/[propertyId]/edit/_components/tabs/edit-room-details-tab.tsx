'use client';
import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { useUpdatePropertyInfo } from '@/api/property-query';
import RoomImageUpload from '@/app/dashboard/properties/create/components/room-image-upload';

// Room details schema for edit
const roomDetailsSchema = z
  .object({
    propertyRoomTypes: z.array(z.enum(['SINGLE_BED', 'DOUBLE_BED', 'BALCONY'])).optional(),
    singleBedCount: z.number().min(1, 'Please enter the number of single bed rooms').default(0),
    doubleBedCount: z.number().min(1, 'Please enter the number of double bed rooms').default(0),
    balconyCount: z.number().min(1, 'Please enter the number of balcony rooms').default(0),
    singleBedRentWithDiscount: z.number().min(1, 'Please enter rent with discount for single bed').default(0),
    singleBedRentWithoutDiscount: z.number().min(1, 'Please enter rent without discount for single bed').default(0),
    doubleBedRentWithDiscount: z.number().min(1, 'Please enter rent with discount for double bed').default(0),
    doubleBedRentWithoutDiscount: z.number().min(1, 'Please enter rent without discount for double bed').default(0),
    balconyRentWithDiscount: z.number().min(1, 'Please enter rent with discount for balcony').default(0),
    balconyRentWithoutDiscount: z.number().min(1, 'Please enter rent without discount for balcony').default(0),
    singleBedImages: z
      .object({
        images: z.array(z.any()).optional(),
        thumbnailIndex: z.number()
      })
      .optional(),
    doubleBedImages: z
      .object({
        images: z.array(z.any()).optional(),
        thumbnailIndex: z.number()
      })
      .optional(),
    balconyImages: z
      .object({
        images: z.array(z.any()).optional(),
        thumbnailIndex: z.number()
      })
      .optional()
  })
  .refine((data) => {
    const roomTypes = data.propertyRoomTypes || [];

    if (roomTypes.includes('SINGLE_BED')) {
      if (!data.singleBedCount || data.singleBedCount < 1) return false;
      if (!data.singleBedRentWithDiscount || data.singleBedRentWithDiscount < 1) return false;
      if (!data.singleBedRentWithoutDiscount || data.singleBedRentWithoutDiscount < 1) return false;

      if (data.singleBedRentWithDiscount >= 1 && data.singleBedRentWithoutDiscount >= 1) {
        if (data.singleBedRentWithDiscount > data.singleBedRentWithoutDiscount) return false;
      }
    }

    if (roomTypes.includes('DOUBLE_BED')) {
      if (!data.doubleBedCount || data.doubleBedCount < 1) return false;
      if (!data.doubleBedRentWithDiscount || data.doubleBedRentWithDiscount < 1) return false;
      if (!data.doubleBedRentWithoutDiscount || data.doubleBedRentWithoutDiscount < 1) return false;

      if (data.doubleBedRentWithDiscount >= 1 && data.doubleBedRentWithoutDiscount >= 1) {
        if (data.doubleBedRentWithDiscount > data.doubleBedRentWithoutDiscount) return false;
      }
    }

    if (roomTypes.includes('BALCONY')) {
      if (!data.balconyCount || data.balconyCount < 1) return false;
      if (!data.balconyRentWithDiscount || data.balconyRentWithDiscount < 1) return false;
      if (!data.balconyRentWithoutDiscount || data.balconyRentWithoutDiscount < 1) return false;

      if (data.balconyRentWithDiscount >= 1 && data.balconyRentWithoutDiscount >= 1) {
        if (data.balconyRentWithDiscount > data.balconyRentWithoutDiscount) return false;
      }
    }

    return true;
  });

type RoomDetailsFormType = z.infer<typeof roomDetailsSchema>;

interface EditRoomDetailsTabProps {
  previousValues: any;
}

export default function EditRoomDetailsTab({ previousValues }: EditRoomDetailsTabProps) {
  const { propertyId } = useParams();
  const queryClient = useQueryClient();
  const { mutate: updateProperty, isPending } = useUpdatePropertyInfo(propertyId as string);

  // Helper function to extract room images from roomTypeImages array
  const extractRoomImages = (roomType: string) => {
    const roomImages = previousValues.roomTypeImages?.filter((item: any) => item.roomType === roomType) || [];

    // Check if the roomTypeImages contain the actual picture objects
    const hasPictureData = roomImages.length > 0 && roomImages[0].picture;

    if (hasPictureData) {
      // If picture data is available, use it
      const images = roomImages.map((item: any) => item.picture);
      const thumbnailIndex = roomImages.findIndex((item: any) => item.isThumbnail) || 0;
      return { images, thumbnailIndex };
    } else {
      // For now, create placeholder objects since API doesn't provide full image data
      // This will show placeholders until the backend is updated
      const images = roomImages.map((item: any) => ({
        id: item.pictureId,
        secureUrl: '', // Empty - will show placeholder
        format: 'jpg',
        width: 0,
        height: 0,
        resourceType: 'image',
        _isPlaceholder: true // Flag to identify placeholders
      }));
      const thumbnailIndex = roomImages.findIndex((item: any) => item.isThumbnail) || 0;
      return { images, thumbnailIndex };
    }
  };

  const singleBedData = extractRoomImages('SINGLE_BED');
  const doubleBedData = extractRoomImages('DOUBLE_BED');
  const balconyData = extractRoomImages('BALCONY');

  const form = useForm<RoomDetailsFormType>({
    resolver: zodResolver(roomDetailsSchema),
    defaultValues: {
      propertyRoomTypes: previousValues.propertyRoomTypes || [],
      singleBedCount: previousValues.singleBedCount || 0,
      doubleBedCount: previousValues.doubleBedCount || 0,
      balconyCount: previousValues.balconyCount || 0,
      singleBedRentWithDiscount: previousValues.singleBedRentWithDiscount || 0,
      singleBedRentWithoutDiscount: previousValues.singleBedRentWithoutDiscount || 0,
      doubleBedRentWithDiscount: previousValues.doubleBedRentWithDiscount || 0,
      doubleBedRentWithoutDiscount: previousValues.doubleBedRentWithoutDiscount || 0,
      balconyRentWithDiscount: previousValues.balconyRentWithDiscount || 0,
      balconyRentWithoutDiscount: previousValues.balconyRentWithoutDiscount || 0,
      singleBedImages: {
        images: singleBedData.images || [],
        thumbnailIndex: singleBedData.thumbnailIndex
      },
      doubleBedImages: {
        images: doubleBedData.images || [],
        thumbnailIndex: doubleBedData.thumbnailIndex
      },
      balconyImages: {
        images: balconyData.images || [],
        thumbnailIndex: balconyData.thumbnailIndex
      }
    }
  });

  const onSubmit = (values: RoomDetailsFormType) => {
    const formData = new FormData();

    // Prepare room data with image change tracking
    const roomData = {
      propertyRoomTypes: values.propertyRoomTypes,
      singleBedCount: values.singleBedCount,
      doubleBedCount: values.doubleBedCount,
      balconyCount: values.balconyCount,
      singleBedRentWithDiscount: values.singleBedRentWithDiscount,
      singleBedRentWithoutDiscount: values.singleBedRentWithoutDiscount,
      doubleBedRentWithDiscount: values.doubleBedRentWithDiscount,
      doubleBedRentWithoutDiscount: values.doubleBedRentWithoutDiscount,
      balconyRentWithDiscount: values.balconyRentWithDiscount,
      balconyRentWithoutDiscount: values.balconyRentWithoutDiscount,
      imageChanges: {
        roomImages: {
          singleBed: {
            newImages: values.singleBedImages?.images?.filter((img) => img instanceof File) || [],
            existingImages: values.singleBedImages?.images?.filter((img) => !(img instanceof File)).map((img: any) => img.id) || [],
            deletedImages: (previousValues.roomTypeImages || [])
              .filter((item: any) => item.roomType === 'SINGLE_BED')
              .filter((item: any) => !values.singleBedImages?.images?.some((val) => !(val instanceof File) && val.id === item.pictureId))
              .map((item: any) => item.pictureId),
            thumbnailImageId: values.singleBedImages?.thumbnailIndex !== undefined ? values.singleBedImages.images?.[values.singleBedImages.thumbnailIndex]?.id : null
          },
          doubleBed: {
            newImages: values.doubleBedImages?.images?.filter((img) => img instanceof File) || [],
            existingImages: values.doubleBedImages?.images?.filter((img) => !(img instanceof File)).map((img: any) => img.id) || [],
            deletedImages: (previousValues.roomTypeImages || [])
              .filter((item: any) => item.roomType === 'DOUBLE_BED')
              .filter((item: any) => !values.doubleBedImages?.images?.some((val) => !(val instanceof File) && val.id === item.pictureId))
              .map((item: any) => item.pictureId),
            thumbnailImageId: values.doubleBedImages?.thumbnailIndex !== undefined ? values.doubleBedImages.images?.[values.doubleBedImages.thumbnailIndex]?.id : null
          },
          balcony: {
            newImages: values.balconyImages?.images?.filter((img) => img instanceof File) || [],
            existingImages: values.balconyImages?.images?.filter((img) => !(img instanceof File)).map((img: any) => img.id) || [],
            deletedImages: (previousValues.roomTypeImages || [])
              .filter((item: any) => item.roomType === 'BALCONY')
              .filter((item: any) => !values.balconyImages?.images?.some((val) => !(val instanceof File) && val.id === item.pictureId))
              .map((item: any) => item.pictureId),
            thumbnailImageId: values.balconyImages?.thumbnailIndex !== undefined ? values.balconyImages.images?.[values.balconyImages.thumbnailIndex]?.id : null
          }
        }
      }
    };

    formData.append('data', JSON.stringify(roomData));

    // Add new room images to formData
    if (values.singleBedImages?.images) {
      values.singleBedImages.images.forEach((image) => {
        if (image instanceof File) {
          formData.append('singleBedImages', image);
        }
      });
    }
    if (values.doubleBedImages?.images) {
      values.doubleBedImages.images.forEach((image) => {
        if (image instanceof File) {
          formData.append('doubleBedImages', image);
        }
      });
    }
    if (values.balconyImages?.images) {
      values.balconyImages.images.forEach((image) => {
        if (image instanceof File) {
          formData.append('balconyImages', image);
        }
      });
    }

    updateProperty(formData, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['property'] });
        toast.success('Room details updated successfully!');
      },
      onError: () => {
        toast.error('Failed to update room details');
      }
    });
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Room Details</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* Room Type Selection */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Select Room Types</h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <FormField
                  control={form.control}
                  name="propertyRoomTypes"
                  render={({ field }) => (
                    <FormItem className="flex items-center space-x-2">
                      <FormControl>
                        <Checkbox
                          checked={field.value?.includes('SINGLE_BED')}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              field.onChange([...(field.value || []), 'SINGLE_BED']);
                            } else {
                              field.onChange(field.value?.filter((type) => type !== 'SINGLE_BED'));
                            }
                          }}
                        />
                      </FormControl>
                      <FormLabel className="text-base font-normal">Single Bed</FormLabel>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="propertyRoomTypes"
                  render={({ field }) => (
                    <FormItem className="flex items-center space-x-2">
                      <FormControl>
                        <Checkbox
                          checked={field.value?.includes('DOUBLE_BED')}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              field.onChange([...(field.value || []), 'DOUBLE_BED']);
                            } else {
                              field.onChange(field.value?.filter((type) => type !== 'DOUBLE_BED'));
                            }
                          }}
                        />
                      </FormControl>
                      <FormLabel className="text-base font-normal">Double Bed</FormLabel>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="propertyRoomTypes"
                  render={({ field }) => (
                    <FormItem className="flex items-center space-x-2">
                      <FormControl>
                        <Checkbox
                          checked={field.value?.includes('BALCONY')}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              field.onChange([...(field.value || []), 'BALCONY']);
                            } else {
                              field.onChange(field.value?.filter((type) => type !== 'BALCONY'));
                            }
                          }}
                        />
                      </FormControl>
                      <FormLabel className="text-base font-normal">Balcony</FormLabel>
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Single Bed Details */}
            {form.watch('propertyRoomTypes')?.includes('SINGLE_BED') && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Single Bed Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <FormField
                      control={form.control}
                      name="singleBedCount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">Number of Rooms</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} onChange={(e) => field.onChange(parseInt(e.target.value) || 0)} className="h-10" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="singleBedRentWithoutDiscount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">Rent Without Discount</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} onChange={(e) => field.onChange(parseInt(e.target.value) || 0)} className="h-10" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="singleBedRentWithDiscount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">Rent With Discount</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} onChange={(e) => field.onChange(parseInt(e.target.value) || 0)} className="h-10" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <RoomImageUpload control={form.control} prefix="singleBedImages" title="Single Bed Images" />
                </CardContent>
              </Card>
            )}

            {/* Double Bed Details */}
            {form.watch('propertyRoomTypes')?.includes('DOUBLE_BED') && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Double Bed Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <FormField
                      control={form.control}
                      name="doubleBedCount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">Number of Rooms</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} onChange={(e) => field.onChange(parseInt(e.target.value) || 0)} className="h-10" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="doubleBedRentWithoutDiscount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">Rent Without Discount</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} onChange={(e) => field.onChange(parseInt(e.target.value) || 0)} className="h-10" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="doubleBedRentWithDiscount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">Rent With Discount</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} onChange={(e) => field.onChange(parseInt(e.target.value) || 0)} className="h-10" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <RoomImageUpload control={form.control} prefix="doubleBedImages" title="Double Bed Images" />
                </CardContent>
              </Card>
            )}

            {/* Balcony Details */}
            {form.watch('propertyRoomTypes')?.includes('BALCONY') && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Balcony Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <FormField
                      control={form.control}
                      name="balconyCount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">Number of Rooms</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} onChange={(e) => field.onChange(parseInt(e.target.value) || 0)} className="h-10" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="balconyRentWithoutDiscount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">Rent Without Discount</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} onChange={(e) => field.onChange(parseInt(e.target.value) || 0)} className="h-10" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="balconyRentWithDiscount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">Rent With Discount</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} onChange={(e) => field.onChange(parseInt(e.target.value) || 0)} className="h-10" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <RoomImageUpload control={form.control} prefix="balconyImages" title="Balcony Images" />
                </CardContent>
              </Card>
            )}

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
