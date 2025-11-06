import Providers from '@/components/layout/providers';
import { Toaster } from '@/components/ui/sonner';
import type { Metadata } from 'next';
import { Lato } from 'next/font/google';
import NextTopLoader from 'nextjs-toploader';
import './globals.css';
// import { SocketProvider } from '@/lib/socket-context';
import { QuoteNotifications } from '@/components/layout/quote-notifications';

export const metadata: Metadata = {
  title: 'Roomhy App',
  description: 'Roomhy App'
};

const lato = Lato({
  weight: ['100', '300', '400', '700', '900'],
  subsets: ['latin'],
  display: 'swap'
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={lato.className}>
        {/* <SocketProvider> */}
        <Providers>
          <NextTopLoader />
          {children}
          <Toaster />
          <QuoteNotifications />
        </Providers>
        {/* </SocketProvider> */}
      </body>
    </html>
  );
}
