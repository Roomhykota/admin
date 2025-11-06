import AppSidebar from '@/components/layout/app-sidebar';
import type { Metadata } from 'next';
import { SocketProvider } from '@/lib/socket-context';

export const metadata: Metadata = {
  title: 'Roomhy Admin',
  description: 'Roomhy Admin Dashboard'
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SocketProvider>
        <AppSidebar>{children}</AppSidebar>
      </SocketProvider>
    </>
  );
}
