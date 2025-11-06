import Link from 'next/link';

export default function SettingsOverviewPage() {
  return (
    <div className="mx-auto max-w-xl py-8">
      <h1 className="mb-6 text-2xl font-bold">Settings</h1>
      <div className="space-y-4">
        <Link href="/dashboard/settings/initial-booking-amount">
          <div className="cursor-pointer rounded-lg border p-4 transition hover:bg-accent">
            <div className="font-semibold">Initial Booking Amount</div>
            <div className="text-sm text-muted-foreground">Edit the default initial booking amount for new bookings.</div>
          </div>
        </Link>
        {/* Add more settings links here as you add more subpages */}
      </div>
    </div>
  );
}
