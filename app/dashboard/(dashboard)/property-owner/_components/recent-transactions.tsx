'use client';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2 } from 'lucide-react';

interface RecentTransaction {
  id: string;
  amount: number;
  status: string;
  createdAt: string;
  tenant?: {
    id: string;
    firstName?: string;
    lastName?: string;
    name?: string;
    email: string;
  };
  owner?: {
    id: string;
    ownedProperties: {
      id: string;
      name: string;
    }[];
  };
  txnType: string;
}

interface RecentTransactionsProps {
  transactions: RecentTransaction[];
  isLoading?: boolean;
}

export function RecentTransactions({ transactions, isLoading }: RecentTransactionsProps) {
  if (isLoading) {
    return (
      <div className="flex h-[280px] items-center justify-center">
        <Loader2 className="animate-spin" />
      </div>
    );
  }

  if (!transactions || transactions.length === 0) {
    return (
      <div className="flex h-[280px] items-center justify-center">
        <p className="text-sm text-muted-foreground">No recent transactions</p>
      </div>
    );
  }

  // You can use a set of cartoon avatar images and pick one based on the user's id or name for variety.
  // Here, we'll define a small array of cartoon avatar image URLs (these can be local or from a CDN).
  // We'll then pick one for each transaction based on a hash of the user's id.

  const cartoonAvatars = ['/avatars/cartoon1.png', '/avatars/cartoon2.png', '/avatars/cartoon3.png', '/avatars/cartoon4.png', '/avatars/cartoon5.png'];

  function getCartoonAvatar(userId: string | undefined) {
    if (!userId) return cartoonAvatars[0];
    // Simple hash: sum char codes and mod by avatar count
    const hash = userId.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
    return cartoonAvatars[hash % cartoonAvatars.length];
  }

  return (
    <div className="h-[280px] space-y-4 overflow-y-auto pr-2">
      {transactions.map((txn) => (
        <div className="flex items-center" key={txn.id}>
          <Avatar className="h-9 w-9">
            <AvatarImage src={getCartoonAvatar(txn.tenant?.id)} alt="Avatar" />
            <AvatarFallback>{txn.tenant?.firstName?.[0] || txn.tenant?.lastName?.[0] || 'U'}</AvatarFallback>
          </Avatar>
          <div className="ml-4 space-y-1">
            <p className="text-sm font-medium leading-none">
              {txn.tenant?.firstName} {txn.tenant?.lastName}
            </p>
            <p className="text-sm text-muted-foreground">
              {txn.txnType === 'INITIAL_BOOKING' ? `Initial booking payment to ${txn.owner?.ownedProperties[0].name || ''}` : `Rent payment to ${txn.owner?.ownedProperties[0].name || ''}`}
            </p>
          </div>
          <div className="ml-auto font-medium">+₹{txn.amount?.toLocaleString()}</div>
        </div>
      ))}
    </div>
  );
}
