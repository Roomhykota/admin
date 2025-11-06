'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2, User, Lock, Camera } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

import { profileUpdateSchema, type ProfileUpdateFormData } from '@/lib/form-schema';
import { useUpdateProfile, useGetProfile } from '@/api/user-query';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/userStore';

export default function ProfileUpdateForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { setUser } = useAuthStore((state) => state);

  const { data: profile, isLoading: profileLoading } = useGetProfile();
  const { mutate: updateProfile } = useUpdateProfile();

  const form = useForm<ProfileUpdateFormData>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      password: '',
      password_confirmation: ''
    }
  });

  useEffect(() => {
    if (profile) {
      form.reset({
        firstName: profile.firstName,
        lastName: profile.lastName,
        password: '',
        password_confirmation: ''
      });
    }
  }, [profile, form]);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please select a valid image file');
        return;
      }

      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }

      form.setValue('image', file);
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handlePasswordChange = (field: 'password' | 'password_confirmation') => {
    // Clear validation errors when user starts typing in password fields
    const passwordValue = form.getValues('password');
    const confirmValue = form.getValues('password_confirmation');

    if (!passwordValue && !confirmValue) {
      form.clearErrors(['password', 'password_confirmation']);
    }
  };

  const onSubmit = async (data: ProfileUpdateFormData) => {
    setIsLoading(true);
    try {
      // Client-side validation for image
      if (data.image && !(data.image instanceof File)) {
        toast.error('Please select a valid image file');
        setIsLoading(false);
        return;
      }

      const updateData: any = {};
      if (data.firstName !== profile?.firstName) updateData.firstName = data.firstName;
      if (data.lastName !== profile?.lastName) updateData.lastName = data.lastName;
      if (data.password && data.password.trim()) {
        updateData.password = data.password;
        updateData.password_confirmation = data.password_confirmation;
      }
      if (data.image) updateData.image = data.image;

      if (Object.keys(updateData).length > 0) {
        const formData = new FormData();

        if (updateData.firstName) formData.append('firstName', updateData.firstName);
        if (updateData.lastName) formData.append('lastName', updateData.lastName);
        if (updateData.password) formData.append('password', updateData.password);
        if (updateData.password_confirmation) formData.append('password_confirmation', updateData.password_confirmation);
        if (updateData.image) formData.append('image', updateData.image);

        updateProfile(formData, {
          onSuccess: (updatedProfile) => {
            setUser(updatedProfile);
            setImagePreview(null);
            // Clear password fields after successful update
            form.setValue('password', '');
            form.setValue('password_confirmation', '');
            form.clearErrors(['password', 'password_confirmation']);
            queryClient.invalidateQueries({ queryKey: ['user'] });
            toast.success('Profile updated successfully!');
          },
          onError: (error: any) => {
            const errorMessage = error?.response?.data?.message || 'Failed to update profile';
            toast.error(errorMessage);
          }
        });
      } else {
        toast.info('No changes to update');
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || 'Failed to update profile';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (profileLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-muted-foreground">Failed to load profile data</p>
      </div>
    );
  }

  return (
    <Card className="w-full max-w-2xl ">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          Profile Settings
        </CardTitle>
        <CardDescription>Update your profile information, including name, profile picture, and password.</CardDescription>
      </CardHeader>

      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Profile Image */}
            <div className="space-y-4">
              <Label>Profile Picture</Label>
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={imagePreview || profile.image?.secureUrl} alt={`${profile.firstName} ${profile.lastName}`} />
                  <AvatarFallback>
                    {profile.firstName.charAt(0)}
                    {profile.lastName?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => document.getElementById('image-upload')?.click()} disabled={isLoading}>
                    <Camera className="mr-2 h-4 w-4" />
                    Change Photo
                  </Button>
                  <p className="text-sm text-muted-foreground">JPG, PNG or GIF. Max size 5MB.</p>
                </div>
                <input id="image-upload" type="file" accept="image/*" className="hidden" onChange={handleImageChange} disabled={isLoading} />
              </div>
            </div>

            {/* Name Fields */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your first name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your last name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Email Display */}
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={profile.email} disabled className="bg-muted" />
              <p className="text-sm text-muted-foreground">Email address cannot be changed.</p>
            </div>

            {/* Password Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4" />
                <Label>Change Password</Label>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>New Password</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="Enter new password"
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            handlePasswordChange('password');
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password_confirmation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirm Password</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="Confirm new password"
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            handlePasswordChange('password_confirmation');
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <p className="text-sm text-muted-foreground">Leave password fields empty if you don&apos;t want to change your password.</p>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLoading ? 'Updating...' : 'Update Profile'}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
