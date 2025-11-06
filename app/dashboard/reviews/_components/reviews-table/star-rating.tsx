'use client';

import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';

interface StarRatingProps {
  rating: number;
  maxRating?: number;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
}

export function StarRating({ rating, maxRating = 5, size = 'md', showValue = false }: StarRatingProps) {
  const stars = Array.from({ length: maxRating }, (_, index) => {
    const starValue = index + 1;
    const isFilled = starValue <= rating;
    const isHalfFilled = !isFilled && starValue - 0.5 <= rating;

    return {
      value: starValue,
      isFilled,
      isHalfFilled
    };
  });

  const sizeClasses = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5'
  };

  return (
    <div className="flex items-center space-x-1">
      <div className="flex">
        {stars.map((star, index) => (
          <Icons.star key={index} className={cn(sizeClasses[size], star.isFilled ? 'fill-yellow-400 text-yellow-400' : star.isHalfFilled ? 'fill-yellow-400/50 text-yellow-400' : 'text-gray-300')} />
        ))}
      </div>
      {showValue && <span className="ml-1 text-sm font-medium text-muted-foreground">{rating.toFixed(1)}</span>}
    </div>
  );
}
