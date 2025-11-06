import React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

export default function PageContainer({
  children,
  scrollable = true,
  ...props
}: {
  children: React.ReactNode;
  scrollable?: boolean;
} & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('h-full bg-secondary px-6 pt-6', props.className)}>
      {scrollable ? (
        <ScrollArea className="h-[calc(100vh-109px)] rounded-lg bg-card">
          {/* <div className="h-full rounded-lg bg-card px-5 py-5 md:px-6 2xl:px-12"> */}
          <div className="px-5 py-5 md:px-6 2xl:px-12">{children}</div>
          {/* </div> */}
        </ScrollArea>
      ) : (
        <div className="h-[calc(100dvh-109px)] overflow-hidden rounded-lg">
          {/* <div className="h-full rounded-lg bg-card px-5 py-5 md:px-6 2xl:px-12"> */}
          {children}
          {/* </div> */}
        </div>
        // <div className="h-full px-6 pt-6">{children}</div>
      )}
    </div>
  );
}

/* 
 return (
    <>
      {scrollable ? (
        <ScrollArea className="h-[calc(100dvh-52px)]">
          <div className="h-full  p-4 md:px-8">{children}</div>
        </ScrollArea>
      ) : (
        <div className="h-full  p-4 md:px-8">{children}</div>
      )}
    </>
  );
*/
