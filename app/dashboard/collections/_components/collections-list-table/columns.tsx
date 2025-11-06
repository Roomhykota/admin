'use client';
import { Collection, CollectionStatus, CollectionCategory } from '@/constants/data';
import { ColumnDef } from '@tanstack/react-table';
import { CellAction } from './cell-action';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Eye, Edit, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export const columns: ColumnDef<Collection>[] = [
  {
    id: 'title',
    header: 'Title',
    cell: ({ row }) => (
      <div className="flex flex-col">
        <div className="font-medium">{row.original.title}</div>
        {row.original.subtitle && <div className="text-sm text-muted-foreground">{row.original.subtitle}</div>}
      </div>
    )
  },
  {
    id: 'properties',
    header: 'Properties',
    cell: ({ row }) => (
      <div className="text-center">
        <Badge variant="secondary">{row.original.properties?.length || 0} properties</Badge>
      </div>
    )
  },
  {
    id: 'category',
    header: 'Category',
    cell: ({ row }) => {
      const category = row.original.category || CollectionCategory.GENERAL;
      return (
        <div className="text-center">
          <Badge variant="outline">{category}</Badge>
        </div>
      );
    }
  },
  {
    id: 'order',
    header: 'Order',
    cell: ({ row }) => (
      <div className="text-center">
        <span className="text-sm font-medium">{row.original.order || 0}</span>
      </div>
    )
  },
  {
    id: 'creator',
    header: 'Created By',
    cell: ({ row }) => (
      <div className="flex flex-col">
        <div className="font-medium">
          {row.original.creator?.firstName} {row.original.creator?.lastName}
        </div>
        <div className="text-sm text-muted-foreground">{row.original.creator?.email}</div>
      </div>
    )
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.original.status;
      const statusConfig = {
        [CollectionStatus.ACTIVE]: { label: 'Active', variant: 'default' as const },
        [CollectionStatus.ARCHIVED]: { label: 'Archived', variant: 'secondary' as const },
        [CollectionStatus.DRAFT]: { label: 'Draft', variant: 'outline' as const }
      };

      const config = statusConfig[status] || statusConfig[CollectionStatus.DRAFT];

      return <Badge variant={config.variant}>{config.label}</Badge>;
    }
  },
  {
    accessorKey: 'showOnHome',
    header: 'Show on Home',
    cell: ({ row }) => {
      const showOnHome = row.original.showOnHome;
      return (
        <div className="text-center">
          <Badge variant={showOnHome ? 'default' : 'secondary'}>{showOnHome ? 'Yes' : 'No'}</Badge>
        </div>
      );
    }
  },
  {
    id: 'createdAt',
    header: 'Created',
    cell: ({ row }) => <div className="text-sm text-muted-foreground">{format(new Date(row.original.createdAt), 'MMM dd, yyyy')}</div>
  },
  {
    id: 'updatedAt',
    header: 'Updated',
    cell: ({ row }) => <div className="text-sm text-muted-foreground">{format(new Date(row.original.updatedAt), 'MMM dd, yyyy')}</div>
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => <CellAction data={row.original} />
  }
];
