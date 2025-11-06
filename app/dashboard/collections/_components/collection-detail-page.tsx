'use client';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Edit, Share2, Calendar, User, MapPin, Home, Eye, EyeOff, ListOrdered, ChartColumnStacked } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useGetCollection } from '@/api/collection-query';
import { Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import Image from 'next/image';
import { CollectionCategory } from '@/constants/data';

interface CollectionDetailPageProps {
  id: string;
}

export default function CollectionDetailPage({ id }: CollectionDetailPageProps) {
  const router = useRouter();
  const { data: collection, isLoading } = useGetCollection(id);

  const handleShare = () => {
    const url = `${window.location.origin}/dashboard/collections/${id}`;
    navigator.clipboard.writeText(url);
    toast.success('Collection link copied to clipboard');
  };

  if (isLoading) {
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
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold tracking-tight">{collection.title}</h1>
                {collection.showOnHome && (
                  <Badge variant="default" className="bg-green-500 text-white hover:bg-green-600">
                    <Home className="mr-1 h-3 w-3" />
                    Featured
                  </Badge>
                )}
                <Badge variant="default" className="bg-blue-500 text-white hover:bg-blue-600">
                  <ChartColumnStacked className="mr-1 h-3 w-3" />
                  Category - {collection.category}
                </Badge>
                <Badge variant="default" className="bg-purple-500 text-white hover:bg-purple-600">
                  <ListOrdered className="mr-1 h-3 w-3" />
                  Order - {collection.order}
                </Badge>
              </div>
              {collection.subtitle && <p className="text-muted-foreground">{collection.subtitle}</p>}
            </div>
          </div>

          <div className="flex gap-2">
            {/* <Button variant="outline" size="sm" onClick={handleShare} className="gap-2">
              <Share2 className="h-4 w-4" />
              Share
            </Button> */}
            <Button size="sm" onClick={() => router.push(`/dashboard/collections/${id}/edit`)} className="gap-2">
              <Edit className="h-4 w-4" />
              Edit
            </Button>
          </div>
        </div>

        {/* Collection Stats */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Properties</CardTitle>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{collection.properties?.length || 0}</div>
              <p className="text-xs text-muted-foreground">Total properties in collection</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Status & Visibility</CardTitle>
              <div className="flex items-center gap-1">
                <Badge variant={collection.status === 'ACTIVE' ? 'default' : collection.status === 'ARCHIVED' ? 'secondary' : 'outline'}>{collection.status}</Badge>
                {collection.showOnHome && (
                  <Badge variant="default" className="bg-green-500 hover:bg-green-600">
                    <Home className="mr-1 h-3 w-3" />
                    Home
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="text-2xl font-bold">{collection.status === 'ACTIVE' ? 'Active' : collection.status === 'ARCHIVED' ? 'Archived' : 'Draft'}</div>
                <div className="flex items-center gap-2">
                  {collection.showOnHome ? (
                    <>
                      <Eye className="h-4 w-4 text-green-500" />
                      <span className="text-xs font-medium text-green-600">Visible on Home Page</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">Hidden from Home Page</span>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Created</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{format(new Date(collection.createdAt), 'MMM dd')}</div>
              <p className="text-xs text-muted-foreground">{format(new Date(collection.createdAt), 'yyyy')}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Creator</CardTitle>
              <User className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-sm font-medium">
                {collection.creator?.firstName} {collection.creator?.lastName}
              </div>
              <p className="text-xs text-muted-foreground">{collection.creator?.email}</p>
            </CardContent>
          </Card>
        </div>

        {/* Description */}
        {collection.description && (
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{collection.description}</p>
            </CardContent>
          </Card>
        )}

        {/* Properties Grid */}
        <Card>
          <CardHeader>
            <CardTitle>Properties ({collection.properties?.length || 0})</CardTitle>
            <CardDescription>All properties included in this collection</CardDescription>
          </CardHeader>
          <CardContent>
            {collection.properties && collection.properties.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {collection.properties.map((property: any) => (
                  <Card key={property.id} className="overflow-hidden">
                    {property.thumbnail && (
                      <div className="aspect-video overflow-hidden">
                        <Image src={property?.thumbnail?.secureUrl} alt={property.name} className="h-full w-full object-cover" width={300} height={300} />
                      </div>
                    )}
                    <CardContent className="p-4">
                      <div className="space-y-2">
                        <h3 className="font-semibold">{property.name}</h3>
                        <p className="text-sm text-muted-foreground">{property.address}</p>
                        <div className="flex items-center justify-between">
                          <Badge variant="outline">{property.status}</Badge>
                          <span className="text-sm font-medium">₹{property.pricePerWithDiscount?.toLocaleString() || 'N/A'}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <p className="text-muted-foreground">No properties in this collection</p>
                <Button variant="outline" className="mt-2" onClick={() => router.push(`/dashboard/collections/${id}/edit`)}>
                  Add Properties
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Activity Log */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest updates to this collection</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="h-2 w-2 rounded-full bg-blue-500"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Collection updated</p>
                  <p className="text-xs text-muted-foreground">{format(new Date(collection.updatedAt), 'MMM dd, yyyy HH:mm')}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="h-2 w-2 rounded-full bg-green-500"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Collection created</p>
                  <p className="text-xs text-muted-foreground">{format(new Date(collection.createdAt), 'MMM dd, yyyy HH:mm')}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
