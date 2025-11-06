'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface ChatAvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  secureUrl?: string;
}

export function ChatAvatar({ name, size = 'md', secureUrl, className }: ChatAvatarProps) {
  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-12 w-12',
    lg: 'h-16 w-16'
  };

  // Generate a consistent avatar number based on the name
  const getAvatarNumber = (name: string) => {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    // Ensure the result is positive and within our avatar range (1-20)
    return Math.abs(hash % 20) + 1;
  };

  const avatarNumber = getAvatarNumber(name);
  const userInitials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  // If we have a secure URL, use it; otherwise use local avatar
  if (secureUrl) {
    return (
      <Avatar className={`${sizeClasses[size]} ${className || ''}`}>
        <AvatarImage src={secureUrl} alt={name} />
        <AvatarFallback>{userInitials}</AvatarFallback>
      </Avatar>
    );
  }

  return (
    <Avatar className={`${sizeClasses[size]} ${className || ''}`}>
      <AvatarImage src={`/avatar-${avatarNumber}.webp`} alt={name} />
      <AvatarFallback>{userInitials}</AvatarFallback>
    </Avatar>
  );
}
