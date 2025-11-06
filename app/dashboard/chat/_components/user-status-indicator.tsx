'use client';

import { cn } from '@/lib/utils';

interface UserStatusIndicatorProps {
  isOnline: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function UserStatusIndicator({ isOnline, size = 'md', className }: UserStatusIndicatorProps) {
  const sizeClasses = {
    sm: 'h-2.5 w-2.5', // Slightly larger for better visibility
    md: 'h-3 w-3',
    lg: 'h-4 w-4'
  };

  return (
    <div className={cn('relative', className)}>
      <div
        className={cn(
          'rounded-full border-2 border-background shadow-sm',
          sizeClasses[size],
          isOnline
            ? 'bg-green-500' // Online: Green
            : 'bg-transparent' // Offline: Gray
        )}
      />
      {/* Subtle glow effect for online users */}
      {isOnline && (
        <div
          className={cn(
            'absolute inset-0 animate-pulse rounded-full',
            sizeClasses[size],
            'bg-green-400 opacity-20' // Reduced opacity for subtlety
          )}
        />
      )}
    </div>
  );
}
