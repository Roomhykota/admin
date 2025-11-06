'use client';
import * as React from 'react';
import { UseFormReturn } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Textarea } from '@/components/ui/textarea';
import { countryOptions, regionOptions } from '@/constants/data';
import { Camera, X } from 'lucide-react';
import CityDropdown from './city-dropdown';
import AreaDropdown from './area-dropdown';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface PropertyOwnerFormProps {
  form: UseFormReturn<any>;
  previewUrl: string | null;
  onImageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  removeImage: () => void;
  formPrefix: string;
}

export default function PropertyOwnerForm({ form, previewUrl, onImageChange, removeImage, formPrefix }: PropertyOwnerFormProps) {
  // const [isStateAutoFilled, setIsStateAutoFilled] = React.useState(false);

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const adharRef = React.useRef<HTMLInputElement | null>(null);
  const panRef = React.useRef<HTMLInputElement | null>(null);

  // State for document previews
  const [adharPreviewUrl, setAdharPreviewUrl] = React.useState<string | null>(null);
  const [panPreviewUrl, setPanPreviewUrl] = React.useState<string | null>(null);

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  // Handle Aadhaar upload and preview
  const handleAdharUpload = (file: File | null) => {
    if (file) {
      const url = URL.createObjectURL(file);
      setAdharPreviewUrl(url);
    } else {
      setAdharPreviewUrl(null);
    }
  };

  // Handle PAN upload and preview
  const handlePanUpload = (file: File | null) => {
    if (file) {
      const url = URL.createObjectURL(file);
      setPanPreviewUrl(url);
    } else {
      setPanPreviewUrl(null);
    }
  };

  // Remove Aadhaar document
  const removeAdhar = () => {
    setAdharPreviewUrl(null);
    form.setValue(`${formPrefix}.adhar`, null);
    if (adharRef.current) {
      adharRef.current.value = '';
    }
  };

  // Remove PAN document
  const removePan = () => {
    setPanPreviewUrl(null);
    form.setValue(`${formPrefix}.pan`, null);
    if (panRef.current) {
      panRef.current.value = '';
    }
  };

  // Cleanup preview URLs on unmount
  React.useEffect(() => {
    return () => {
      if (adharPreviewUrl) {
        URL.revokeObjectURL(adharPreviewUrl);
      }
      if (panPreviewUrl) {
        URL.revokeObjectURL(panPreviewUrl);
      }
    };
  }, [adharPreviewUrl, panPreviewUrl]);

  // Restore preview URLs when form has existing data
  React.useEffect(() => {
    const currentValues = form.getValues();
    const clientImgFile = currentValues[formPrefix]?.clientImg;
    const adharFile = currentValues[formPrefix]?.adhar;
    const panFile = currentValues[formPrefix]?.pan;

    // Note: Profile image restoration is handled by the parent component
    // through the previewUrl prop, so we don't need to handle it here
    if (adharFile && !adharPreviewUrl) {
      handleAdharUpload(adharFile);
    }
    if (panFile && !panPreviewUrl) {
      handlePanUpload(panFile);
    }
  }, [formPrefix, adharPreviewUrl, panPreviewUrl]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center justify-center">
        <div className="relative mb-4">
          {previewUrl ? (
            <div className="group relative h-32 w-32 overflow-hidden rounded-full border-2 border-primary">
              <Image src={previewUrl} alt="Owner preview" fill className="object-cover transition-opacity group-hover:opacity-80" />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();

                    removeImage();
                  }}
                  className="rounded-full bg-red-500 p-2 text-white shadow-lg transition-colors hover:bg-red-600"
                  title="Remove image"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();

                  removeImage();
                }}
                className="absolute -right-1 -top-1 rounded-full bg-red-500 p-1.5 text-white shadow-sm transition-colors hover:bg-red-600"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ) : (
            <div onClick={triggerFileInput} className={cn('flex h-32 w-32 cursor-pointer items-center justify-center rounded-full bg-gray-100 transition-colors hover:bg-gray-200')}>
              <Camera className="h-8 w-8 text-gray-400" />
            </div>
          )}
          <input ref={fileInputRef} type="file" id="clientImg" className="hidden" onChange={onImageChange} accept="image/*" />
        </div>
        <p className="text-sm text-gray-500">
          Upload owner&apos;s profile picture <span className="text-red-500">*</span>
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <FormField
          control={form.control}
          name={`${formPrefix}.firstName`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>First Name</FormLabel>
              <FormControl>
                <Input {...field} placeholder="John" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name={`${formPrefix}.lastName`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Last Name</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Doe" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name={`${formPrefix}.email`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input {...field} type="email" placeholder="john.doe@example.com" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name={`${formPrefix}.phone`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Phone</FormLabel>
              <FormControl>
                <Input {...field} placeholder="1234567890" type="number" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name={`${formPrefix}.password`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input {...field} type="password" placeholder="••••••••" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name={`${formPrefix}.city`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>City</FormLabel>
              <FormControl>
                <CityDropdown
                  name={`${formPrefix}.city`}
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
          name={`${formPrefix}.area`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Area</FormLabel>
              <FormControl>
                <AreaDropdown name={`${formPrefix}.area`} control={form.control} placeholder="Search for an area..." searchPlaceholder="Search areas..." />
              </FormControl>
            </FormItem>
          )}
        />

        {/* <FormField
          control={form.control}
          name={`${formPrefix}.state`}
          disabled={isStateAutoFilled}
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center gap-2">
                State
                {isStateAutoFilled && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-600"></span>
                    Auto-filled
                  </span>
                )}
              </FormLabel>
              <Select onValueChange={field.onChange} value={field.value || ''} disabled={isStateAutoFilled}>
                <FormControl>
                  <SelectTrigger className={isStateAutoFilled ? 'cursor-not-allowed bg-muted' : ''}>
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent className="max-h-[200px]">
                  <div className="scrollbar-visible overflow-y-auto">
                    {Array.isArray(regionOptions) ? regionOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    )) : null}
                  </div>
                </SelectContent>
              </Select>
              {isStateAutoFilled && <p className="mt-1 text-xs text-muted-foreground">State auto-filled from city. Clear city to edit.</p>}
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name={`${formPrefix}.country`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Country</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select country" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent className="max-h-[200px]">
                  <div className="scrollbar-visible overflow-y-auto">
                    {Array.isArray(countryOptions) ? countryOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    )) : null}
                  </div>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        /> */}

        <FormField
          control={form.control}
          name={`${formPrefix}.zipCode`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Zip Code</FormLabel>
              <FormControl>
                <Input {...field} placeholder="10001" type="number" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name={`${formPrefix}.address`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Address</FormLabel>
              <FormControl>
                <Textarea {...field} placeholder="Enter address" className="resize-none" rows={3} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <FormField
          control={form.control}
          name={`${formPrefix}.bankName`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Bank Name (Optional)</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Bank Name" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name={`${formPrefix}.branchName`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Branch Name (Optional)</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Branch Name" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name={`${formPrefix}.ifsc`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>IFSC Code (Optional)</FormLabel>
              <FormControl>
                <Input {...field} placeholder="IFSC Code" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name={`${formPrefix}.accountNo`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Account Number (Optional)</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Account Number" type="number" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <div className="space-y-3">
        <h3 className="text-base font-medium">Required Documents</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <FormField
              control={form.control}
              name={`${formPrefix}.adhar`}
              render={({ field: { value, onChange, ...field } }) => (
                <FormItem>
                  <FormLabel>
                    Aadhaar Card <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <div className="space-y-3">
                      {adharPreviewUrl ? (
                        <div className="relative">
                          <div className="group relative h-48 w-full overflow-hidden rounded-lg border-2 border-primary">
                            <Image src={adharPreviewUrl} alt="Aadhaar Card preview" fill className="object-cover transition-opacity group-hover:opacity-80" />
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
                              <button type="button" onClick={removeAdhar} className="rounded-full bg-red-500 p-2 text-white shadow-lg transition-colors hover:bg-red-600" title="Remove Aadhaar Card">
                                <X className="h-5 w-5" />
                              </button>
                            </div>
                            <button type="button" onClick={removeAdhar} className="absolute -right-1 -top-1 rounded-full bg-red-500 p-1.5 text-white shadow-sm transition-colors hover:bg-red-600">
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center">
                          <Input
                            {...field}
                            ref={adharRef}
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0] || null;
                              onChange(file);
                              handleAdharUpload(file);
                            }}
                            className="file:hover:bg-primary-dark file:mr-4 file:rounded file:border-0 file:bg-primary file:px-4 file:py-0.5 file:text-white"
                          />
                        </div>
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div>
            <FormField
              control={form.control}
              name={`${formPrefix}.pan`}
              render={({ field: { value, onChange, ...field } }) => (
                <FormItem>
                  <FormLabel>
                    PAN Card <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <div className="space-y-3">
                      {panPreviewUrl ? (
                        <div className="relative">
                          <div className="group relative h-48 w-full overflow-hidden rounded-lg border-2 border-primary">
                            <Image src={panPreviewUrl} alt="PAN Card preview" fill className="object-cover transition-opacity group-hover:opacity-80" />
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
                              <button type="button" onClick={removePan} className="rounded-full bg-red-500 p-2 text-white shadow-lg transition-colors hover:bg-red-600" title="Remove PAN Card">
                                <X className="h-5 w-5" />
                              </button>
                            </div>
                            <button type="button" onClick={removePan} className="absolute -right-1 -top-1 rounded-full bg-red-500 p-1.5 text-white shadow-sm transition-colors hover:bg-red-600">
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center">
                          <Input
                            {...field}
                            ref={panRef}
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0] || null;
                              onChange(file);
                              handlePanUpload(file);
                            }}
                            className="file:hover:bg-primary-dark file:mr-4 file:rounded file:border-0 file:bg-primary file:px-4 file:py-0.5 file:text-white"
                          />
                        </div>
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
