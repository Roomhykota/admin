'use client';
import React from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { ArrowRight, ArrowLeft, ImageIcon } from 'lucide-react';
import { CombinedFormType } from '../components/tabbed-property-form';
import ImagesUpload from '../components/image-upload';

interface PropertyImagesTabProps {
  form: UseFormReturn<CombinedFormType>;
  currentTab: number;
  onNext: () => void;
  onPrevious: () => void;
}

export default function PropertyImagesTab({ form, onNext, onPrevious }: PropertyImagesTabProps) {
  return (
    <div className="flex h-full flex-col">
      <div>
        <h2 className="flex items-center text-lg font-medium">
          <ImageIcon className="mr-2 h-4 w-4" /> Property Images
        </h2>
      </div>

      <div className="mt-4 flex-1">
        <ImagesUpload control={form.control} prefix="propertyImages" />
      </div>

      <div className="mt-6 flex justify-between">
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
