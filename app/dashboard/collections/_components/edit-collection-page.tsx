'use client';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Save, X, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useGetCollection, useUpdateCollection, useDeleteCollection } from '@/api/collection-query';
import { useGetAllAdminProperties } from '@/api/property-query';
import { Properties, CollectionStatus, CollectionCategory } from '@/constants/data';

import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '@/components/ui/alert-dialog';
import Image from 'next/image';
import PropertyDropdown from './property-dropdown';

interface EditCollectionPageProps {
  id: string;
}

export default function EditCollectionPage({ id }: EditCollectionPageProps) {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<CollectionStatus>(CollectionStatus.DRAFT);
  const [showOnHome, setShowOnHome] = useState(false);
  const [order, setOrder] = useState<number>(0);
  const [category, setCategory] = useState<CollectionCategory>(CollectionCategory.GENERAL);
  const [selectedProperties, setSelectedProperties] = useState<Properties[]>([]);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const { data: collection, isLoading: collectionLoading } = useGetCollection(id);
  const { mutate: updateCollection, isPending: isUpdating } = useUpdateCollection();
  const { mutate: deleteCollection, isPending: isDeleting } = useDeleteCollection();
  const { data: properties, isLoading: propertiesLoading } = useGetAllAdminProperties();

  // Populate form when collection data loads
  useEffect(() => {
    if (collection) {
      setTitle(collection.title);
      setSubtitle(collection.subtitle || '');
      setDescription(collection.description || '');
      setStatus(collection.status || CollectionStatus.DRAFT);
      setShowOnHome(collection.showOnHome || false);
      setOrder(collection.order || 0);
      setCategory(collection.category || CollectionCategory.GENERAL);
      setSelectedProperties(collection.properties || []);
    }
  }, [collection]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error('Title is required');
      return;
    }

    if (selectedProperties.length === 0) {
      toast.error('Please select at least one property');
      return;
    }

    const payload = {
      title: title.trim(),
      subtitle: subtitle.trim() || undefined,
      description: description.trim() || undefined,
      propertyIds: selectedProperties.map((prop) => prop.id),
      status,
      showOnHome,
      order,
      category
    };

    updateCollection(
      { id, payload },
      {
        onSuccess: () => {
          router.push('/dashboard/collections');
        }
      }
    );
  };

  const handlePropertySelect = (property: Properties) => {
    if (!selectedProperties.find((p) => p.id === property.id)) {
      setSelectedProperties((prev) => [...prev, property]);
    }
  };

  const handlePropertyRemove = (propertyId: string) => {
    setSelectedProperties((prev) => prev.filter((p) => p.id !== propertyId));
  };

  const handleDelete = () => {
    deleteCollection(id, {
      onSuccess: () => {
        setIsDeleteDialogOpen(false);
        router.push('/dashboard/collections');
      }
    });
  };

  if (collectionLoading) {
    return (
      <PageContainer scrollable>
        <div className="flex h-full items-center justify-center">
          <Loader2 className="animate-spin" />
        </div>
      </PageContainer>
    );
  }

  if (!collection) {
    return (
      <PageContainer scrollable>
        <div className="flex h-full items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold">Collection not found</h2>
            <p className="text-muted-foreground">The collection you&apos;re looking for doesn&apos;t exist.</p>
            <Button onClick={() => router.push('/dashboard/collections')} className="mt-4">
              Back to Collections
            </Button>
          </div>
        </div>
      </PageContainer>
    );
  }

  const handlePropertySelectById = (property: Properties) => {
    if (property && !selectedProperties.find((p: Properties) => p.id === property.id)) {
      setSelectedProperties((prev) => [...prev, property]);
    }
  };
  return (
    <PageContainer scrollable>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => router.back()} className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Edit Collection</h1>
              <p className="text-muted-foreground">Update collection details and properties</p>
            </div>
          </div>

          <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm" className="gap-2">
                <Trash2 className="h-4 w-4" />
                Delete Collection
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete the collection &quot;{collection.title}&quot; and remove all associated data.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} disabled={isDeleting} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Collection Details */}
          <Card>
            <CardHeader>
              <CardTitle>Collection Details</CardTitle>
              <CardDescription>Basic information about your collection</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Enter collection title" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="subtitle">Subtitle</Label>
                <Input id="subtitle" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="Enter collection subtitle (optional)" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>

                <Select key={status} value={status} onValueChange={(value: CollectionStatus) => setStatus(value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={CollectionStatus.DRAFT}>Draft</SelectItem>
                    <SelectItem value={CollectionStatus.ACTIVE}>Active</SelectItem>
                    <SelectItem value={CollectionStatus.ARCHIVED}>Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select value={category} key={category} onValueChange={(value: CollectionCategory) => setCategory(value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={CollectionCategory.GENERAL}>General</SelectItem>
                    <SelectItem value={CollectionCategory.CITY}>City</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="order">Order</Label>
                <Input id="order" type="number" value={order} onChange={(e) => setOrder(parseInt(e.target.value) || 0)} placeholder="Enter display order (0 for default)" />
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox id="showOnHome" checked={showOnHome} onCheckedChange={(checked) => setShowOnHome(checked as boolean)} />
                <Label htmlFor="showOnHome" className="text-sm font-normal">
                  Show this collection on home page
                </Label>
              </div>

              {/* <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Enter collection description (optional)" rows={3} />
              </div> */}
            </CardContent>
          </Card>

          {/* Property Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Manage Properties</CardTitle>
              <CardDescription>Add or remove properties from this collection</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Property Search */}
              <div className="space-y-2">
                <Label>Add Properties</Label>
                <PropertyDropdown onSelect={handlePropertySelectById} placeholder="Search and select properties..." />
              </div>

              {/* Selected Properties */}
              {selectedProperties.length > 0 && (
                <div className="space-y-2">
                  <Label>Collection Properties ({selectedProperties.length})</Label>
                  <div className="grid gap-2">
                    {selectedProperties.map((property) => (
                      <div key={property.id} className="flex items-center justify-between rounded-lg border p-3">
                        <div className="flex items-center gap-3">
                          {property.thumbnail && <Image src={property?.thumbnail?.secureUrl} alt={property.name} className="h-12 w-12 rounded-md object-cover" width={48} height={48} />}
                          <div>
                            <div className="font-medium">{property.name}</div>
                            <div className="text-sm text-muted-foreground">{property.address}</div>
                          </div>
                        </div>
                        <Button type="button" variant="ghost" size="sm" onClick={() => handlePropertyRemove(property.id)}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <Button type="submit" disabled={isUpdating || !title.trim() || selectedProperties.length === 0} className="gap-2">
              <Save className="h-4 w-4" />
              {isUpdating ? 'Saving...' : 'Save Changes'}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </PageContainer>
  );
}
