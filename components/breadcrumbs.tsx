'use client';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/components/ui/breadcrumb';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { Slash } from 'lucide-react';
import { Fragment } from 'react';

// Regex pattern to detect dynamic IDs (alphanumeric strings)
const idPattern = /^[a-zA-Z0-9]{16,}$/;

export function Breadcrumbs() {
  const items = useBreadcrumbs();

  // Filter out items that match the ID pattern
  const filteredItems = items.filter((item) => !idPattern.test(item.title));

  if (filteredItems.length === 0) return null;

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {filteredItems.map((item, index) => (
          <Fragment key={item.title}>
            {index !== filteredItems.length - 1 && (
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink href={item.link} className="capitalize">
                  {item.title.replace(/-/g, ' ').toLowerCase()}
                </BreadcrumbLink>
              </BreadcrumbItem>
            )}
            {index < filteredItems.length - 1 && (
              <BreadcrumbSeparator className="hidden md:block">
                <Slash />
              </BreadcrumbSeparator>
            )}
            {index === filteredItems.length - 1 && (
              <BreadcrumbPage className="capitalize">
                {item.title.replace(/-/g, ' ').toLowerCase()}
              </BreadcrumbPage>
            )}
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
