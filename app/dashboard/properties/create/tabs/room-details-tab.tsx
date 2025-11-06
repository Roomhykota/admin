'use client';
import React from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { ArrowRight, ArrowLeft, BedDouble } from 'lucide-react';
import { CombinedFormType } from '../components/tabbed-property-form';
import { Card } from '@/components/ui/card';
import RoomImageUpload from '../components/room-image-upload';

interface RoomDetailsTabProps {
  form: UseFormReturn<CombinedFormType>;
  currentTab: number;
  onNext: () => void;
  onPrevious: () => void;
}

const roomTypeOptions = [
  { label: 'Single Bed', value: 'SINGLE_BED', icon: '🛏️' },
  { label: 'Double Bed', value: 'DOUBLE_BED', icon: '🛏️🛏️' },
  { label: 'Balcony', value: 'BALCONY', icon: '🏠' }
];

interface RoomTypeCardProps {
  title: string;
  icon: string;
  description: string;
  form: UseFormReturn<CombinedFormType>;
  countField: string;
  rentWithDiscountField: string;
  rentWithoutDiscountField: string;
  imagesField: string;
}

function RoomTypeCard({ title, icon, description, form, countField, rentWithDiscountField, rentWithoutDiscountField, imagesField }: RoomTypeCardProps) {
  // Watch the rent without discount field for real-time updates
  const rentWithoutDiscount = form.watch(rentWithoutDiscountField as any);
  const rentWithDiscount = form.watch(rentWithDiscountField as any);

  // Use useEffect to update rent with discount when rent without discount changes
  React.useEffect(() => {
    if (rentWithoutDiscount && rentWithoutDiscount > 0 && rentWithDiscount && rentWithDiscount > 0) {
      // If rent with discount is greater than rent without discount, set it to rent without discount
      if (rentWithDiscount > rentWithoutDiscount) {
        form.setValue(rentWithDiscountField as any, rentWithoutDiscount);
      }
    }
  }, [rentWithoutDiscount, rentWithDiscount, form, rentWithDiscountField]);

  return (
    <Card className="p-6">
      <div className="mb-6 flex items-center gap-3">
        <span className="text-3xl">{icon}</span>
        <div>
          <h3 className="text-xl font-semibold">{title}</h3>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>

      <div className="space-y-6">
        <FormField
          control={form.control}
          name={countField as any}
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-base">Count</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="0"
                  value={field.value || ''}
                  onChange={(e) => {
                    const value = e.target.value === '' ? 0 : parseInt(e.target.value);
                    field.onChange(value);
                  }}
                  className="max-w-xs"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField
            control={form.control}
            name={rentWithoutDiscountField as any}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base">Rent without Discount (₹)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="0"
                    value={field.value || ''}
                    onChange={(e) => {
                      const value = e.target.value === '' ? 0 : parseFloat(e.target.value);
                      field.onChange(value);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name={rentWithDiscountField as any}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base">Rent with Discount (₹)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="0"
                    value={field.value || ''}
                    onChange={(e) => {
                      const value = e.target.value === '' ? 0 : parseFloat(e.target.value);
                      field.onChange(value);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="w-full">
          <RoomImageUpload control={form.control} prefix={imagesField} title={`${title} Images`} />
        </div>
      </div>
    </Card>
  );
}

export default function RoomDetailsTab({ form, onNext, onPrevious }: RoomDetailsTabProps) {
  return (
    <div className="flex h-full flex-col">
      <div>
        <h2 className="flex items-center text-lg font-medium">
          <BedDouble className="mr-2 h-4 w-4" /> Room Details
        </h2>
      </div>

      <div className="mt-4 flex-1 overflow-y-auto">
        <FormField
          control={form.control}
          name="roomDetails.propertyRoomTypes"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-lg font-medium">Room Types</FormLabel>
              <div className="flex flex-wrap gap-3">
                {roomTypeOptions.map((option) => (
                  <Button
                    key={option.value}
                    type="button"
                    variant={field.value?.includes(option.value as any) ? 'default' : 'outline'}
                    onClick={() => {
                      const currentValues = field.value || [];
                      const isSelected = currentValues.includes(option.value as any);

                      if (isSelected) {
                        // Remove from selection
                        const newValues = currentValues.filter((value: string) => value !== option.value);
                        field.onChange(newValues);

                        // Reset values for this room type
                        if (option.value === 'SINGLE_BED') {
                          form.setValue('roomDetails.singleBedCount', 0);
                          form.setValue('roomDetails.singleBedRentWithDiscount', 0);
                          form.setValue('roomDetails.singleBedRentWithoutDiscount', 0);
                          form.setValue('roomDetails.singleBedImages', { images: [], thumbnailIndex: 0 });
                        } else if (option.value === 'DOUBLE_BED') {
                          form.setValue('roomDetails.doubleBedCount', 0);
                          form.setValue('roomDetails.doubleBedRentWithDiscount', 0);
                          form.setValue('roomDetails.doubleBedRentWithoutDiscount', 0);
                          form.setValue('roomDetails.doubleBedImages', { images: [], thumbnailIndex: 0 });
                        } else if (option.value === 'BALCONY') {
                          form.setValue('roomDetails.balconyCount', 0);
                          form.setValue('roomDetails.balconyRentWithDiscount', 0);
                          form.setValue('roomDetails.balconyRentWithoutDiscount', 0);
                          form.setValue('roomDetails.balconyImages', { images: [], thumbnailIndex: 0 });
                        }
                      } else {
                        // Add to selection
                        field.onChange([...currentValues, option.value]);
                      }
                    }}
                    className="flex items-center gap-2 px-4 py-2"
                  >
                    {field.value?.includes(option.value as any) && <span>✓</span>}
                    {option.label}
                  </Button>
                ))}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Room Type Cards - Single Column Layout */}
        <div className="mt-4 space-y-6">
          {form.watch('roomDetails.propertyRoomTypes')?.includes('SINGLE_BED') && (
            <RoomTypeCard
              title="Single Bed"
              icon="🛏️"
              description="Configure single bed rooms"
              form={form}
              countField="roomDetails.singleBedCount"
              rentWithDiscountField="roomDetails.singleBedRentWithDiscount"
              rentWithoutDiscountField="roomDetails.singleBedRentWithoutDiscount"
              imagesField="roomDetails.singleBedImages"
            />
          )}

          {form.watch('roomDetails.propertyRoomTypes')?.includes('DOUBLE_BED') && (
            <RoomTypeCard
              title="Double Bed"
              icon="🛏️🛏️"
              description="Configure double bed rooms"
              form={form}
              countField="roomDetails.doubleBedCount"
              rentWithDiscountField="roomDetails.doubleBedRentWithDiscount"
              rentWithoutDiscountField="roomDetails.doubleBedRentWithoutDiscount"
              imagesField="roomDetails.doubleBedImages"
            />
          )}

          {form.watch('roomDetails.propertyRoomTypes')?.includes('BALCONY') && (
            <RoomTypeCard
              title="Balcony"
              icon="🏠"
              description="Configure balcony rooms"
              form={form}
              countField="roomDetails.balconyCount"
              rentWithDiscountField="roomDetails.balconyRentWithDiscount"
              rentWithoutDiscountField="roomDetails.balconyRentWithoutDiscount"
              imagesField="roomDetails.balconyImages"
            />
          )}
        </div>
      </div>

      <div className="flex justify-between pt-6">
        <Button type="button" variant="outline" onClick={onPrevious} className="flex items-center">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Previous Step
        </Button>
        <Button type="button" onClick={onNext} className="flex items-center">
          Next Step
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
