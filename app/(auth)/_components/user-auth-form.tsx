'use client';
import { useDashboardLogin, useForgotPassword } from '@/api/user-query';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/store/userStore';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import * as z from 'zod';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

const formSchema = z.object({
  email: z.string().email({ message: 'Enter a valid email address' }),
  password: z.string().min(8, { message: 'Password must be at least 8 characters' })
});

const forgotPasswordSchema = z.object({
  email: z.string().email({ message: 'Enter a valid email address' })
});

type UserFormValue = z.infer<typeof formSchema>;
type ForgotPasswordFormValue = z.infer<typeof forgotPasswordSchema>;

export default function UserAuthForm({ className, ...props }: React.ComponentPropsWithoutRef<'div'>) {
  const router = useRouter();
  const { mutate: login, isPending } = useDashboardLogin();
  const { mutate: forgotPassword, isPending: isForgotPasswordPending } = useForgotPassword();
  const queryClient = useQueryClient();
  const { setUser, setPermissions, setAccessToken, setRefreshToken } = useAuthStore((state) => state);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const form = useForm<UserFormValue>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: ''
    }
  });

  const forgotPasswordForm = useForm<ForgotPasswordFormValue>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: ''
    }
  });

  // Form submit handler
  const onSubmit = (values: UserFormValue) => {
    login(values, {
      onSuccess: (data) => {
        setUser(data?.user);
        setPermissions(data?.user?.role.permissions.map((p: string) => p));
        setAccessToken(data?.accessToken);
        setRefreshToken(data?.refreshToken);

        queryClient.invalidateQueries({
          queryKey: ['user']
        });

        toast.success('Logged In Successfully', {
          position: 'top-right'
        });
        setTimeout(() => {
          router.push('/dashboard/overview');
        }, 100);
      },
      onError: (error) => {
        toast.error('Something went wrong', {
          position: 'top-right'
        });
      }
      // onSettled: () => {
      //   form.reset();
      //   toast.success('Logged In Successfully', {
      //     position: 'top-right'
      //   });
      // }
    });
  };

  // Forgot password submit handler
  const onForgotPasswordSubmit = (values: ForgotPasswordFormValue) => {
    forgotPassword(values, {
      onSuccess: (data) => {
        toast.success(data?.message || 'Password reset email sent!', {
          position: 'top-right'
        });
        setShowForgotPassword(false);
        forgotPasswordForm.reset();
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || 'Failed to send reset email', {
          position: 'top-right'
        });
      }
    });
  };

  const handleForgotPasswordClick = () => {
    setShowForgotPassword(true);
    forgotPasswordForm.setValue('email', form.getValues('email'));
  };

  const handleBackToLogin = () => {
    setShowForgotPassword(false);
    forgotPasswordForm.reset();
  };

  return (
    <div className={cn('flex flex-col gap-6', className)} {...props}>
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">{showForgotPassword ? 'Reset Password' : 'Welcome back'}</CardTitle>
          <CardDescription>{showForgotPassword ? 'Enter your email to receive a password reset link' : 'Login with your email and password'}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[320px]">
            <AnimatePresence mode="wait">
              {!showForgotPassword ? (
                <motion.div key="login-form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: 'easeInOut' }} className="h-full">
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="grid h-full gap-6">
                      <div className="grid gap-2">
                        <FormField
                          control={form.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-medium">Email</FormLabel>
                              <FormControl>
                                <Input type="email" placeholder="Enter your email..." className="h-11" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="password"
                          render={({ field }) => (
                            <FormItem>
                              <div className="flex items-center justify-between">
                                <FormLabel className="text-sm font-medium">Password</FormLabel>
                                <button type="button" onClick={handleForgotPasswordClick} className="text-sm font-medium text-primary transition-colors duration-200 hover:text-primary/80">
                                  Forgot your password?
                                </button>
                              </div>
                              <FormControl>
                                <Input type="password" placeholder="Enter your password..." className="h-11" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <Button disabled={isPending} className="h-11 w-full text-base font-medium" type="submit">
                          {isPending ? 'Signing In...' : 'Sign In'}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </motion.div>
              ) : (
                <motion.div
                  key="forgot-password-form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                  className="flex h-full flex-col"
                >
                  <div className="flex-1">
                    <div className="mb-6 text-center">
                      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                        <svg className="h-8 w-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                          />
                        </svg>
                      </div>
                      <p className="text-sm text-muted-foreground">We&apos;ll send you a secure link to reset your password</p>
                    </div>

                    <Form {...forgotPasswordForm}>
                      <form onSubmit={forgotPasswordForm.handleSubmit(onForgotPasswordSubmit)} className="space-y-6">
                        <FormField
                          control={forgotPasswordForm.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-medium">Email Address</FormLabel>
                              <FormControl>
                                <Input type="email" placeholder="Enter your email address..." className="h-11" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="space-y-3 pt-2">
                          <Button type="submit" className="h-11 w-full text-base font-medium" disabled={isForgotPasswordPending}>
                            {isForgotPasswordPending ? (
                              <>
                                <svg className="-ml-1 mr-2 h-4 w-4 animate-spin text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path
                                    className="opacity-75"
                                    fill="currentColor"
                                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                  ></path>
                                </svg>
                                Sending...
                              </>
                            ) : (
                              'Send Reset Link'
                            )}
                          </Button>

                          <Button type="button" variant="ghost" onClick={handleBackToLogin} className="h-10 w-full text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground">
                            ← Back to Login
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </CardContent>
      </Card>
      <div className="text-balance text-center text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 [&_a]:hover:text-primary">
        By clicking continue, you agree to our{' '}
        <Link href="https://roomhy.com/terms-and-conditions" target="_blank">
          Terms of Service
        </Link>{' '}
        and{' '}
        <Link href="https://roomhy.com/privacy-policy" target="_blank" rel="noopener noreferrer">
          Privacy Policy
        </Link>
        .
      </div>
    </div>
  );
}
