'use client';
import * as React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useGetProperty } from '@/api/property-query';
import { useParams } from 'next/navigation';
import { Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Import new tab components
import EditOwnerInfoTab from './tabs/edit-owner-info-tab';
import EditBasicInfoTab from './tabs/edit-basic-info-tab';
import EditAmenitiesTab from './tabs/edit-amenities-tab';
import EditPropertyImagesTab from './tabs/edit-property-images-tab';
import EditRoomDetailsTab from './tabs/edit-room-details-tab';
import EditNearbyPlacesTab from './tabs/edit-nearby-places-tab';

export default function TabbedEditPropertyForm() {
  const { propertyId } = useParams();
  const { data, isLoading, isFetched, isFetching } = useGetProperty(propertyId as string);

  if (isLoading || !isFetched || isFetching) {
    return (
      <div className="flex h-60 items-center justify-center">
        <Loader2 className="mr-2 animate-spin" />
        <span>Loading...</span>
      </div>
    );
  }

  // Handle null values for coordinates
  if (data.latitude === null || data.longitude === null) {
    data.latitude = '';
    data.longitude = '';
  }

  return <UpdateForm previousValues={data} />;
}

function UpdateForm({ previousValues }: { previousValues: Record<string, any> }) {
  const [activeTab, setActiveTab] = React.useState('owner-info');
  const tabsContainerRef = React.useRef<HTMLDivElement>(null);

  const tabs = [
    { id: 'owner-info', label: 'Owner Info' },
    { id: 'basic-info', label: 'Basic Info' },
    { id: 'amenities', label: 'Amenities' },
    { id: 'property-images', label: 'Property Images' },
    { id: 'room-details', label: 'Room Details' },
    { id: 'nearby-places', label: 'Nearby Places' }
  ];

  const scrollTabs = (direction: 'left' | 'right') => {
    if (tabsContainerRef.current) {
      const scrollAmount = 200; // Adjust scroll amount as needed
      const newScrollLeft = tabsContainerRef.current.scrollLeft + (direction === 'left' ? -scrollAmount : scrollAmount);
      tabsContainerRef.current.scrollTo({
        left: newScrollLeft,
        behavior: 'smooth'
      });
    }
  };

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      {/* Mobile-responsive tabs with navigation arrows */}
      <div className="relative mb-6">
        <div className="flex items-center gap-2">
          {/* Left arrow - only show on mobile and tablet */}
          <Button variant="ghost" size="icon" className="flex h-8 w-8 shrink-0 lg:hidden" onClick={() => scrollTabs('left')}>
            <ChevronLeft className="h-4 w-4" />
          </Button>

          {/* Tabs container with horizontal scroll */}
          <div ref={tabsContainerRef} className="scrollbar-hide flex-1 overflow-x-auto">
            <TabsList className="grid h-auto w-full min-w-max grid-cols-6 gap-2 bg-transparent p-0 lg:min-w-full lg:grid-cols-6">
              {tabs.map((tab) => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className="w-fit min-w-[120px] whitespace-nowrap px-4 py-2 text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground lg:w-full lg:min-w-0"
                >
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          {/* Right arrow - only show on mobile and tablet */}
          <Button variant="ghost" size="icon" className="flex h-8 w-8 shrink-0 lg:hidden" onClick={() => scrollTabs('right')}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <TabsContent value="owner-info" className="mt-6">
        <EditOwnerInfoTab previousValues={previousValues} />
      </TabsContent>

      <TabsContent value="basic-info" className="mt-6">
        <EditBasicInfoTab previousValues={previousValues} />
      </TabsContent>

      <TabsContent value="amenities" className="mt-6">
        <EditAmenitiesTab previousValues={previousValues} />
      </TabsContent>

      <TabsContent value="property-images" className="mt-6">
        <EditPropertyImagesTab previousValues={previousValues} />
      </TabsContent>

      <TabsContent value="room-details" className="mt-6">
        <EditRoomDetailsTab previousValues={previousValues} />
      </TabsContent>

      <TabsContent value="nearby-places" className="mt-6">
        <EditNearbyPlacesTab previousValues={previousValues} />
      </TabsContent>
    </Tabs>
  );
}
