'use client';
import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

import { Form } from '@/components/ui/form';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { useCreateProperty } from '@/api/property-query';
import { UserPlus, HomeIcon, ImageIcon, BedDouble, MapPin, Settings } from 'lucide-react';

import { useRouter } from 'next/navigation';
import OwnerInfoTab from '../tabs/owner-info-tab';
import PropertyBasicInfoTab from '../tabs/property-basic-info-tab';
import AmenitiesTab from '../tabs/amenities-tab';
import PropertyImagesTab from '../tabs/property-images-tab';
import RoomDetailsTab from '../tabs/room-details-tab';
import NearbyPlacesTab from '../tabs/nearby-places-tab';
import FinalReviewTab from '../tabs/final-review-tab';
// Import tab components

// Define the comprehensive schema
const propertyOwnerSchema = z.object({
  firstName: z.string().min(1, 'First name is required.'),
  lastName: z.string(),
  phone: z
    .string()
    .min(1, 'Phone number is required')
    .refine((value) => {
      // Remove all non-digit characters
      const cleaned = value.replace(/\D/g, '');
      // Check if it's a valid 10-digit mobile number starting with 6,7,8,9
      return /^[6-9]\d{9}$/.test(cleaned);
    }, 'Enter a valid 10-digit mobile number starting with 6, 7, 8, or 9'),
  address: z.string(),
  city: z.string().min(1, 'City is required'),
  area: z.string().min(1, 'Area is required'),
  // state: z.string().optional(),
  // country: z.string().min(1, 'Country is required.'),
  zipCode: z.string().min(1, 'Zip code is required.'),
  email: z.string().min(1, 'Email is required.').email(),
  password: z.string().min(8, 'Password is required.'),
  adhar: z.any().refine((val) => val !== null && val !== undefined, {
    message: 'Aadhaar card is required'
  }),
  pan: z.any().refine((val) => val !== null && val !== undefined, {
    message: 'PAN card is required'
  }),
  clientImg: z.any().refine((val) => val !== null && val !== undefined, {
    message: 'Profile image is required'
  }),
  ifsc: z.string().optional(),
  accountNo: z.string().optional(),
  bankName: z.string().optional(),
  branchName: z.string().optional()
});

const propertyBasicInfoSchema = z.object({
  name: z.string().min(1, 'Property name is required'),
  address: z.string().min(1, 'Address is required'),
  description: z.string().min(1, 'Description is required'),
  // region: z.string().min(1, 'Region is required'),
  city: z.string().min(1, 'City is required'),
  area: z.string().min(1, 'Area is required'),
  // country: z.string().min(1, 'Country is required'),
  zipCode: z.string().min(1, 'Zip code is required'),
  size: z.string().min(1, 'Property size is required'),
  type: z.string().min(1, 'Property type is required'),
  gender: z.string().min(1, 'Property gender is required'),
  numberOfRooms: z.string().min(1, 'Number of rooms is required'),
  furnishing: z.string().min(1, 'Furnishing is required'),
  legalDocumentAvailability: z.string().min(1, 'Legal document availability is required'),
  latitude: z.string().min(1, 'Latitude is required'),
  longitude: z.string().min(1, 'Longitude is required'),
  pricePerWithoutDiscount: z.string().min(1, 'Price per without discount is required'),
  pricePerWithDiscount: z.string().min(1, 'Price per with discount is required')
});

const amenitiesSchema = z.object({
  amenities: z.array(z.string()).min(1, 'Please select at least one facility') // Store only IDs
});

const propertyImagesSchema = z.object({
  images: z.array(z.any()).min(3, 'Please upload at least 3 images').max(15, 'Maximum 15 images allowed'),
  thumbnailIndex: z.number()
});

