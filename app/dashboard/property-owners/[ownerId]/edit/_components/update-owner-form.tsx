'use client';
import * as React from 'react';
import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2, Camera, X } from 'lucide-react';
import { useUpdatePropertyOwner, useGetOwner } from '@/api/property-owner-query';
import CityDropdown from '@/app/dashboard/properties/create/components/city-dropdown';
import AreaDropdown from '@/app/dashboard/properties/create/components/area-dropdown';
import Image from 'next/image';
import { cn } from '@/lib/utils';

// Owner info schema for edit (password and files are optional)
const ownerInfoSchema = z.object({
  firstName: z.string().min(1, 'First name is required.'),
  lastName: z.string(),
  phone: z
    .string()
    .min(1, 'Phone number is required')
    .refine((value) => {
      const cleaned = value.replace(/\D/g, '');
      return /^[6-9]\d{9}$/.test(cleaned);
    }, 'Enter a valid 10-digit mobile number starting with 6, 7, 8, or 9'),
  address: z.string(),
  city: z.string().min(1, 'City is required'),
  area: z.string().min(1, 'Area is required'),
  zipCode: z.string().min(1, 'Zip code is required.'),
  email: z.string().min(1, 'Email is required.').email(),
  ifsc: z.string().optional(),
  accountNo: z.string().optional(),
  bankName: z.string().optional(),
  branchName: z.string().optional(),
  clientImg: z.any().optional(),
  adhar: z.any().optional(),
  pan: z.any().optional()
});

type OwnerInfoFormType = z.infer<typeof ownerInfoSchema>;

export default function UpdateOwnerForm() {
  const { ownerId } = useParams();
  const queryClient = useQueryClient();
  const { mutate: updateOwner, isPending } = useUpdatePropertyOwner();

  const { data, isLoading, isFetching, isFetched } = useGetOwner(ownerId as string);

  if (isLoading || isFetching || !isFetched) {
    return (
      <div className="flex h-60 items-center justify-center">
        <Loader2 className="mr-2 animate-spin" />
      </div>
    );
  }

  return <MainForm ownerData={data} ownerId={ownerId as string} />;
}

interface MainFormProps {
  ownerData: any;
  ownerId: string;
}

