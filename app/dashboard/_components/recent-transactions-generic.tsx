'use client';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2 } from 'lucide-react';

interface GenericTransaction {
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

interface RecentTransactionsGenericProps {
  transactions: GenericTransaction[];
  isLoading?: boolean;
  showProperty?: boolean;
}

export function RecentTransactionsGeneric({ transactions, isLoading, showProperty = true }: RecentTransactionsGenericProps) {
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

  return (
    <div className="h-[280px] space-y-4 overflow-y-auto pr-2">
      {transactions.map((txn) => {
        // Handle different data structures
        const user = txn.tenant;
        // const property = txn.property;

        const userName = user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : user?.firstName || 'Unknown User';

        const userInitial = user?.firstName?.[0] || user?.lastName?.[0] || 'U';
        const randomNumber = Math.floor(Math.random() * 2) + 1;

        return (
          <div className="flex items-center" key={txn.id}>
            <Avatar className="h-9 w-9">
              <AvatarImage src={`/avatar-${randomNumber}.webp`} alt="Avatar" />
              <AvatarFallback>{userInitial}</AvatarFallback>
            </Avatar>
            <div className="ml-4 space-y-1">
              <p className="text-sm font-medium leading-none">{userName}</p>
              <p className="text-sm text-muted-foreground">
                {/* {showProperty && property?.name ? `${property.name} • ` : ''} */}
                {txn.txnType === 'INITIAL_BOOKING' ? `Initial booking payment to ${txn.owner?.ownedProperties[0].name || ''}` : `Rent payment to ${txn.owner?.ownedProperties[0].name || ''}`}
              </p>
            </div>
            <div className="ml-auto font-medium">+ ₹{txn.amount?.toLocaleString()}</div>
          </div>
        );
      })}
    </div>
  );
}
