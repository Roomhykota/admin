'use client';
import React from 'react';
import { Control, useController } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X, Upload, Star } from 'lucide-react';
import Image from 'next/image';

interface RoomImageUploadProps {
  control: Control<any>;
  prefix: string;
  title: string;
}

export default function RoomImageUpload({ control, prefix, title }: RoomImageUploadProps) {
  const {
    field: { value, onChange }
  } = useController({
    name: prefix,
    control,
    defaultValue: { images: [], thumbnailIndex: 0 }
  });

  const images = value?.images || [];
  const thumbnailIndex = value?.thumbnailIndex || 0;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);

    if (images.length + files.length > 10) {
      alert('Maximum 10 images allowed');
      return;
    }

    const newImages = [...images, ...files];
    onChange({ images: newImages, thumbnailIndex });
  };

  const removeImage = (index: number) => {
    const newImages = images.filter((_: any, i: number) => i !== index);
    const newThumbnailIndex = thumbnailIndex >= index ? Math.max(0, thumbnailIndex - 1) : thumbnailIndex;
    onChange({ images: newImages, thumbnailIndex: newThumbnailIndex });
  };

  const setThumbnail = (index: number) => {
    onChange({ images, thumbnailIndex: index });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-base font-medium">{title}</Label>
        <span className="text-sm text-muted-foreground">{images.length}/10 images</span>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
        {images.map((file: any, index: number) => (
          <Card key={index} className="group relative">
            <CardContent className="p-2">
              <div className="relative aspect-square overflow-hidden rounded-md">
                {file instanceof File ? (
                  <Image src={URL.createObjectURL(file)} alt={`Image ${index + 1}`} fill className="object-cover" />
                ) : file.secureUrl ? (
                  <Image src={file.secureUrl} alt={`Image ${index + 1}`} fill className="object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-muted">
                    <div className="text-center">
                      <div className="mb-1 text-xs text-muted-foreground">Image {index + 1}</div>
                      {file._isPlaceholder && <div className="text-xs text-orange-600">API Data Missing</div>}
                    </div>
                  </div>
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                  <div className="flex gap-2">
                    <Button type="button" size="sm" variant="secondary" onClick={() => setThumbnail(index)} className="h-8 w-8 p-0">
                      <Star className={`h-4 w-4 ${thumbnailIndex === index ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                    </Button>
                    <Button type="button" size="sm" variant="destructive" onClick={() => removeImage(index)} className="h-8 w-8 p-0">
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                {thumbnailIndex === index && (
                  <div className="absolute right-2 top-2">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}

        {images.length < 10 && (
          <Card
            className="cursor-pointer border-2 border-dashed border-muted-foreground/25 transition-colors hover:border-muted-foreground/50"
            onClick={() => {
              const input = document.getElementById(`${prefix}-upload`);
              if (input) {
                input.click();
              }
            }}
          >
            <CardContent className="p-4">
              <div className="flex aspect-square flex-col items-center justify-center">
                <Upload className="mb-2 h-8 w-8 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Upload Image</span>
                <Input id={`${prefix}-upload`} type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {images.length > 0 && <div className="text-sm text-muted-foreground">Click the star icon to set thumbnail • Click the X icon to remove image</div>}
    </div>
  );
}
