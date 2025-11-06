'use client';
import React from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowRight, ArrowLeft, HomeIcon } from 'lucide-react';
import { CombinedFormType } from '../components/tabbed-property-form';
import { propertyGenderOptions, propertyTypeOptions, regionOptions, furnishingOptions } from '@/constants/data';
import TiptapDescriptionEditor from '../components/tiptap-description-editor';
import CityDropdown from '../components/city-dropdown';
import AreaDropdown from '../components/area-dropdown';
import { Textarea } from '@/components/ui/textarea';

interface PropertyBasicInfoTabProps {
  form: UseFormReturn<CombinedFormType>;
  currentTab: number;
  onNext: () => void;
  onPrevious: () => void;
}

export default function PropertyBasicInfoTab({ form, onNext, onPrevious }: PropertyBasicInfoTabProps) {
  // const [isStateAutoFilled, setIsStateAutoFilled] = React.useState(false);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="flex items-center text-lg font-medium">
          <HomeIcon className="mr-2 h-4 w-4" /> Property Basic Information
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <FormField
          control={form.control}
          name="propertyBasicInfo.name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Property Name</FormLabel>
              <FormControl>
                <Input placeholder="Enter property name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="propertyBasicInfo.type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Property Type</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select property type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent className="max-h-[200px]">
                  <div className="scrollbar-visible overflow-y-auto">
                    {propertyTypeOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </div>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* <FormField
          control={form.control}
          name="propertyBasicInfo.region"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center gap-2">
                State/Region
                {isStateAutoFilled && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-600"></span>
                    Auto-filled
                  </span>
                )}
              </FormLabel>
              <Select onValueChange={field.onChange} value={field.value} disabled={isStateAutoFilled}>
                <FormControl>
                  <SelectTrigger className={isStateAutoFilled ? 'cursor-not-allowed bg-muted' : ''}>
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent className="max-h-[200px]">
                  <div className="scrollbar-visible overflow-y-auto">
                    {regionOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </div>
                </SelectContent>
              </Select>
              {isStateAutoFilled && <p className="mt-1 text-xs text-muted-foreground">State automatically filled based on selected city. Clear the city to manually select state.</p>}
              <FormMessage />
            </FormItem>
          )}
        /> */}

        <FormField
          control={form.control}
          name="propertyBasicInfo.size"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Property Size (sq ft)</FormLabel>
              <FormControl>
                <Input placeholder="e.g., 1000" {...field} type="number" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="propertyBasicInfo.gender"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Gender Allowed</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent className="max-h-[200px]">
                  <div className="scrollbar-visible overflow-y-auto">
                    {propertyGenderOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </div>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="propertyBasicInfo.numberOfRooms"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Number of Rooms</FormLabel>
              <FormControl>
                <Input type="number" placeholder="Enter number of rooms" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="propertyBasicInfo.furnishing"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Furnishing</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select furnishing" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent className="max-h-[200px]">
                  <div className="scrollbar-visible overflow-y-auto">
                    {furnishingOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </div>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="propertyBasicInfo.legalDocumentAvailability"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Legal Document Availability</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select availability" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent className="max-h-[200px]">
                  <div className="scrollbar-visible overflow-y-auto">
                    <SelectItem value="YES">Yes</SelectItem>
                    <SelectItem value="NO">No</SelectItem>
                  </div>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="propertyBasicInfo.pricePerWithoutDiscount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Price (Without Discount) ₹</FormLabel>
              <FormControl>
                <Input type="number" placeholder="Enter price" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="propertyBasicInfo.pricePerWithDiscount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Price (With Discount) ₹</FormLabel>
              <FormControl>
                <Input type="number" placeholder="Enter discounted price" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="propertyBasicInfo.city"
          render={({ field }) => (
            <FormItem>
              <FormLabel>City</FormLabel>
              <FormControl>
                <CityDropdown
                  name="propertyBasicInfo.city"
                  control={form.control}
                  placeholder="Search for a city..."
                  searchPlaceholder="Search cities..."
                  // onStateChange={handleCityStateChange}
                  // onClear={handleCityClear}
                />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="propertyBasicInfo.area"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Area</FormLabel>
              <FormControl>
                <AreaDropdown name="propertyBasicInfo.area" control={form.control} placeholder="Search for an area..." searchPlaceholder="Search areas..." />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="propertyBasicInfo.zipCode"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Zip Code</FormLabel>
              <FormControl>
                <Input placeholder="10001" {...field} type="number" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="propertyBasicInfo.address"
          render={({ field }) => (
            <FormItem className="md:col-span-2">
              <FormLabel>Address</FormLabel>
              <FormControl>
                <Textarea placeholder="Enter property address" {...field} rows={4} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Form Field for google map url */}
        <div className="col-span-3">
          <FormItem>
            <FormLabel>Google Map URL</FormLabel>
            <FormControl>
              <Input
                placeholder="Enter google map url"
                onChange={(e) => {
                  const url = e.target.value;
                  const lat = url.split('@')[1].split(',')[0];
                  const lng = url.split('@')[1].split(',')[1].split('z')[0];
                  form.setValue('propertyBasicInfo.latitude', lat || '');
                  form.setValue('propertyBasicInfo.longitude', lng || '');
                }}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        </div>

        {/* Form Field for latitude and longitude */}
        <FormField
          control={form.control}
          name="propertyBasicInfo.latitude"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Latitude</FormLabel>
              <FormControl>
                <Input placeholder="Enter latitude (auto-filled)" {...field} type="number" disabled />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="propertyBasicInfo.longitude"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Longitude</FormLabel>
              <FormControl>
                <Input placeholder="Enter longitude (auto-filled)" {...field} type="number" disabled />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <FormField
        control={form.control}
        name="propertyBasicInfo.description"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Property Description</FormLabel>
            <FormControl>
              <TiptapDescriptionEditor value={field.value} onChange={field.onChange} placeholder="Describe your property in detail..." />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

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
