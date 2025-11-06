'use client';

import { useGetProperty } from '@/api/property-query';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import PageContainer from '@/components/layout/page-container';

export default function PropertyViewPage() {
  const { propertyId } = useParams();
  const router = useRouter();
  const { data, isLoading, error } = useGetProperty(propertyId as string);

  const formatDistance = (distance: number, unit: string) => {
    if (unit === 'meters') {
      return distance >= 1000 ? `${(distance / 1000).toFixed(1)} km` : `${distance} m`;
    }
    return `${distance} km`;
  };

  if (isLoading) {
    return (
      <div className="flex h-60 items-center justify-center">
        <Loader2 className="mr-2 animate-spin" />
        <span>Loading property details...</span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex h-60 items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Property not found or error loading property details.</p>
          <Button onClick={() => router.back()} className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <PageContainer scrollable>
      <div className="space-y-6">
        {/* Header */}
        <div className="mb-6 flex items-center gap-4">
          <Button variant="ghost" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Properties
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{data.name}</h1>
            <p className="text-muted-foreground">{data.address}</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Main Image Gallery */}
          <Card>
            <CardContent className="p-6">
              <h3 className="mb-4 text-lg font-semibold">Property Images</h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="relative h-[400px] w-full overflow-hidden rounded-lg">
                  <Image src={data.thumbnail?.secureUrl || ''} alt={data.name} fill className="object-cover" />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {data.images?.slice(0, 6).map((image: any) => (
                    <div key={image.id} className="relative h-[120px] overflow-hidden rounded-lg">
                      <Image src={image.secureUrl} alt={data.name} fill className="object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Owner Information - Complete */}
          <Card>
            <CardContent className="p-6">
              <h3 className="mb-4 text-lg font-semibold">Owner Information</h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Owner Name:</span>
                    <span>
                      {data.owners?.firstName} {data.owners?.lastName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Owner Email:</span>
                    <span>{data.owners?.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Owner Phone:</span>
                    <span>{data.owners?.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Owner Pincode:</span>
                    <span>{data.owners?.zipCode || 'Not available'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Owner Address:</span>
                    <span className="text-right">{data.owners?.address || 'Not available'}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Owner Bank Name:</span>
                    <span>{data.owners?.bankName || 'Not available'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Owner Branch Name:</span>
                    <span>{data.owners?.branchName || 'Not available'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">IFSC Code:</span>
                    <span>{data.owners?.ifsc || 'Not available'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Account Number:</span>
                    <span>{data.owners?.accountNo || 'Not available'}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Property Information - Complete */}
          <Card>
            <CardContent className="p-6">
              <h3 className="mb-4 text-lg font-semibold">Property Information</h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Property Name:</span>
                    <span>{data.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Property Type:</span>
                    <span className="capitalize">{data.type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Gender Allowed:</span>
                    <span className="capitalize">{data.gender}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Furnishing:</span>
                    <span>{data.furnishing === 'FULLY_FURNISHED' ? 'Fully Furnished' : data.furnishing === 'SEMI_FURNISHED' ? 'Semi Furnished' : 'Unfurnished'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Number of Rooms:</span>
                    <span>{data.numberOfRooms}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Size:</span>
                    <span>{data.size}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Legal Documents:</span>
                    <span>{data.legalDocumentAvailability === 'YES' ? 'Yes' : 'No'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Status:</span>
                    <Badge variant={data.status === 'PENDING' ? 'secondary' : 'default'}>{data.status}</Badge>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">City:</span>
                    <span>{data.city?.name || 'Not selected'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Area:</span>
                    <span>{data.area?.name || 'Not selected'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">State:</span>
                    <span className="capitalize">{data.city?.state || 'Not available'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Country:</span>
                    <span className="capitalize">{data.country || 'India'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Zip Code:</span>
                    <span>{data.zipCode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Latitude:</span>
                    <span>{data.latitude || 'Not available'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Longitude:</span>
                    <span>{data.longitude || 'Not available'}</span>
                  </div>
                </div>
              </div>

              {/* Description */}
              {data.description && (
                <div className="mt-6 border-t pt-4">
                  <h4 className="mb-2 text-sm font-medium text-muted-foreground">Description</h4>
                  <div className="rounded-lg p-3 text-sm" dangerouslySetInnerHTML={{ __html: data.description }} />
                </div>
              )}

              {/* Pricing */}
              <div className="mt-6 border-t pt-4">
                <h4 className="mb-2 text-sm font-medium text-muted-foreground">Pricing</h4>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">Without Discount:</span>
                    <span className="text-gray-500 line-through">₹{data.pricePerWithoutDiscount}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">With Discount:</span>
                    <span className="font-medium text-green-600">₹{data.pricePerWithDiscount}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Amenities */}
          <Card>
            <CardContent className="p-6">
              <h3 className="mb-4 text-lg font-semibold">Amenities</h3>
              <div className="flex flex-wrap gap-2">
                {data?.amenities?.length > 0 ? (
                  data.amenities.map((amenity: any) => (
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
          {(data.singleBedCount > 0 || data.doubleBedCount > 0 || data.balconyCount > 0) && (
            <Card>
              <CardContent className="p-6">
                <h3 className="mb-4 text-lg font-semibold">Room Details & Images</h3>
                <div className="space-y-6">
                  {/* Single Bed */}
                  {data.singleBedCount > 0 && (
                    <div className="rounded-lg border p-4">
                      <div className="mb-3 flex items-center gap-2">
                        <span className="text-2xl">🛏️</span>
                        <h4 className="text-sm font-medium">Single Bed</h4>
                      </div>
                      <div className="mb-3 flex items-center gap-4">
                        <span className="text-muted-foreground">{data.singleBedCount} rooms</span>
                        <div className="flex items-center gap-2">
                          <span className="text-gray-500 line-through">₹{data.singleBedRentWithoutDiscount}</span>
                          <span className="font-medium text-green-600">₹{data.singleBedRentWithDiscount}</span>
                        </div>
                      </div>
                      {data.singleBedImages && data.singleBedImages.length > 0 && (
                        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
                          {data.singleBedImages.map((image: any, index: number) => (
                            <div key={index} className="group relative">
                              <div className={`relative h-20 w-full overflow-hidden rounded-lg border-2 ${index === (data.singleBedThumbnailIndex ?? 0) ? 'border-primary' : 'border-gray-200'}`}>
                                <Image src={image.secureUrl} alt={`Single bed image ${index + 1}`} fill className="object-cover" />
                                {index === (data.singleBedThumbnailIndex ?? 0) && <div className="absolute right-1 top-1 rounded bg-primary px-1 py-0.5 text-xs text-white">Thumbnail</div>}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Double Bed */}
                  {data.doubleBedCount > 0 && (
                    <div className="rounded-lg border p-4">
                      <div className="mb-3 flex items-center gap-2">
                        <span className="text-2xl">🛏️🛏️</span>
                        <h4 className="text-sm font-medium">Double Bed</h4>
                      </div>
                      <div className="mb-3 flex items-center gap-4">
                        <span className="text-muted-foreground">{data.doubleBedCount} rooms</span>
                        <div className="flex items-center gap-2">
                          <span className="text-gray-500 line-through">₹{data.doubleBedRentWithoutDiscount}</span>
                          <span className="font-medium text-green-600">₹{data.doubleBedRentWithDiscount}</span>
                        </div>
                      </div>
                      {data.doubleBedImages && data.doubleBedImages.length > 0 && (
                        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
                          {data.doubleBedImages.map((image: any, index: number) => (
                            <div key={index} className="group relative">
                              <div className={`relative h-20 w-full overflow-hidden rounded-lg border-2 ${index === (data.doubleBedThumbnailIndex ?? 0) ? 'border-primary' : 'border-gray-200'}`}>
                                <Image src={image.secureUrl} alt={`Double bed image ${index + 1}`} fill className="object-cover" />
                                {index === (data.doubleBedThumbnailIndex ?? 0) && <div className="absolute right-1 top-1 rounded bg-primary px-1 py-0.5 text-xs text-white">Thumbnail</div>}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Balcony */}
                  {data.balconyCount > 0 && (
                    <div className="rounded-lg border p-4">
                      <div className="mb-3 flex items-center gap-2">
                        <span className="text-2xl">🏠</span>
                        <h4 className="text-sm font-medium">Balcony</h4>
                      </div>
                      <div className="mb-3 flex items-center gap-4">
                        <span className="text-muted-foreground">{data.balconyCount} rooms</span>
                        <div className="flex items-center gap-2">
                          <span className="text-gray-500 line-through">₹{data.balconyRentWithoutDiscount}</span>
                          <span className="font-medium text-green-600">₹{data.balconyRentWithDiscount}</span>
                        </div>
                      </div>
                      {data.balconyImages && data.balconyImages.length > 0 && (
                        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
                          {data.balconyImages.map((image: any, index: number) => (
                            <div key={index} className="group relative">
                              <div className={`relative h-20 w-full overflow-hidden rounded-lg border-2 ${index === (data.balconyThumbnailIndex ?? 0) ? 'border-primary' : 'border-gray-200'}`}>
                                <Image src={image.secureUrl} alt={`Balcony image ${index + 1}`} fill className="object-cover" />
                                {index === (data.balconyThumbnailIndex ?? 0) && <div className="absolute right-1 top-1 rounded bg-primary px-1 py-0.5 text-xs text-white">Thumbnail</div>}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Nearby Places */}
          {data.nearbyPlaces && data.nearbyPlaces.length > 0 && (
            <Card>
              <CardContent className="p-6">
                <h3 className="mb-4 text-lg font-semibold">Nearby Places</h3>
                <div className="space-y-2">
                  {data.nearbyPlaces.map((place: any, index: number) => (
                    <div key={index} className="flex justify-between">
                      <span className="text-muted-foreground">{place.name}:</span>
                      <span>{formatDistance(place.distance, place.unit)}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Address */}
          <Card>
            <CardContent className="p-6">
              <h3 className="mb-4 text-lg font-semibold">Address</h3>
              <p className="whitespace-pre-line text-muted-foreground">{data.address}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
