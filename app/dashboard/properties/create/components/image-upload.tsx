import { Crown, Upload, X } from 'lucide-react';
import Image from 'next/image';
import { useCallback } from 'react';
import { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Control, useController } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormDescription, FormMessage } from '@/components/ui/form';

interface ImagesUploadProps {
  control: Control<any>;
  prefix: string;
}

export default function ImagesUpload({ control, prefix }: ImagesUploadProps) {
  const imagesFieldName = `${prefix}.images`;
  const thumbnailFieldName = `${prefix}.thumbnailIndex`;

  const { field: imagesField } = useController({
    name: imagesFieldName as any,
    control
  });

  const { field: thumbnailField } = useController({
    name: thumbnailFieldName as any,
    control
  });

  const [uploadError, setUploadError] = useState<string>('');

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      setUploadError('');
      const currentImages = imagesField.value ?? [];

      if (currentImages.length + acceptedFiles.length > 15) {
        setUploadError('Maximum 15 images allowed');
        return;
      }

      imagesField.onChange([...currentImages, ...acceptedFiles]);
    },
    [imagesField]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp']
    },
    maxSize: 5242880 // 5MB
  });

  const removeImage = (index: number) => {
    const currentImages = imagesField.value ?? [];
    const newImages = currentImages.filter((_: any, i: number) => i !== index);

    let newThumbnailIndex = thumbnailField.value ?? 0;
    if (index === newThumbnailIndex) {
      newThumbnailIndex = 0;
    } else if (index < newThumbnailIndex) {
      newThumbnailIndex--;
    }

    imagesField.onChange(newImages);
    thumbnailField.onChange(newThumbnailIndex < newImages.length ? newThumbnailIndex : 0);
  };

  const setAsThumbnail = (index: number) => {
    thumbnailField.onChange(index);
  };

  return (
    <div className="h-full">
      <FormField
        control={control}
        name={imagesFieldName as any}
        render={({ field, fieldState }) => {
          const thumbnailIndex = thumbnailField.value ?? 0;

          return (
            <FormItem className="flex h-full flex-col">
              <FormLabel className="text-base font-medium">Upload Images</FormLabel>
              <FormDescription>Upload at least 3 images of your property. You can upload between 3 to 15 images. The first image will be used as thumbnail.</FormDescription>
              <FormControl>
                <div className="mt-4 flex-1 space-y-5 overflow-y-auto">
                  {/* Dropzone */}
                  <div
                    {...getRootProps()}
                    className={`cursor-pointer rounded-xl border-2 border-dashed p-6 text-center transition-all ${isDragActive ? 'border-[#32BA55] bg-[#F1FDF7]' : 'border-[#E7E8E8]'} ${
                      uploadError ? 'border-red-500' : ''
                    } ${fieldState.error ? 'border-red-500' : ''}`}
                  >
                    <input {...getInputProps()} />
                    <Upload className="mx-auto h-10 w-10 text-[#32BA55]" />
                    <p className="mt-2 text-sm text-muted-foreground">{isDragActive ? 'Drop your images here' : 'Drag & drop your images here, or click to select'}</p>
                    <p className="mt-1 text-xs text-muted-foreground">Supported formats: JPEG, PNG, WebP</p>
                    {uploadError && <p className="mt-2 text-sm text-red-500">{uploadError}</p>}
                  </div>

                  {/* Image Preview */}
                  {field?.value && field?.value?.length > 0 && (
                    <div className="space-y-4">
                      {/* Thumbnail Preview */}
                      <div className="space-y-2">
                        <h3 className="text-sm font-medium text-muted-foreground">Cover Image</h3>
                        <div className="relative aspect-[2/1] overflow-hidden rounded-lg border border-[#32BA55] bg-[#F1FDF7]">
                          <Image src={URL.createObjectURL(field?.value[thumbnailIndex]!)} alt="Thumbnail" fill quality={100} className="object-cover" />
                          <div className="absolute left-2 top-2 rounded-full bg-[#32BA55] px-2 py-1">
                            <span className="text-xs text-white">Cover Photo</span>
                          </div>
                        </div>
                      </div>

                      {/* Other Images Grid */}
                      <div className="space-y-2">
                        <h3 className="text-sm font-medium text-muted-foreground">Property Images ({field.value.length}/15 uploaded)</h3>
                        <div className="grid grid-cols-3 gap-4">
                          {field.value.map((file: any, index: any) => (
                            <div
                              key={index}
                              className={`group relative aspect-square overflow-hidden rounded-lg border transition-all ${
                                index === thumbnailIndex ? 'border-[#32BA55] bg-[#F1FDF7]' : 'border-[#E7E8E8]'
                              }`}
                            >
                              <Image src={URL.createObjectURL(file)} alt={`Property image ${index + 1}`} fill className="object-cover" />
                              <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                                {index !== thumbnailIndex && (
                                  <button
                                    onClick={(e) => {
                                      e.preventDefault();
                                      setAsThumbnail(index);
                                    }}
                                    className="rounded-full bg-white p-2"
                                    title="Set as cover photo"
                                  >
                                    <Crown className="h-4 w-4 text-[#32BA55]" />
                                  </button>
                                )}
                                <button
                                  onClick={(e) => {
                                    e.preventDefault();
                                    removeImage(index);
                                  }}
                                  className="rounded-full bg-white p-2"
                                  title="Remove image"
                                >
                                  <X className="h-4 w-4 text-red-500" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </FormControl>
              {fieldState.error && <FormMessage>Please upload at least 3 images for the property</FormMessage>}
            </FormItem>
          );
        }}
      />
    </div>
  );
}
