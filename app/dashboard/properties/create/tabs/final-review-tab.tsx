'use client';
import React, { useState, useEffect } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import { CombinedFormType } from '../components/tabbed-property-form';
import { useLocationSearch } from '@/hooks/use-location-search';
import { useGetAmenities } from '@/api/property-query';
import Image from 'next/image';

interface FinalReviewTabProps {
  form: UseFormReturn<CombinedFormType>;
  onSubmit: (values: CombinedFormType) => void;
  isSubmitting: boolean;
  onBack: () => void;
}

export default function FinalReviewTab({ form, onSubmit, isSubmitting, onBack }: FinalReviewTabProps) {
  const values = form.getValues();
  const [cityName, setCityName] = useState<string>('');
  const [areaName, setAreaName] = useState<string>('');
  const [ownerCityName, setOwnerCityName] = useState<string>('');
  const [ownerAreaName, setOwnerAreaName] = useState<string>('');
  const [ownerStateName, setOwnerStateName] = useState<string>('');
  const [propertyStateName, setPropertyStateName] = useState<string>('');
  const [amenityDetails, setAmenityDetails] = useState<any[]>([]);

  const { searchLocations: searchCities } = useLocationSearch('CITY');
  const { searchLocations: searchAreas } = useLocationSearch('AREA');
  const { data: amenitiesData } = useGetAmenities();

  // Fetch location names by ID
  useEffect(() => {
    const fetchLocationNames = async () => {
      try {
        // Fetch property city name and state
        if (values.propertyBasicInfo.city) {
          const cityResponse = await searchCities('', 1);
          const city = cityResponse.locations.find((loc) => loc.id === values.propertyBasicInfo.city);
          if (city) {
            setCityName(city.name);
            setPropertyStateName((city.state?.charAt(0).toUpperCase() as string) + city.state?.slice(1) || '');
          }
        }

        // Fetch property area name
        if (values.propertyBasicInfo.area) {
          const areaResponse = await searchAreas('', 1);
          const area = areaResponse.locations.find((loc) => loc.id === values.propertyBasicInfo.area);
          if (area) setAreaName(area.name);
        }

        // Fetch owner city name and state
        if (values.propertyOwner.city) {
          const ownerCityResponse = await searchCities('', 1);
          const ownerCity = ownerCityResponse.locations.find((loc) => loc.id === values.propertyOwner.city);
          if (ownerCity) {
            setOwnerCityName(ownerCity.name);
            setOwnerStateName((ownerCity.state?.charAt(0).toUpperCase() as string) + ownerCity.state?.slice(1) || '');
          }
        }

        // Fetch owner area name
        if (values.propertyOwner.area) {
          const ownerAreaResponse = await searchAreas('', 1);
          const ownerArea = ownerAreaResponse.locations.find((loc) => loc.id === values.propertyOwner.area);
          if (ownerArea) setOwnerAreaName(ownerArea.name);
        }
      } catch (error) {
        console.error('Error fetching location names:', error);
      }
    };

    fetchLocationNames();
  }, [values.propertyBasicInfo.city, values.propertyBasicInfo.area, values.propertyOwner.city, values.propertyOwner.area, searchCities, searchAreas]);

  // Map amenity IDs to full objects
  useEffect(() => {
    if (amenitiesData?.result && values.amenities.amenities) {
      const selectedAmenities = values.amenities.amenities
        .map((id: string) => {
          return amenitiesData.result.find((amenity: any) => amenity.id === id);
        })
        .filter(Boolean);
      setAmenityDetails(selectedAmenities);
    }
  }, [amenitiesData, values.amenities.amenities]);

  const formatDistance = (distance: number, unit: string) => {
    if (unit === 'meters') {
      return distance >= 1000 ? `${(distance / 1000).toFixed(1)} km` : `${distance} m`;
    }
    return `${distance} km`;
  };
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-medium">Review Your Property</h2>
        <p className="text-sm text-muted-foreground">Please review all the information before submitting. You can go back to make changes if needed.</p>
      </div>

      <div className="space-y-6">
        {/* Owner Information - Complete with Images */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Owner Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Owner Details */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Owner Name:</span>
                  <span>
                    {values.propertyOwner.firstName} {values.propertyOwner.lastName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Owner Email:</span>
                  <span>{values.propertyOwner.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Owner Phone:</span>
                  <span>{values.propertyOwner.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Owner Pincode:</span>
                  <span>{values.propertyOwner.zipCode || 'Not available'}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Owner City:</span>
                  <span>{ownerCityName || 'Not selected'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Owner Area:</span>
                  <span>{ownerAreaName || 'Not selected'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Owner State:</span>
                  <span>{ownerStateName || 'Not available'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Country:</span>
                  <span>India</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Owner Address:</span>
                  <span className="text-right">{values.propertyOwner.address}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Owner Bank Name:</span>
                  <span>{values.propertyOwner.bankName || 'Not available'}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Owner Branch Name:</span>
                  <span>{values.propertyOwner.branchName || 'Not available'}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">IFSC Code:</span>
                  <span>{values.propertyOwner.ifsc || 'Not available'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Account Number:</span>
                  <span>{values.propertyOwner.accountNo || 'Not available'}</span>
                </div>
              </div>
            </div>

            {/* Owner Documents */}
            <div className="border-t pt-4">
              <h4 className="mb-3 text-sm font-medium text-muted-foreground">Owner Documents</h4>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {/* Profile Image */}
                {values.propertyOwner.clientImg && (
                  <div className="space-y-2">
                    <h5 className="text-xs font-medium text-muted-foreground">Profile Image</h5>
                    <div className="relative h-32 w-full overflow-hidden rounded-lg border">
                      <Image src={URL.createObjectURL(values.propertyOwner.clientImg)} alt="Profile" fill className="object-cover" />
                    </div>
                  </div>
                )}

                {/* Aadhaar Card */}
                {values.propertyOwner.adhar && (
                  <div className="space-y-2">
                    <h5 className="text-xs font-medium text-muted-foreground">Aadhaar Card</h5>
                    <div className="relative h-32 w-full overflow-hidden rounded-lg border">
                      <Image src={URL.createObjectURL(values.propertyOwner.adhar)} alt="Aadhaar Card" fill className="object-cover" />
                    </div>
                  </div>
                )}

                {/* PAN Card */}
                {values.propertyOwner.pan && (
                  <div className="space-y-2">
                    <h5 className="text-xs font-medium text-muted-foreground">PAN Card</h5>
                    <div className="relative h-32 w-full overflow-hidden rounded-lg border">
                      <Image src={URL.createObjectURL(values.propertyOwner.pan)} alt="PAN Card" fill className="object-cover" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Property Information - Complete */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Property Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Basic Info */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Property Name:</span>
                  <span>{values.propertyBasicInfo.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Property Type:</span>
                  <span>{values.propertyBasicInfo.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Gender Allowed:</span>
                  <span>{values.propertyBasicInfo.gender}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Furnishing:</span>
                  <span>
                    {values.propertyBasicInfo.furnishing === 'FULLY_FURNISHED' ? 'Fully Furnished' : values.propertyBasicInfo.furnishing === 'SEMI_FURNISHED' ? 'Semi Furnished' : 'Unfurnished'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Number of Rooms:</span>
                  <span>{values.propertyBasicInfo.numberOfRooms}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Size:</span>
                  <span>{values.propertyBasicInfo.size}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Legal Documents:</span>
                  <span>{values.propertyBasicInfo.legalDocumentAvailability === 'YES' ? 'Yes' : 'No'}</span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">City:</span>
                  <span>{cityName || 'Not selected'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Area:</span>
                  <span>{areaName || 'Not selected'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">State:</span>
                  <span>{propertyStateName || 'Not available'}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Address:</span>
                  <span className="text-right">{values.propertyBasicInfo.address}</span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Latitude:</span>
                  <span>{values.propertyBasicInfo.latitude || 'Not available'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Longitude:</span>
                  <span>{values.propertyBasicInfo.longitude || 'Not available'}</span>
                </div>
              </div>
            </div>

            {/* Description */}
            {values.propertyBasicInfo.description && (
              <div className="border-t pt-4">
                <h4 className="mb-2 text-sm font-medium text-muted-foreground">Description</h4>
                <div className="rounded-lg p-3 text-sm" dangerouslySetInnerHTML={{ __html: values.propertyBasicInfo.description }} />
              </div>
            )}

            {/* Pricing */}
            <div className="border-t pt-4">
              <h4 className="mb-2 text-sm font-medium text-muted-foreground">Pricing</h4>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">Without Discount:</span>
                  <span className="text-gray-500 line-through">₹{values.propertyBasicInfo.pricePerWithoutDiscount}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">With Discount:</span>
                  <span className="font-medium text-green-600">₹{values.propertyBasicInfo.pricePerWithDiscount}</span>
                </div>
              </div>
            </div>

            {/* Property Images */}
            {values.propertyImages.images && values.propertyImages.images.length > 0 && (
              <div className="border-t pt-4">
                <h4 className="mb-3 text-sm font-medium text-muted-foreground">Property Images</h4>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
                  {values.propertyImages.images.map((image: File, index: number) => (
                    <div key={index} className="group relative">
                      <div className={`relative h-24 w-full overflow-hidden rounded-lg border-2 ${index === values.propertyImages.thumbnailIndex ? 'border-primary' : 'border-gray-200'}`}>
                        <Image src={URL.createObjectURL(image)} alt={`Property image ${index + 1}`} fill className="object-cover" />
                        {index === values.propertyImages.thumbnailIndex && <div className="absolute right-1 top-1 rounded bg-primary px-1 py-0.5 text-xs text-white">Thumbnail</div>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Amenities */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Amenities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {amenityDetails.length > 0 ? (
                amenityDetails.map((amenity: any) => (
                  <span key={amenity.id} className="flex items-center gap-1 rounded-md bg-primary/10 px-2 py-1 text-sm text-primary">
                    <span>{amenity.icon}</span>
                    {amenity.name}
                  </span>
                ))
              ) : (
                <span className="text-muted-foreground">No amenities selected</span>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Room Details with Images */}
        {(values.roomDetails.propertyRoomTypes?.includes('SINGLE_BED') ||
          values.roomDetails.propertyRoomTypes?.includes('DOUBLE_BED') ||
          values.roomDetails.propertyRoomTypes?.includes('BALCONY')) && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Room Details & Images</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Single Bed */}
              {values.roomDetails.propertyRoomTypes?.includes('SINGLE_BED') && (
                <div className="rounded-lg border p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <span className="text-2xl">🛏️</span>
                    <h4 className="text-sm font-medium">Single Bed</h4>
                  </div>
                  <div className="mb-3 flex items-center gap-4">
                    <span className="text-muted-foreground">{values.roomDetails.singleBedCount} rooms</span>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500 line-through">₹{values.roomDetails.singleBedRentWithoutDiscount}</span>
                      <span className="font-medium text-green-600">₹{values.roomDetails.singleBedRentWithDiscount}</span>
                    </div>
                  </div>
                  {values.roomDetails.singleBedImages?.images && values.roomDetails.singleBedImages.images.length > 0 && (
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
                      {values.roomDetails.singleBedImages.images.map((image: File, index: number) => (
                        <div key={index} className="group relative">
                          <div
                            className={`relative h-20 w-full overflow-hidden rounded-lg border-2 ${
                              index === (values.roomDetails.singleBedImages?.thumbnailIndex ?? 0) ? 'border-primary' : 'border-gray-200'
                            }`}
                          >
                            <Image src={URL.createObjectURL(image)} alt={`Single bed image ${index + 1}`} fill className="object-cover" />
                            {index === (values.roomDetails.singleBedImages?.thumbnailIndex ?? 0) && (
                              <div className="absolute right-1 top-1 rounded bg-primary px-1 py-0.5 text-xs text-white">Thumbnail</div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Double Bed */}
              {values.roomDetails.propertyRoomTypes?.includes('DOUBLE_BED') && (
                <div className="rounded-lg border p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <span className="text-2xl">🛏️🛏️</span>
                    <h4 className="text-sm font-medium">Double Bed</h4>
                  </div>
                  <div className="mb-3 flex items-center gap-4">
                    <span className="text-muted-foreground">{values.roomDetails.doubleBedCount} rooms</span>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500 line-through">₹{values.roomDetails.doubleBedRentWithoutDiscount}</span>
                      <span className="font-medium text-green-600">₹{values.roomDetails.doubleBedRentWithDiscount}</span>
                    </div>
                  </div>
                  {values.roomDetails.doubleBedImages?.images && values.roomDetails.doubleBedImages.images.length > 0 && (
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
                      {values.roomDetails.doubleBedImages.images.map((image: File, index: number) => (
                        <div key={index} className="group relative">
                          <div
                            className={`relative h-20 w-full overflow-hidden rounded-lg border-2 ${
                              index === (values.roomDetails.doubleBedImages?.thumbnailIndex ?? 0) ? 'border-primary' : 'border-gray-200'
                            }`}
                          >
                            <Image src={URL.createObjectURL(image)} alt={`Double bed image ${index + 1}`} fill className="object-cover" />
                            {index === (values.roomDetails.doubleBedImages?.thumbnailIndex ?? 0) && (
                              <div className="absolute right-1 top-1 rounded bg-primary px-1 py-0.5 text-xs text-white">Thumbnail</div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Balcony */}
              {values.roomDetails.propertyRoomTypes?.includes('BALCONY') && (
                <div className="rounded-lg border p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <span className="text-2xl">🏠</span>
                    <h4 className="text-sm font-medium">Balcony</h4>
                  </div>
                  <div className="mb-3 flex items-center gap-4">
                    <span className="text-muted-foreground">{values.roomDetails.balconyCount} rooms</span>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500 line-through">₹{values.roomDetails.balconyRentWithoutDiscount}</span>
                      <span className="font-medium text-green-600">₹{values.roomDetails.balconyRentWithDiscount}</span>
                    </div>
                  </div>
                  {values.roomDetails.balconyImages?.images && values.roomDetails.balconyImages.images.length > 0 && (
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
                      {values.roomDetails.balconyImages.images.map((image: File, index: number) => (
                        <div key={index} className="group relative">
                          <div
                            className={`relative h-20 w-full overflow-hidden rounded-lg border-2 ${
                              index === (values.roomDetails.balconyImages?.thumbnailIndex ?? 0) ? 'border-primary' : 'border-gray-200'
                            }`}
                          >
                            <Image src={URL.createObjectURL(image)} alt={`Balcony image ${index + 1}`} fill className="object-cover" />
                            {index === (values.roomDetails.balconyImages?.thumbnailIndex ?? 0) && (
                              <div className="absolute right-1 top-1 rounded bg-primary px-1 py-0.5 text-xs text-white">Thumbnail</div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Nearby Places */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Nearby Places</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {values.nearbyPlaces.nearbyPlaces?.map((place: any, index: number) => (
              <div key={index} className="flex justify-between">
                <span className="text-muted-foreground">{place.name}:</span>
                <span>{formatDistance(place.distance, place.unit)}</span>
              </div>
            )) || <span className="text-muted-foreground">No nearby places added</span>}
          </CardContent>
        </Card>

        {/* Property Images */}
        {/* <Card>
          <CardHeader>
            <CardTitle className="text-lg">Property Images</CardTitle>
          </CardHeader>
          <CardContent>
            {values.propertyImages.images && values.propertyImages.images.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {values.propertyImages.images.map((image: File, index: number) => (
                  <div key={index} className="relative group">
                    <div className={`relative h-24 w-full overflow-hidden rounded-lg border-2 ${
                      index === values.propertyImages.thumbnailIndex ? 'border-primary' : 'border-gray-200'
                    }`}>
                      <Image 
                        src={URL.createObjectURL(image)} 
                        alt={`Property image ${index + 1}`} 
                        fill 
                        className="object-cover" 
                      />
                      {index === values.propertyImages.thumbnailIndex && (
                        <div className="absolute top-1 right-1 bg-primary text-white text-xs px-1 py-0.5 rounded">
                          Thumbnail
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <span className="text-muted-foreground">No property images uploaded</span>
            )}
          </CardContent>
        </Card> */}

        {/* Room Images */}
      </div>

      <div className="flex justify-between">
        <Button type="button" variant="outline" onClick={onBack} className="flex items-center">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Go Back
        </Button>
        <Button type="button" onClick={() => onSubmit(values)} disabled={isSubmitting} className="flex items-center">
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creating Property...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Create Property
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
