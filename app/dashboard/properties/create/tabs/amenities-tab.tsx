'use client';
import React from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowRight, ArrowLeft, Settings } from 'lucide-react';
import { CombinedFormType } from '../components/tabbed-property-form';
import { useGetAmenities } from '@/api/property-query';

interface AmenitiesTabProps {
  form: UseFormReturn<CombinedFormType>;
  currentTab: number;
  onNext: () => void;
  onPrevious: () => void;
}

export default function AmenitiesTab({ form, onNext, onPrevious }: AmenitiesTabProps) {
  const { data: amenities, isLoading } = useGetAmenities();
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="flex items-center text-lg font-medium">
            <Settings className="mr-2 h-4 w-4" /> Property Amenities
          </h2>
        </div>
        <div className="flex items-center justify-center py-8">
          <div className="text-muted-foreground">Loading amenities...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 space-y-4">
      <div>
        <h2 className="flex items-center text-lg font-medium">
          <Settings className="mr-2 h-4 w-4" /> Property Amenities
        </h2>
      </div>

      <FormField
        control={form.control}
        name="amenities.amenities"
        render={() => (
          <FormItem>
            {/* <FormLabel>Amenities</FormLabel> */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {amenities?.result?.map((amenity: any) => (
                <FormField
                  key={amenity.id}
                  control={form.control}
                  name="amenities.amenities"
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
            </div>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="flex justify-between ">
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
