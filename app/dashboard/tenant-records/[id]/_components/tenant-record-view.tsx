'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowLeft, User, Building, Home, Calendar, Phone, Mail, CreditCard, FileText, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { TenantRecords } from '@/constants/data';
import { convertDate, convertToINR } from '@/lib/utils';

interface TenantRecordViewProps {
  tenantRecord: TenantRecords;
}

export default function TenantRecordView({ tenantRecord }: TenantRecordViewProps) {
  const router = useRouter();
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'COMPLETED':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'SCHEDULED':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return <CheckCircle className="h-4 w-4" />;
      case 'COMPLETED':
        return <CheckCircle className="h-4 w-4" />;
      case 'SCHEDULED':
        return <Clock className="h-4 w-4" />;
      case 'CANCELLED':
        return <XCircle className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => router.back()} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Tenant Record Details</h1>
            <p className="text-muted-foreground">Comprehensive information about tenant occupancy and property details</p>
          </div>
        </div>
        <Badge className={`${getStatusColor(tenantRecord.status)} flex items-center gap-2`}>
          {getStatusIcon(tenantRecord.status)}
          {tenantRecord?.status?.toLowerCase() === 'active' ? 'Staying' : 'Left'}
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Tenant Information */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Tenant Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-start gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={(tenantRecord.tenant as any)?.image?.url} alt={`${tenantRecord.tenant?.firstName} ${tenantRecord.tenant?.lastName}`} />
                <AvatarFallback className="text-lg font-semibold">
                  {tenantRecord.tenant?.firstName?.[0]}
                  {tenantRecord.tenant?.lastName?.[0]}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <h3 className="text-lg font-semibold">
                      {tenantRecord.tenant?.firstName} {tenantRecord.tenant?.lastName}
                    </h3>
                    <p className="text-muted-foreground">Tenant</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{tenantRecord.tenant?.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{tenantRecord.tenant?.phone}</span>
                  </div>
                  {(tenantRecord.tenant as any)?.gender && (
                    <div>
                      <span className="text-sm text-muted-foreground">Gender:</span>
                      <span className="ml-2 font-medium capitalize">{(tenantRecord.tenant as any).gender}</span>
                    </div>
                  )}
                </div>
                {(tenantRecord.tenant as any)?.profession && (
                  <div>
                    <span className="text-sm text-muted-foreground">Profession:</span>
                    <span className="ml-2 font-medium">{(tenantRecord.tenant as any).profession}</span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Property Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              Property Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold">{tenantRecord.property?.name}</h3>
              <p className="text-muted-foreground">{tenantRecord.property?.address}</p>
            </div>
            <Separator />
            <div className="grid gap-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Property Type:</span>
                <span className="font-medium capitalize">{tenantRecord.property?.type}</span>
              </div>
              {(tenantRecord.property as any)?.gender && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Gender:</span>
                  <span className="font-medium capitalize">{(tenantRecord.property as any).gender}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Furnishing:</span>
                <span className="font-medium capitalize">{tenantRecord.property?.furnishing?.toLowerCase().replace('_', ' ')}</span>
              </div>
              {tenantRecord.property?.city && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">City:</span>
                  <span className="font-medium">{tenantRecord.property?.city?.name}</span>
                </div>
              )}
              {tenantRecord.property?.area && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Area:</span>
                  <span className="font-medium">{tenantRecord.property?.area?.name}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Room Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Home className="h-5 w-5" />
              Room Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold">Room {tenantRecord.room?.roomNumber}</h3>
              <p className="text-muted-foreground">{tenantRecord.room?.type} Room</p>
            </div>
            <Separator />
            <div className="grid gap-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Room Type:</span>
                <span className="font-medium capitalize">{tenantRecord.room?.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Capacity:</span>
                <span className="font-medium">{tenantRecord.room?.capacity} Person(s)</span>
              </div>
              {/* <div className="flex justify-between">
                <span className="text-muted-foreground">Status:</span>
                <Badge variant="outline" className="capitalize">
                  {tenantRecord.room.status}
                </Badge>
              </div> */}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Monthly Rent:</span>
                <span className="font-medium">{convertToINR(tenantRecord.room?.rent)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Financial Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Financial Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Rent Amount:</span>
                <span className="text-lg font-medium">{convertToINR(tenantRecord?.rentAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Deposit Amount:</span>
                <span className="text-lg font-medium">{convertToINR(tenantRecord?.depositAmount)}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Amount:</span>
                <span className="text-lg font-bold">{convertToINR(tenantRecord?.rentAmount + tenantRecord?.depositAmount)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Occupancy Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Occupancy Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Start Date:</span>
                <span className="font-medium">{convertDate(tenantRecord?.startDate)}</span>
              </div>
              {tenantRecord.endDate && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">End Date:</span>
                  <span className="font-medium">{convertDate(tenantRecord?.endDate)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status:</span>
                <Badge className={`${getStatusColor(tenantRecord?.status)}`}>{tenantRecord?.status}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notes */}
        {(tenantRecord.checkInNotes || tenantRecord.checkOutNotes) && (
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Notes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {tenantRecord.checkInNotes && (
                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground">Check-in Notes:</h4>
                  <p className="mt-1 text-sm">{tenantRecord.checkInNotes}</p>
                </div>
              )}
              {tenantRecord.checkOutNotes && (
                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground">Check-out Notes:</h4>
                  <p className="mt-1 text-sm">{tenantRecord.checkOutNotes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Additional Information */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Additional Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <span className="text-sm text-muted-foreground">Record Created:</span>
                <p className="font-medium">{convertDate(tenantRecord?.createdAt)}</p>
              </div>
              <div>
                <span className="text-sm text-muted-foreground">Last Updated:</span>
                <p className="font-medium">{convertDate(tenantRecord?.updatedAt)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payments History */}
        {(tenantRecord as any)?.payments && (tenantRecord as any).payments.length > 0 && (
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Payments History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[...(tenantRecord as any).payments]
                  .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .map((payment: any, index: number) => (
                    <div key={payment.id} className="flex items-center justify-between rounded-lg border p-3">
                      <div className="flex items-center gap-3">
                        <div className="flex flex-col">
                          <span className="text-sm font-medium">Payment #{index + 1}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <span className="font-semibold">{convertToINR(payment.amount)}</span>
                          <div className="text-xs capitalize text-muted-foreground">{payment.modeOfPayment?.toLowerCase().replace('_', ' ')}</div>
                        </div>
                        <Badge variant={payment.status === 'PAID' ? 'default' : 'secondary'} className="capitalize">
                          {payment.status?.toLowerCase()}
                        </Badge>
                        <div className="text-right text-xs text-muted-foreground">
                          <div>{convertDate(payment.createdAt)}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                {/* <div className="border-t pt-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Total Payments:</span>
                    <span className="text-lg font-bold">{convertToINR((tenantRecord as any).payments.reduce((sum: number, payment: any) => sum + payment.amount, 0))}</span>
                  </div>
                </div> */}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
