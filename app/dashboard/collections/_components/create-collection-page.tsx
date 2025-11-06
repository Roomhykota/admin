'use client';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Plus, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useRef, useCallback } from 'react';
import * as React from 'react';
import { useCreateCollection } from '@/api/collection-query';
import { Properties, CollectionStatus, CollectionCategory } from '@/constants/data';
import { toast } from 'sonner';
import Image from 'next/image';
import PropertyDropdown from './property-dropdown';

export default function CreateCollectionPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<CollectionStatus>(CollectionStatus.DRAFT);
  const [showOnHome, setShowOnHome] = useState(false);
  const [order, setOrder] = useState<number>(0);
  const [category, setCategory] = useState<CollectionCategory>(CollectionCategory.GENERAL);
  const [selectedProperties, setSelectedProperties] = useState<Properties[]>([]);
  const { mutate: createCollection, isPending } = useCreateCollection();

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

    createCollection(payload, {
      onSuccess: () => {
        router.push('/dashboard/collections');
      }
    });
  };

  const handlePropertySelectById = (property: Properties) => {
    if (property && !selectedProperties.find((p: Properties) => p.id === property.id)) {
      setSelectedProperties((prev) => [...prev, property]);
    }
  };

  const handlePropertyRemove = (propertyId: string) => {
    setSelectedProperties((prev) => prev.filter((p) => p.id !== propertyId));
  };

  return (
    <PageContainer scrollable>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => router.back()} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Create New Collection</h1>
            <p className="text-muted-foreground">Create a new collection to organize your properties</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Create New Collection</CardTitle>
              <CardDescription>Create a new collection to organize your properties</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Collection Details */}
              <div className="space-y-4">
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
                  <Select value={status} onValueChange={(value: CollectionStatus) => setStatus(value)}>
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
                  <Select value={category} onValueChange={(value: CollectionCategory) => setCategory(value)}>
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
              </div>

              {/* Property Selection */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Search Properties</Label>
                  <PropertyDropdown onSelect={handlePropertySelectById} placeholder="Search and select properties..." />
                </div>

                {/* Selected Properties */}
                {selectedProperties.length > 0 && (
                  <div className="space-y-2">
                    <Label>Selected Properties ({selectedProperties.length})</Label>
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
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <Button type="submit" disabled={isPending || !title.trim() || selectedProperties.length === 0} className="gap-2">
              <Plus className="h-4 w-4" />
              {isPending ? 'Creating...' : 'Create Collection'}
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