const roomDetailsSchema = z
  .object({
    propertyRoomTypes: z.array(z.enum(['SINGLE_BED', 'DOUBLE_BED', 'BALCONY'])).optional(),
    singleBedCount: z.number().min(1, 'Please enter the number of single bed rooms').default(0),
    doubleBedCount: z.number().min(1, 'Please enter the number of double bed rooms').default(0),
    balconyCount: z.number().min(1, 'Please enter the number of balcony rooms').default(0),
    singleBedRentWithDiscount: z.number().min(1, 'Please enter rent with discount for single bed').default(0),
    singleBedRentWithoutDiscount: z.number().min(1, 'Please enter rent without discount for single bed').default(0),
    doubleBedRentWithDiscount: z.number().min(1, 'Please enter rent with discount for double bed').default(0),
    doubleBedRentWithoutDiscount: z.number().min(1, 'Please enter rent without discount for double bed').default(0),
    balconyRentWithDiscount: z.number().min(1, 'Please enter rent with discount for balcony').default(0),
    balconyRentWithoutDiscount: z.number().min(1, 'Please enter rent without discount for balcony').default(0),
    singleBedImages: z
      .object({
        images: z.array(z.any()).optional(),
        thumbnailIndex: z.number()
      })
      .optional(),
    doubleBedImages: z
      .object({
        images: z.array(z.any()).optional(),
        thumbnailIndex: z.number()
      })
      .optional(),
    balconyImages: z
      .object({
        images: z.array(z.any()).optional(),
        thumbnailIndex: z.number()
      })
      .optional()
  })
  .refine((data) => {
    // Validate that if a room type is selected, its count and rent fields are filled
    const roomTypes = data.propertyRoomTypes || [];

    if (roomTypes.includes('SINGLE_BED')) {
      if (!data.singleBedCount || data.singleBedCount < 1) return false;
      if (!data.singleBedRentWithDiscount || data.singleBedRentWithDiscount < 1) return false;
      if (!data.singleBedRentWithoutDiscount || data.singleBedRentWithoutDiscount < 1) return false;

      // Validate rent logic only if both values are valid
      if (data.singleBedRentWithDiscount >= 1 && data.singleBedRentWithoutDiscount >= 1) {
        if (data.singleBedRentWithDiscount > data.singleBedRentWithoutDiscount) return false;
      }
    }

    if (roomTypes.includes('DOUBLE_BED')) {
      if (!data.doubleBedCount || data.doubleBedCount < 1) return false;
      if (!data.doubleBedRentWithDiscount || data.doubleBedRentWithDiscount < 1) return false;
      if (!data.doubleBedRentWithoutDiscount || data.doubleBedRentWithoutDiscount < 1) return false;

      // Validate rent logic only if both values are valid
      if (data.doubleBedRentWithDiscount >= 1 && data.doubleBedRentWithoutDiscount >= 1) {
        if (data.doubleBedRentWithDiscount > data.doubleBedRentWithoutDiscount) return false;
      }
    }

    if (roomTypes.includes('BALCONY')) {
      if (!data.balconyCount || data.balconyCount < 1) return false;
      if (!data.balconyRentWithDiscount || data.balconyRentWithDiscount < 1) return false;
      if (!data.balconyRentWithoutDiscount || data.balconyRentWithoutDiscount < 1) return false;

      // Validate rent logic only if both values are valid
      if (data.balconyRentWithDiscount >= 1 && data.balconyRentWithoutDiscount >= 1) {
        if (data.balconyRentWithDiscount > data.balconyRentWithoutDiscount) return false;
      }
    }

    return true;
  });

const nearbyPlacesSchema = z.object({
  nearbyPlaces: z
    .array(
      z.object({
        name: z.string().min(1, 'Place name is required'),
        distance: z.number().min(0.1, 'Distance must be at least 0.1'),
        unit: z.enum(['meters', 'kilometers'])
      })
    )
    .min(2, 'Please add at least 2 nearby places')
    .max(10, 'Maximum 10 nearby places allowed')
});

// Combined schema
const combinedSchema = z.object({
  propertyOwner: propertyOwnerSchema,
  propertyBasicInfo: propertyBasicInfoSchema,
  amenities: amenitiesSchema,
  propertyImages: propertyImagesSchema,
  roomDetails: roomDetailsSchema,
  nearbyPlaces: nearbyPlacesSchema
});

export type CombinedFormType = z.infer<typeof combinedSchema>;

const tabs = [
  { id: 1, name: 'Owner Info', icon: UserPlus, component: OwnerInfoTab },
  { id: 2, name: 'Basic Info', icon: HomeIcon, component: PropertyBasicInfoTab },
  { id: 3, name: 'Amenities', icon: Settings, component: AmenitiesTab },
  { id: 4, name: 'Property Images', icon: ImageIcon, component: PropertyImagesTab },
  { id: 5, name: 'Room Details', icon: BedDouble, component: RoomDetailsTab },
  { id: 6, name: 'Nearby Places', icon: MapPin, component: NearbyPlacesTab }
];

