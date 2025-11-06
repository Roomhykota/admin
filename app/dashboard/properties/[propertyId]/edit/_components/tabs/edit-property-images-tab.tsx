'use client';
import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2, Plus, X } from 'lucide-react';
import Image from 'next/image';
import { useMutation } from '@tanstack/react-query';
import axiosInstance from '@/lib/axios';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];

interface ImageData {
  id?: string;
  assetId?: string;
  publicId?: string;
  secureUrl: string;
  format: string;
  width: number;
  height: number;
  resourceType: string;
}

// Property images schema for edit
const propertyImagesSchema = z.object({
  thumbnail: z
    .union([
      z.object({
        id: z.string().optional(),
        assetId: z.string().optional(),
        publicId: z.string().optional(),
        secureUrl: z.string(),
        format: z.string(),
        width: z.number(),
        height: z.number(),
        resourceType: z.string()
      }),
      z
        .instanceof(File)
        .refine((file) => file.size <= MAX_FILE_SIZE, 'Max file size is 5MB.')
        .refine((file) => ACCEPTED_IMAGE_TYPES.includes(file.type), 'Only .jpg, .jpeg, .png, and .webp formats are supported.')
    ])
    .optional(),
  images: z
    .array(
      z.union([
        z.object({
          id: z.string().optional(),
          assetId: z.string().optional(),
          publicId: z.string().optional(),
          secureUrl: z.string(),
          format: z.string(),
          width: z.number(),
          height: z.number(),
          resourceType: z.string()
        }),
        z
          .instanceof(File)
          .refine((file) => file.size <= MAX_FILE_SIZE, 'Max file size is 5MB.')
          .refine((file) => ACCEPTED_IMAGE_TYPES.includes(file.type), 'Only .jpg, .jpeg, .png, and .webp formats are supported.')
      ])
    )
    .min(1, { message: 'At least one image is required.' })
});

type PropertyImagesFormType = z.infer<typeof propertyImagesSchema>;

interface EditPropertyImagesTabProps {
  previousValues: any;
}

