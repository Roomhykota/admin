import * as z from 'zod';

export const profileSchema = z.object({
  firstname: z.string().min(3, { message: 'Product Name must be at least 3 characters' }),
  lastname: z.string().min(3, { message: 'Product Name must be at least 3 characters' }),
  email: z.string().email({ message: 'Product Name must be at least 3 characters' }),
  contactno: z.coerce.number(),
  country: z.string().min(1, { message: 'Please select a category' }),
  city: z.string().min(1, { message: 'Please select a category' }),
  // jobs array is for the dynamic fields
  jobs: z.array(
    z.object({
      jobcountry: z.string().min(1, { message: 'Please select a category' }),
      jobcity: z.string().min(1, { message: 'Please select a category' }),
      jobtitle: z.string().min(3, { message: 'Product Name must be at least 3 characters' }),
      employer: z.string().min(3, { message: 'Product Name must be at least 3 characters' }),
      startdate: z.string().refine((value) => /^\d{4}-\d{2}-\d{2}$/.test(value), {
        message: 'Start date should be in the format YYYY-MM-DD'
      }),
      enddate: z.string().refine((value) => /^\d{4}-\d{2}-\d{2}$/.test(value), {
        message: 'End date should be in the format YYYY-MM-DD'
      })
    })
  )
});

export type ProfileFormValues = z.infer<typeof profileSchema>;

export const profileUpdateSchema = z
  .object({
    firstName: z.string().min(1, 'First name is required').max(50, 'First name must be less than 50 characters').optional(),
    lastName: z.string().min(1, 'Last name is required').max(50, 'Last name must be less than 50 characters').optional(),
    password: z.string().min(6, 'Password must be at least 6 characters').max(128, 'Password must be less than 128 characters').optional().or(z.literal('')),
    password_confirmation: z.string().optional().or(z.literal('')),
    image: z.any().optional()
  })
  .refine(
    (data) => {
      // Only validate password confirmation if password is provided and not empty
      if (data.password && data.password.trim() && !data.password_confirmation) {
        return false;
      }
      if (data.password && data.password.trim() && data.password_confirmation && data.password !== data.password_confirmation) {
        return false;
      }
      return true;
    },
    {
      message: "Passwords don't match",
      path: ['password_confirmation']
    }
  );

export type ProfileUpdateFormData = z.infer<typeof profileUpdateSchema>;
