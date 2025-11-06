'use client';
import React from 'react';
import { UseFormReturn, useFieldArray } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowRight, ArrowLeft, Plus, X, MapPin } from 'lucide-react';
import { CombinedFormType } from '../components/tabbed-property-form';
import { Card, CardContent } from '@/components/ui/card';

interface NearbyPlacesTabProps {
  form: UseFormReturn<CombinedFormType>;
  currentTab: number;
  onNext: () => void;
  onPrevious: () => void;
}

export default function NearbyPlacesTab({ form, onNext, onPrevious }: NearbyPlacesTabProps) {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'nearbyPlaces.nearbyPlaces'
  });

  const addNearbyPlace = () => {
    append({ name: '', distance: 0, unit: 'meters' as const });
  };

  const removeNearbyPlace = (index: number) => {
    remove(index);
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="flex items-center text-lg font-medium">
          <MapPin className="mr-2 h-4 w-4" /> Nearby Places
        </h2>
      </div>

      <div className="space-y-4">
        {fields.map((field, index) => (
          <Card key={field.id}>
            <CardContent className="p-4">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-medium">Place {index + 1}</h3>
                {fields.length > 2 && (
                  <Button type="button" variant="outline" size="sm" onClick={() => removeNearbyPlace(index)} className="h-8 w-8 p-0">
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <FormField
                  control={form.control}
                  name={`nearbyPlaces.nearbyPlaces.${index}.name`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Place Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Shopping Mall" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name={`nearbyPlaces.nearbyPlaces.${index}.distance`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Distance</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.1" min="0.1" placeholder="1.5" value={field.value || ''} onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name={`nearbyPlaces.nearbyPlaces.${index}.unit`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Unit</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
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
            </CardContent>
          </Card>
        ))}

        {fields.length < 10 && (
          <Button type="button" variant="outline" onClick={addNearbyPlace} className="flex w-full items-center justify-center gap-2">
            <Plus className="h-4 w-4" />
            Add Nearby Place ({fields.length}/10)
          </Button>
        )}

        {fields.length === 0 && <div className="py-8 text-center text-muted-foreground">No nearby places added yet. Please add at least 2 nearby places to continue.</div>}
      </div>

      <div className="flex justify-between">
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
