import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import UserAuthForm from './user-auth-form';

export const metadata: Metadata = {
  title: 'Roomhy Admin',
  description: 'Roomhy Admin Dashboard'
};

export default function SignInViewPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <Link
          href="https://roomhy.com"
          className="flex items-center gap-2 self-center font-medium"
        >
          <div className="flex h-[100px] w-[300px]">
            <Image
              src="/logo-large.png"
              alt="Logo"
              height={900}
              width={900}
              className="w-[300px] object-cover"
            />
          </div>
        </Link>
        <UserAuthForm />
      </div>
    </div>
  );
}