const MainForm = ({ ownerData, ownerId }: MainFormProps) => {
  const queryClient = useQueryClient();
  const { mutate: updateOwner, isPending } = useUpdatePropertyOwner();

  // Image state for new uploads
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [adharImage, setAdharImage] = useState<File | null>(null);
  const [panImage, setPanImage] = useState<File | null>(null);

  // State for image previews
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [adharPreviewUrl, setAdharPreviewUrl] = React.useState<string | null>(null);
  const [panPreviewUrl, setPanPreviewUrl] = React.useState<string | null>(null);

  // Refs for file inputs
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const adharRef = React.useRef<HTMLInputElement | null>(null);
  const panRef = React.useRef<HTMLInputElement | null>(null);

  const form = useForm<OwnerInfoFormType>({
    resolver: zodResolver(ownerInfoSchema),
    defaultValues: {
      firstName: ownerData?.firstName || '',
      lastName: ownerData?.lastName || '',
      phone: ownerData?.phone || '',
      address: ownerData?.address || '',
      city: ownerData?.cityId || ownerData?.city?.id || ownerData?.city || '',
      area: ownerData?.areaId || ownerData?.area?.id || ownerData?.area || '',
      zipCode: ownerData?.zipCode || '',
      email: ownerData?.email || '',
      ifsc: ownerData?.ifsc || '',
      accountNo: ownerData?.accountNo || '',
      bankName: ownerData?.bankName || '',
      branchName: ownerData?.branchName || '',
      clientImg: null,
      adhar: null,
      pan: null
    }
  });

  // Handle profile image upload and preview
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setProfileImage(file);
    } else {
      setPreviewUrl(null);
      setProfileImage(null);
    }
  };

  // Handle Aadhaar upload and preview
  const handleAdharUpload = (file: File | null) => {
    if (file) {
      const url = URL.createObjectURL(file);
      setAdharPreviewUrl(url);
      setAdharImage(file);
    } else {
      setAdharPreviewUrl(null);
      setAdharImage(null);
    }
  };

  // Handle PAN upload and preview
  const handlePanUpload = (file: File | null) => {
    if (file) {
      const url = URL.createObjectURL(file);
      setPanPreviewUrl(url);
      setPanImage(file);
    } else {
      setPanPreviewUrl(null);
      setPanImage(null);
    }
  };

  // Remove profile image
  const removeImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setProfileImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Remove Aadhaar document
  const removeAdhar = () => {
    setAdharPreviewUrl(null);
    setAdharImage(null);
    if (adharRef.current) {
      adharRef.current.value = '';
    }
  };

  // Remove PAN document
  const removePan = () => {
    setPanPreviewUrl(null);
    setPanImage(null);
    if (panRef.current) {
      panRef.current.value = '';
    }
  };

  // Cleanup preview URLs on unmount
  React.useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      if (adharPreviewUrl) {
        URL.revokeObjectURL(adharPreviewUrl);
      }
      if (panPreviewUrl) {
        URL.revokeObjectURL(panPreviewUrl);
      }
    };
  }, [previewUrl, adharPreviewUrl, panPreviewUrl]);

  // Set existing images as previews when component mounts
  React.useEffect(() => {
    // Set profile image preview if exists
    if (ownerData?.image?.secureUrl) {
      setPreviewUrl(ownerData.image.secureUrl);
    }

    // Set Aadhaar card preview if exists
    if (ownerData?.adharCard?.secureUrl) {
      setAdharPreviewUrl(ownerData.adharCard.secureUrl);
    }

    // Set PAN card preview if exists
    if (ownerData?.panCard?.secureUrl) {
      setPanPreviewUrl(ownerData.panCard.secureUrl);
    }
  }, [ownerData]);

  const onSubmit = (values: OwnerInfoFormType) => {
    if (!ownerId) {
      toast.error('Owner ID not found');
      return;
    }

    const formData = new FormData();

    // Prepare owner data (excluding image files)
    const { clientImg, adhar, pan, ...ownerData } = values;

    formData.append('data', JSON.stringify(ownerData));

    // Add new owner images if they exist
    if (profileImage) {
      formData.append('profileImg', profileImage);
    }
    if (adharImage) {
      formData.append('adhar', adharImage);
    }
    if (panImage) {
      formData.append('panCard', panImage);
    }

    updateOwner(
      {
        id: ownerId,
        formData
      },
      {
        onSuccess: () => {
          // Invalidate both property and owner queries
          queryClient.invalidateQueries({ queryKey: ['property'] });
          queryClient.invalidateQueries({ queryKey: ['user', 'role', 'property-owner', ownerId] });
          toast.success('Owner information updated successfully!');
          // Reset image states after successful update
          setProfileImage(null);
          setAdharImage(null);
          setPanImage(null);
        },
        onError: (error: any) => {
          console.error('Owner update error:', error);
          const errorMessage = error?.response?.data?.message || 'Failed to update owner information';
          toast.error(errorMessage);
        }
      }
    );
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Owner Information</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="flex justify-center">
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="clientImg"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="space-y-4">
                          <Input type="file" accept="image/*" onChange={handleImageChange} ref={fileInputRef} className="hidden" />

                          {previewUrl ? (
                            <div className="relative inline-block">
                              <div className="group relative h-32 w-32 overflow-hidden rounded-full border-4 border-primary">
                                <Image src={previewUrl} alt="Profile preview" fill className="object-cover transition-opacity group-hover:opacity-80" />
                                <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
                                  <button
                                    type="button"
                                    onClick={removeImage}
                                    className="rounded-full bg-red-500 p-2 text-white shadow-lg transition-colors hover:bg-red-600"
                                    title="Remove Profile Image"
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                </div>
                                <button type="button" onClick={removeImage} className="absolute -right-1 -top-1 rounded-full bg-red-500 p-1.5 text-white shadow-sm transition-colors hover:bg-red-600">
                                  <X className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div
                              onClick={() => fileInputRef.current?.click()}
                              className="flex h-32 w-32 cursor-pointer items-center justify-center rounded-full border-4 border-dashed border-muted-foreground/25 transition-colors hover:border-muted-foreground/50"
                            >
                              <div className="text-center">
                                <Camera className="mx-auto mb-1 h-6 w-6 text-muted-foreground" />
                                <p className="text-xs text-muted-foreground">Upload</p>
                              </div>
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
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">First Name</FormLabel>
                    <FormControl>
                      <Input {...field} className="h-10" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Last Name</FormLabel>
                    <FormControl>
                      <Input {...field} className="h-10" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Email</FormLabel>
                    <FormControl>
                      <Input type="email" {...field} className="h-10" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Phone Number</FormLabel>
                    <FormControl>
                      <Input {...field} className="h-10" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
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

              <FormField
                control={form.control}
                name="zipCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Zip Code</FormLabel>
                    <FormControl>
                      <Input {...field} className="h-10" />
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

            {/* Required Documents */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Required Documents</h3>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="adhar"
                  render={({ field: { value, onChange, ...field } }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">
                        Aadhaar Card <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <div className="space-y-3">
                          {adharPreviewUrl ? (
                            <div className="relative">
                              <div className="group relative h-48 w-full overflow-hidden rounded-lg border-2 border-primary">
                                <Image src={adharPreviewUrl} alt="Aadhaar Card preview" fill className="object-cover transition-opacity group-hover:opacity-80" />
                                <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
                                  <button
                                    type="button"
                                    onClick={removeAdhar}
                                    className="rounded-full bg-red-500 p-2 text-white shadow-lg transition-colors hover:bg-red-600"
                                    title="Remove Aadhaar Card"
                                  >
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

                <FormField
                  control={form.control}
                  name="pan"
                  render={({ field: { value, onChange, ...field } }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">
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

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="bankName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Bank Name</FormLabel>
                    <FormControl>
                      <Input {...field} className="h-10" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="branchName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Branch Name</FormLabel>
                    <FormControl>
                      <Input {...field} className="h-10" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="accountNo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Account Number</FormLabel>
                    <FormControl>
                      <Input {...field} className="h-10" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="ifsc"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">IFSC Code</FormLabel>
                    <FormControl>
                      <Input {...field} className="h-10" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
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
};