export default function EditPropertyImagesTab({ previousValues }: EditPropertyImagesTabProps) {
  const { propertyId } = useParams();
  const queryClient = useQueryClient();
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [previewUrls, setPreviewUrls] = React.useState<string[]>([]);

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const multipleFileInputRef = React.useRef<HTMLInputElement | null>(null);

  // Memoize the images array to prevent infinite re-renders
  const images = React.useMemo(() => {
    return previousValues.images?.filter((image: any) => image?.secureUrl !== previousValues?.thumbnail?.secureUrl) || [];
  }, [previousValues.images, previousValues.thumbnail]);

  const form = useForm<PropertyImagesFormType>({
    resolver: zodResolver(propertyImagesSchema),
    defaultValues: {
      thumbnail: previousValues.thumbnail || undefined,
      images: images || []
    }
  });

  const { mutate, isPending } = useMutation({
    mutationFn: async (formData: FormData) => {
      const endpoint = `property-images/${propertyId}`;
      const response = await axiosInstance({
        url: `${endpoint}`,
        method: 'patch',
        data: formData,
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['property'] });
      toast.success('Property images updated successfully!');
    },
    onError: () => {
      toast.error('Failed to update property images');
    }
  });

  const onSubmit = (values: PropertyImagesFormType) => {
    const formData = new FormData();

    // Add new thumbnail if it's a new file
    if (values.thumbnail instanceof File) {
      formData.append('thumbnail', values.thumbnail);
    }

    // Add new images to formData
    values.images.forEach((image) => {
      if (image instanceof File) {
        formData.append('image', image);
      }
    });

    // Calculate images to be deleted
    const existingImageIds = (previousValues.images || []).map((img: any) => img.id);
    const currentImageIds = new Set(
      values.images
        .filter((img) => !(img instanceof File)) // Exclude new uploads (Files)
        .map((img: any) => img.id)
    );

    // Identify images that should be deleted
    const imagesToBeDeleted = existingImageIds.filter((id: string) => !currentImageIds.has(id));

    // Add images to be deleted if any
    if (imagesToBeDeleted.length > 0) {
      formData.append('imageToBeDeleted', JSON.stringify(imagesToBeDeleted));
    }

    mutate(formData);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
      form.setValue('thumbnail', file);
    } else {
      setPreviewUrl(null);
      form.setValue('thumbnail', undefined);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const triggerMultipleFileInput = () => {
    multipleFileInputRef.current?.click();
  };

  const handleMultipleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const newPreviewUrls: string[] = [];

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        newPreviewUrls.push(reader.result as string);
        if (newPreviewUrls.length === files.length) {
          setPreviewUrls((prev) => [...prev, ...newPreviewUrls]);
        }
      };
      reader.readAsDataURL(file);
    });

    const currentPictures = form.getValues('images');
    form.setValue('images', [...currentPictures, ...files]);
  };

  const removeMultipleImage = (index: number) => {
    setPreviewUrls((prev) => prev.filter((_, i) => i !== index));
    const currentPictures = form.getValues('images');
    form.setValue(
      'images',
      currentPictures.filter((_, i) => i !== index)
    );
  };

  const removeImage = () => {
    setPreviewUrl(null);
    form.setValue('thumbnail', undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  React.useEffect(() => {
    if (previousValues?.thumbnail) {
      setPreviewUrl(previousValues.thumbnail.secureUrl);
    }
    if (images) {
      setPreviewUrls(images.map((img: any) => img.secureUrl));
    }
  }, [previousValues, images]);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Property Images</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* Thumbnail Section */}
            <div className="grid grid-cols-1 place-items-center">
              <FormField
                control={form.control}
                name="thumbnail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Property Thumbnail</FormLabel>
                    <FormControl>
                      <div className="space-y-4">
                        <Input type="file" accept="image/png, image/jpeg, image/webp" onChange={handleImageChange} ref={fileInputRef} className="hidden" />

                        {previewUrl ? (
                          <div className="relative inline-block">
                            <Image src={previewUrl} alt="Preview" className="max-h-[200px] max-w-[200px] rounded-md object-cover" width={400} height={400} />
                            <Button type="button" variant="destructive" size="icon" className="absolute right-0 top-0 -mr-2 -mt-2" onClick={removeImage}>
                              <X className="h-4 w-4" />
                              <span className="sr-only">Remove image</span>
                            </Button>
                          </div>
                        ) : (
                          <div onClick={triggerFileInput} className="border-grey-300 flex h-[200px] w-[200px] cursor-pointer items-center justify-center rounded-md border">
                            <Plus className="text-grey-400 h-10 w-10" />
                          </div>
                        )}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Multiple Images Section */}
            <div className="grid grid-cols-1">
              <FormField
                control={form.control}
                name="images"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Property Images</FormLabel>
                    <FormControl>
                      <div className="space-y-4">
                        <Input type="file" accept="image/png, image/jpeg, image/webp" onChange={handleMultipleImageChange} ref={multipleFileInputRef} className="hidden" multiple />

                        <ScrollArea className="h-72 w-full rounded-md border p-4">
                          <div className="flex flex-wrap gap-4">
                            {previewUrls.map((url, index) => (
                              <div key={index} className="relative top-2 inline-block">
                                <Image src={url} alt={`Preview ${index + 1}`} className="h-24 w-24 rounded-md object-cover" width={400} height={400} />
                                <Button type="button" variant="destructive" size="icon" className="absolute right-0 top-0 -mr-2 -mt-2" onClick={() => removeMultipleImage(index)}>
                                  <X className="h-4 w-4" />
                                  <span className="sr-only">Remove image</span>
                                </Button>
                              </div>
                            ))}
                            <div onClick={triggerMultipleFileInput} className="mt-2 flex h-24 w-24 cursor-pointer items-center justify-center rounded-md border border-dashed">
                              <Plus className="h-8 w-8 text-gray-400" />
                            </div>
                          </div>
                        </ScrollArea>
                      </div>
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
}
