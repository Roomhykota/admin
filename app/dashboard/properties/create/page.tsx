'use client';
import { useState } from 'react';
import TabbedPropertyForm from './components/tabbed-property-form';
import OwnerTabbedPropertyForm from './components/owner-tabbed-property-form';
import { useAuthStore } from '@/store/userStore';

import PageContainer from '@/components/layout/page-container';

export default function CreatePropertyPage() {
  const { user } = useAuthStore((state) => state);
  console.log('Ashmin testing for user data :', user);
  const [currentStep, setCurrentStep] = useState(1);

  return (
    <PageContainer>
      <div className="flex h-full flex-col">
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Create New Property</h1>
            <span className="text-sm font-medium text-muted-foreground">
              Step {currentStep} of {user?.role.name !== 'PROPERTY_OWNER' ? 6 : 5}
            </span>
          </div>
        </div>
        <div className="flex-1">{user?.role.name != 'PROPERTY_OWNER' ? <TabbedPropertyForm onStepChange={setCurrentStep} /> : <OwnerTabbedPropertyForm onStepChange={setCurrentStep} />}</div>
      </div>
    </PageContainer>
  );
}