export default function TabbedPropertyForm({ onStepChange }: { onStepChange?: (step: number) => void }) {
  const [currentTab, setCurrentTab] = React.useState(1);
  const [completedTabs, setCompletedTabs] = React.useState<Set<number>>(new Set());
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [showReview, setShowReview] = React.useState(false);
  const queryClient = useQueryClient();
  const { mutate: createProperty } = useCreateProperty();
  const router = useRouter();

  // Update parent component when currentTab changes
  React.useEffect(() => {
    onStepChange?.(currentTab);
  }, [currentTab, onStepChange]);

  // Create form with combined schema
  const form = useForm<CombinedFormType>({
    resolver: zodResolver(combinedSchema),
    defaultValues: {
      propertyOwner: {
        firstName: '',
        lastName: '',
        phone: '',
        address: '',
        city: undefined,
        area: undefined,
        // state: '',
        // country: 'india',
        zipCode: '',
        email: '',
        password: '',
        clientImg: null,
        ifsc: '',
        accountNo: '',
        bankName: '',
        branchName: ''
      },
      propertyBasicInfo: {
        name: '',
        address: '',
        description: '',
        // region: '',
        area: undefined,
        size: '',
        type: '',
        gender: '',
        numberOfRooms: '',
        furnishing: '',
        legalDocumentAvailability: '',
        zipCode: '',
        city: undefined,
        // country: 'india',
        latitude: '',
        longitude: '',
        pricePerWithoutDiscount: '',
        pricePerWithDiscount: ''
      },
      amenities: {
        amenities: []
      },
      propertyImages: {
        images: [],
        thumbnailIndex: 0
      },
      roomDetails: {
        propertyRoomTypes: [],
        singleBedCount: 0,
        doubleBedCount: 0,
        balconyCount: 0,
        singleBedRentWithDiscount: 0,
        singleBedRentWithoutDiscount: 0,
        doubleBedRentWithDiscount: 0,
        doubleBedRentWithoutDiscount: 0,
        balconyRentWithDiscount: 0,
        balconyRentWithoutDiscount: 0,
        singleBedImages: {
          images: [],
          thumbnailIndex: 0
        },
        doubleBedImages: {
          images: [],
          thumbnailIndex: 0
        },
        balconyImages: {
          images: [],
          thumbnailIndex: 0
        }
      },
      nearbyPlaces: {
        nearbyPlaces: []
      }
    },
    mode: 'onChange'
  });

  const validateCurrentTab = async () => {
    const currentValues = form.getValues();

    // Basic tab validation
    const tabValidations = [
      () => form.trigger('propertyOwner'),
      () => form.trigger('propertyBasicInfo'),
      () => form.trigger('amenities'),
      () => form.trigger('propertyImages'),
      async () => {
        // For room details, validate based on selected room types
        const roomTypes = currentValues.roomDetails?.propertyRoomTypes || [];
        const errors: any = {};

        // Validate that at least one room type is selected
        if (roomTypes.length === 0) {
          form.setError('roomDetails.propertyRoomTypes', {
            message: 'Please select at least one room type',
            type: 'too_small'
          });
          return false;
        }

        if (roomTypes.includes('SINGLE_BED')) {
          // Check count and rent fields
          if (!currentValues.roomDetails?.singleBedCount || currentValues.roomDetails.singleBedCount < 1) {
            errors.singleBedCount = { message: 'Please enter the number of single bed rooms', type: 'too_small' };
          }
          if (!currentValues.roomDetails?.singleBedRentWithDiscount || currentValues.roomDetails.singleBedRentWithDiscount < 1) {
            errors.singleBedRentWithDiscount = { message: 'Please enter rent with discount for single bed', type: 'too_small' };
          }
          if (!currentValues.roomDetails?.singleBedRentWithoutDiscount || currentValues.roomDetails.singleBedRentWithoutDiscount < 1) {
            errors.singleBedRentWithoutDiscount = { message: 'Please enter rent without discount for single bed', type: 'too_small' };
          }

          // Validate that rent with discount is less than or equal to rent without discount
          if (currentValues.roomDetails?.singleBedRentWithDiscount >= 1 && currentValues.roomDetails?.singleBedRentWithoutDiscount >= 1) {
            if (currentValues.roomDetails.singleBedRentWithDiscount > currentValues.roomDetails.singleBedRentWithoutDiscount) {
              errors.singleBedRentWithDiscount = { message: 'Rent with discount cannot be greater than rent without discount', type: 'custom' };
            }
          }

          // Check images
          const singleBedImages = currentValues.roomDetails?.singleBedImages?.images;
          if (!singleBedImages || singleBedImages.length < 3) {
            errors.singleBedImages = { images: { message: 'Please upload at least 3 images for single bed', type: 'too_small' } };
          }
          if (singleBedImages && singleBedImages.length > 10) {
            errors.singleBedImages = { images: { message: 'Maximum 10 images allowed for single bed', type: 'too_big' } };
          }
        }

        if (roomTypes.includes('DOUBLE_BED')) {
          // Check count and rent fields
          if (!currentValues.roomDetails?.doubleBedCount || currentValues.roomDetails.doubleBedCount < 1) {
            errors.doubleBedCount = { message: 'Please enter the number of double bed rooms', type: 'too_small' };
          }
          if (!currentValues.roomDetails?.doubleBedRentWithDiscount || currentValues.roomDetails.doubleBedRentWithDiscount < 1) {
            errors.doubleBedRentWithDiscount = { message: 'Please enter rent with discount for double bed', type: 'too_small' };
          }
          if (!currentValues.roomDetails?.doubleBedRentWithoutDiscount || currentValues.roomDetails.doubleBedRentWithoutDiscount < 1) {
            errors.doubleBedRentWithoutDiscount = { message: 'Please enter rent without discount for double bed', type: 'too_small' };
          }

          // Validate that rent with discount is less than or equal to rent without discount
          if (currentValues.roomDetails?.doubleBedRentWithDiscount >= 1 && currentValues.roomDetails?.doubleBedRentWithoutDiscount >= 1) {
            if (currentValues.roomDetails.doubleBedRentWithDiscount > currentValues.roomDetails.doubleBedRentWithoutDiscount) {
              errors.doubleBedRentWithDiscount = { message: 'Rent with discount cannot be greater than rent without discount', type: 'custom' };
            }
          }

          // Check images
          const doubleBedImages = currentValues.roomDetails?.doubleBedImages?.images;
          if (!doubleBedImages || doubleBedImages.length < 3) {
            errors.doubleBedImages = { images: { message: 'Please upload at least 3 images for double bed', type: 'too_small' } };
          }
          if (doubleBedImages && doubleBedImages.length > 10) {
            errors.doubleBedImages = { images: { message: 'Maximum 10 images allowed for double bed', type: 'too_big' } };
          }
        }

        if (roomTypes.includes('BALCONY')) {
          // Check count and rent fields
          if (!currentValues.roomDetails?.balconyCount || currentValues.roomDetails.balconyCount < 1) {
            errors.balconyCount = { message: 'Please enter the number of balcony rooms', type: 'too_small' };
          }
          if (!currentValues.roomDetails?.balconyRentWithDiscount || currentValues.roomDetails.balconyRentWithDiscount < 1) {
            errors.balconyRentWithDiscount = { message: 'Please enter rent with discount for balcony', type: 'too_small' };
          }
          if (!currentValues.roomDetails?.balconyRentWithoutDiscount || currentValues.roomDetails.balconyRentWithoutDiscount < 1) {
            errors.balconyRentWithoutDiscount = { message: 'Please enter rent without discount for balcony', type: 'too_small' };
          }

          // Validate that rent with discount is less than or equal to rent without discount
          if (currentValues.roomDetails?.balconyRentWithDiscount >= 1 && currentValues.roomDetails?.balconyRentWithoutDiscount >= 1) {
            if (currentValues.roomDetails.balconyRentWithDiscount > currentValues.roomDetails.balconyRentWithoutDiscount) {
              errors.balconyRentWithDiscount = { message: 'Rent with discount cannot be greater than rent without discount', type: 'custom' };
            }
          }

          // Check images
          const balconyImages = currentValues.roomDetails?.balconyImages?.images;
          if (!balconyImages || balconyImages.length < 3) {
            errors.balconyImages = { images: { message: 'Please upload at least 3 images for balcony', type: 'too_small' } };
          }
          if (balconyImages && balconyImages.length > 10) {
            errors.balconyImages = { images: { message: 'Maximum 10 images allowed for balcony', type: 'too_big' } };
          }
        }

        if (Object.keys(errors).length > 0) {
          form.setError('roomDetails', errors);
          return false;
        }

        return true;
      },
      async () => {
        // For nearby places, validate that at least 2 places are added and max 10
        const nearbyPlaces = currentValues.nearbyPlaces?.nearbyPlaces || [];

        // Check count
        if (nearbyPlaces.length < 2) {
          form.setError('nearbyPlaces.nearbyPlaces', { message: 'Please add at least 2 nearby places', type: 'too_small' });
          return false;
        }
        if (nearbyPlaces.length > 10) {
          form.setError('nearbyPlaces.nearbyPlaces', { message: 'Maximum 10 nearby places allowed', type: 'too_big' });
          return false;
        }

        // Check that each place has required fields
        for (let i = 0; i < nearbyPlaces.length; i++) {
          const place = nearbyPlaces[i];
          if (!place.name || place.name.trim() === '') {
            form.setError(`nearbyPlaces.nearbyPlaces.${i}.name`, {
              message: 'Place name is required',
              type: 'required'
            });
            return false;
          }
          if (!place.distance || place.distance <= 0) {
            form.setError(`nearbyPlaces.nearbyPlaces.${i}.distance`, {
              message: 'Distance must be greater than 0',
              type: 'too_small'
            });
            return false;
          }
        }

        return true;
      }
    ];

    const result = await tabValidations[currentTab - 1]();
    return result;
  };

  const handleNextTab = async () => {
    const isValid = await validateCurrentTab();
    if (isValid) {
      setCompletedTabs((prev) => new Set(Array.from(prev).concat([currentTab])));
      if (currentTab < tabs.length) {
        setCurrentTab(currentTab + 1);
      } else {
        setShowReview(true);
      }
    } else {
      // Show specific error messages based on current tab
      const errors = form.formState.errors;
      let errorMessage = '';

      switch (currentTab) {
        case 1: // Owner Info
          // Check for required images first
          const currentValues = form.getValues();
          if (!currentValues.propertyOwner.clientImg) {
            errorMessage = 'Please upload a profile image';
          } else if (!currentValues.propertyOwner.adhar) {
            errorMessage = 'Please upload an Aadhar image';
          } else if (!currentValues.propertyOwner.pan) {
            errorMessage = 'Please upload a PAN image';
          } else if (errors.propertyOwner) {
            const ownerErrors = errors.propertyOwner as any;
            if (ownerErrors.firstName) errorMessage = ownerErrors.firstName.message;
            else if (ownerErrors.phone) errorMessage = ownerErrors.phone.message;
            else if (ownerErrors.email) errorMessage = ownerErrors.email.message;
            else if (ownerErrors.city) errorMessage = ownerErrors.city.message;
            else if (ownerErrors.area) errorMessage = ownerErrors.area.message;
            // else if (ownerErrors.state) errorMessage = ownerErrors.state.message;
            // else if (ownerErrors.country) errorMessage = ownerErrors.country.message;
            else if (ownerErrors.zipCode) errorMessage = ownerErrors.zipCode.message;
            else if (ownerErrors.password) errorMessage = ownerErrors.password.message;
            else if (ownerErrors.clientImg) errorMessage = ownerErrors.clientImg.message;
            else if (ownerErrors.adhar) errorMessage = ownerErrors.adhar.message;
            else if (ownerErrors.pan) errorMessage = ownerErrors.pan.message;
          }
          break;
        case 2: // Basic Info
          if (errors.propertyBasicInfo) {
            const basicErrors = errors.propertyBasicInfo as any;
            if (basicErrors.name) errorMessage = basicErrors.name.message;
            else if (basicErrors.address) errorMessage = basicErrors.address.message;
            else if (basicErrors.description) errorMessage = basicErrors.description.message;
            // else if (basicErrors.region) errorMessage = basicErrors.region.message;
            else if (basicErrors.city) errorMessage = basicErrors.city.message;
            else if (basicErrors.area) errorMessage = basicErrors.area.message;
            // else if (basicErrors.country) errorMessage = basicErrors.country.message;
            else if (basicErrors.zipCode) errorMessage = basicErrors.zipCode.message;
            else if (basicErrors.size) errorMessage = basicErrors.size.message;
            else if (basicErrors.type) errorMessage = basicErrors.type.message;
            else if (basicErrors.gender) errorMessage = basicErrors.gender.message;
            else if (basicErrors.numberOfRooms) errorMessage = basicErrors.numberOfRooms.message;
            else if (basicErrors.furnishing) errorMessage = basicErrors.furnishing.message;
            else if (basicErrors.legalDocumentAvailability) errorMessage = basicErrors.legalDocumentAvailability.message;
            else if (basicErrors.pricePerWithoutDiscount) errorMessage = basicErrors.pricePerWithoutDiscount.message;
            else if (basicErrors.pricePerWithDiscount) errorMessage = basicErrors.pricePerWithDiscount.message;
          }
          break;
        case 3: // Amenities
          if (errors.amenities) {
            const amenitiesErrors = errors.amenities as any;
            if (amenitiesErrors.amenities) errorMessage = amenitiesErrors.amenities.message;
          }
          break;
        case 4: // Property Images
          if (errors.propertyImages) {
            const imagesErrors = errors.propertyImages as any;
            if (imagesErrors.images) errorMessage = imagesErrors.images.message;
          }
          break;
        case 5: // Room Details
          if (errors.roomDetails) {
            const roomErrors = errors.roomDetails as any;
            if (roomErrors.singleBedCount) errorMessage = roomErrors.singleBedCount.message;
            else if (roomErrors.singleBedRentWithDiscount) errorMessage = roomErrors.singleBedRentWithDiscount.message;
            else if (roomErrors.singleBedRentWithoutDiscount) errorMessage = roomErrors.singleBedRentWithoutDiscount.message;
            else if (roomErrors.doubleBedCount) errorMessage = roomErrors.doubleBedCount.message;
            else if (roomErrors.doubleBedRentWithDiscount) errorMessage = roomErrors.doubleBedRentWithDiscount.message;
            else if (roomErrors.doubleBedRentWithoutDiscount) errorMessage = roomErrors.doubleBedRentWithoutDiscount.message;
            else if (roomErrors.balconyCount) errorMessage = roomErrors.balconyCount.message;
            else if (roomErrors.balconyRentWithDiscount) errorMessage = roomErrors.balconyRentWithDiscount.message;
            else if (roomErrors.balconyRentWithoutDiscount) errorMessage = roomErrors.balconyRentWithoutDiscount.message;
            else if (roomErrors.singleBedImages?.images) errorMessage = roomErrors.singleBedImages.images.message;
            else if (roomErrors.doubleBedImages?.images) errorMessage = roomErrors.doubleBedImages.images.message;
            else if (roomErrors.balconyImages?.images) errorMessage = roomErrors.balconyImages.images.message;
            else if (roomErrors.propertyRoomTypes) errorMessage = roomErrors.propertyRoomTypes.message;
          }
          break;
        case 6: // Nearby Places
          if (errors.nearbyPlaces) {
            const nearbyErrors = errors.nearbyPlaces as any;
            if (nearbyErrors.nearbyPlaces) {
              errorMessage = nearbyErrors.nearbyPlaces.message;
            } else {
              // Check for individual place errors
              const currentValues = form.getValues();
              const nearbyPlaces = currentValues.nearbyPlaces?.nearbyPlaces || [];

              for (let i = 0; i < nearbyPlaces.length; i++) {
                if (nearbyErrors[`nearbyPlaces.${i}.name`]) {
                  errorMessage = `Place ${i + 1}: ${nearbyErrors[`nearbyPlaces.${i}.name`].message}`;
                  break;
                }
                if (nearbyErrors[`nearbyPlaces.${i}.distance`]) {
                  errorMessage = `Place ${i + 1}: ${nearbyErrors[`nearbyPlaces.${i}.distance`].message}`;
                  break;
                }
              }
            }
          }
          break;
      }

      if (!errorMessage) {
        errorMessage = 'Please complete all required fields before proceeding';
      }

      toast.error(errorMessage, {
        position: 'top-right'
      });
    }
  };

  const handlePreviousTab = () => {
    if (currentTab > 1) {
      setCurrentTab(currentTab - 1);
    }
  };

  const onSubmit = (values: CombinedFormType) => {
    // Validate image counts match room counts
    const roomTypesForValidation = values.roomDetails?.propertyRoomTypes || [];

    if (roomTypesForValidation.includes('SINGLE_BED')) {
      const singleBedImageCount = values.roomDetails?.singleBedImages?.images?.length || 0;
      const singleBedRoomCount = values.roomDetails?.singleBedCount || 0;
    }

    if (roomTypesForValidation.includes('DOUBLE_BED')) {
      const doubleBedImageCount = values.roomDetails?.doubleBedImages?.images?.length || 0;
      const doubleBedRoomCount = values.roomDetails?.doubleBedCount || 0;
    }

    if (roomTypesForValidation.includes('BALCONY')) {
      const balconyImageCount = values.roomDetails?.balconyImages?.images?.length || 0;
      const balconyRoomCount = values.roomDetails?.balconyCount || 0;
    }

    if (!values.propertyOwner.clientImg) {
      toast.error('Please upload a profile image', {
        position: 'top-right'
      });
      return;
    }
    if (!values.propertyOwner.adhar) {
      toast.error('Please upload an adhar image', {
        position: 'top-right'
      });
      return;
    }
    if (!values.propertyOwner.pan) {
      toast.error('Please upload a pan image', {
        position: 'top-right'
      });
      return;
    }

    // Validate room images based on selected room types
    if (roomTypesForValidation.includes('SINGLE_BED')) {
      // Validate count and rent
      if (!values.roomDetails?.singleBedCount || values.roomDetails.singleBedCount < 1) {
        toast.error('Please enter the number of single bed rooms', {
          position: 'top-right'
        });
        return;
      }
      if (!values.roomDetails?.singleBedRentWithDiscount || values.roomDetails.singleBedRentWithDiscount < 1) {
        toast.error('Please enter rent with discount for single bed', {
          position: 'top-right'
        });
        return;
      }
      if (!values.roomDetails?.singleBedRentWithoutDiscount || values.roomDetails.singleBedRentWithoutDiscount < 1) {
        toast.error('Please enter rent without discount for single bed', {
          position: 'top-right'
        });
        return;
      }

      // Validate images
      const singleBedImages = values.roomDetails?.singleBedImages?.images;
      if (!singleBedImages || singleBedImages.length < 3) {
        toast.error('Please upload at least 3 images for single bed room', {
          position: 'top-right'
        });
        return;
      }
    }

    if (roomTypesForValidation.includes('DOUBLE_BED')) {
      // Validate count and rent
      if (!values.roomDetails?.doubleBedCount || values.roomDetails.doubleBedCount < 1) {
        toast.error('Please enter the number of double bed rooms', {
          position: 'top-right'
        });
        return;
      }
      if (!values.roomDetails?.doubleBedRentWithDiscount || values.roomDetails.doubleBedRentWithDiscount < 1) {
        toast.error('Please enter rent with discount for double bed', {
          position: 'top-right'
        });
        return;
      }
      if (!values.roomDetails?.doubleBedRentWithoutDiscount || values.roomDetails.doubleBedRentWithoutDiscount < 1) {
        toast.error('Please enter rent without discount for double bed', {
          position: 'top-right'
        });
        return;
      }

      // Validate images
      const doubleBedImages = values.roomDetails?.doubleBedImages?.images;
      if (!doubleBedImages || doubleBedImages.length < 3) {
        toast.error('Please upload at least 3 images for double bed room', {
          position: 'top-right'
        });
        return;
      }
    }

    if (roomTypesForValidation.includes('BALCONY')) {
      // Validate count and rent
      if (!values.roomDetails?.balconyCount || values.roomDetails.balconyCount < 1) {
        toast.error('Please enter the number of balcony rooms', {
          position: 'top-right'
        });
        return;
      }
      if (!values.roomDetails?.balconyRentWithDiscount || values.roomDetails.balconyRentWithDiscount < 1) {
        toast.error('Please enter rent with discount for balcony', {
          position: 'top-right'
        });
        return;
      }
      if (!values.roomDetails?.balconyRentWithoutDiscount || values.roomDetails.balconyRentWithoutDiscount < 1) {
        toast.error('Please enter rent without discount for balcony', {
          position: 'top-right'
        });
        return;
      }

      // Validate images
      const balconyImages = values.roomDetails?.balconyImages?.images;
      if (!balconyImages || balconyImages.length < 3) {
        toast.error('Please upload at least 3 images for balcony room', {
          position: 'top-right'
        });
        return;
      }
    }

    // Validate nearby places
    const nearbyPlaces = values.nearbyPlaces?.nearbyPlaces || [];
    if (nearbyPlaces.length < 2) {
      toast.error('Please add at least 2 nearby places', {
        position: 'top-right'
      });
      return;
    }
    if (nearbyPlaces.length > 10) {
      toast.error('Maximum 10 nearby places allowed', {
        position: 'top-right'
      });
      return;
    }

    setIsSubmitting(true);

    const formData = new FormData();

    // Add property owner data
    const { adhar, pan, clientImg, ...ownerRest } = values.propertyOwner;

    // Add property data
    const { images, ...propertyImagesRest } = values.propertyImages;
    const { singleBedImages, doubleBedImages, balconyImages, ...roomDetailsRest } = values.roomDetails;

    // Set the new property owner in the property data
    const combinedData = {
      ownerDetails: ownerRest,
      propertyDetails: {
        ...values.propertyBasicInfo,
        ...values.amenities,
        ...propertyImagesRest,
        ...roomDetailsRest,
        ...values.nearbyPlaces,
        // Add the thumbnailIndex to propertyDetails
        thumbnailIndex: values.propertyImages.thumbnailIndex,
        // Add property images array with metadata
        images:
          values.propertyImages.images?.map((file: File) => ({
            name: file.name,
            size: file.size,
            type: file.type,
            lastModified: file.lastModified
          })) || [],
        // Add room images with their thumbnail indices
        singleBedImages: {
          images:
            singleBedImages?.images?.map((file: File) => ({
              name: file.name,
              size: file.size,
              type: file.type,
              lastModified: file.lastModified
            })) || [],
          thumbnailIndex: singleBedImages?.thumbnailIndex || 0
        },
        doubleBedImages: {
          images:
            doubleBedImages?.images?.map((file: File) => ({
              name: file.name,
              size: file.size,
              type: file.type,
              lastModified: file.lastModified
            })) || [],
          thumbnailIndex: doubleBedImages?.thumbnailIndex || 0
        },
        balconyImages: {
          images:
            balconyImages?.images?.map((file: File) => ({
              name: file.name,
              size: file.size,
              type: file.type,
              lastModified: file.lastModified
            })) || [],
          thumbnailIndex: balconyImages?.thumbnailIndex || 0
        }
      }
    };

    formData.append('data', JSON.stringify(combinedData));

    // Add property owner files
    if (pan) formData.append('panCard', pan);
    if (adhar) formData.append('adhar', adhar);
    if (clientImg) formData.append('profileImg', clientImg);

    // Add all property images
    images.forEach((file: File) => {
      formData.append('images', file);
    });

    // Add room-specific images
    if (singleBedImages?.images) {
      singleBedImages.images.forEach((file: File) => {
        formData.append('singleBedImages', file);
      });
    }
    if (doubleBedImages?.images) {
      doubleBedImages.images.forEach((file: File) => {
        formData.append('doubleBedImages', file);
      });
    }
    if (balconyImages?.images) {
      balconyImages.images.forEach((file: File) => {
        formData.append('balconyImages', file);
      });
    }

    createProperty(formData, {
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: ['property'] });
        queryClient.invalidateQueries({ queryKey: ['user', 'role'] });

        toast.success('Property and owner created successfully', {
          position: 'top-right'
        });

        form.reset();
        setCompletedTabs(new Set());
        setCurrentTab(1);
        setShowReview(false);
        setIsSubmitting(false);
        router.push(`/dashboard/properties/${data?.property?.id}/view`);
      },
      onError: (data: any) => {
        toast.error(data.response.data.message, {
          position: 'top-right'
        });
        setIsSubmitting(false);
      }
    });
  };

  if (showReview) {
    return <FinalReviewTab form={form} onSubmit={onSubmit} isSubmitting={isSubmitting} onBack={() => setShowReview(false)} />;
  }

  const CurrentTabComponent = tabs[currentTab - 1].component;

  return (
    <div className="flex h-full flex-col">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex h-full flex-col">
          {/* Tab Content */}
          <div className="flex-1">
            <CurrentTabComponent form={form} currentTab={currentTab} onNext={handleNextTab} onPrevious={handlePreviousTab} />
          </div>
        </form>
      </Form>
    </div>
  );
}
