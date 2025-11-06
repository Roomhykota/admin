'use client';
import React from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { ArrowRight, User } from 'lucide-react';
import { CombinedFormType } from '../components/tabbed-property-form';
import PropertyOwnerForm from '../components/property-owner-form';

interface OwnerInfoTabProps {
  form: UseFormReturn<CombinedFormType>;
  currentTab: number;
  onNext: () => void;
  onPrevious: () => void;
}

export default function OwnerInfoTab({ form, onNext }: OwnerInfoTabProps) {
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);

  // Restore profile image preview when component mounts or form data changes
  React.useEffect(() => {
    const currentValues = form.getValues();
    const clientImgFile = currentValues.propertyOwner?.clientImg;

    if (clientImgFile && !previewUrl) {
      const url = URL.createObjectURL(clientImgFile);
      setPreviewUrl(url);
    }
  }, [form, previewUrl]);

  // Cleanup preview URL on unmount
  React.useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      form.setValue('propertyOwner.clientImg', file);
    }
  };

  const removeImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    form.setValue('propertyOwner.clientImg', null);
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="flex items-center text-lg font-medium">
          <User className="mr-2 h-4 w-4" />
          Property Owner Information
        </h2>
      </div>

      <PropertyOwnerForm form={form} previewUrl={previewUrl} onImageChange={handleImageChange} removeImage={removeImage} formPrefix="propertyOwner" />

      <div className="flex justify-end">
        <Button type="button" onClick={onNext} className="flex items-center">
          Next Step
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
