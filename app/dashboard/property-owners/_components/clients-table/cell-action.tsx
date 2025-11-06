'use client';
import { useGetOwner } from '@/api/property-owner-query';
import { DummyLoading } from '@/components/loading-state';
import { AlertModal } from '@/components/modal/alert-modal';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { CardContent } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Label } from '@/components/ui/label';
import { Modal } from '@/components/ui/modal';
import { Separator } from '@/components/ui/separator';
import { Clients } from '@/constants/data';
import { WithPermission } from '@/lib/permissions';
import { useAuthStore } from '@/store/userStore';
import { Mail, MapPin, MoreHorizontal, Phone } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';

interface CellActionProps {
  data: Clients;
}

export const CellAction: React.FC<CellActionProps> = ({ data }) => {
  const [loading] = useState(false);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = useMemo(() => new URLSearchParams(searchParams.toString()), [searchParams]);

  const onConfirm = async () => {};

  const { permissions: userPermissions } = useAuthStore();
  const { data: owner, isLoading, isFetching } = useGetOwner(data.id);

  return (
    <>
      <AlertModal isOpen={open} onClose={() => setOpen(false)} onConfirm={onConfirm} loading={loading} />

      <Modal
        className="min-h-52 max-w-xl data-[state=open]:outline-none data-[state=open]:ring-2"
        isOpen={params.get('view') === data.id}
        onClose={() => {
          params.delete('view');
          router.push(pathname + '?' + params.toString());
        }}
      >
        {isLoading || isFetching ? <DummyLoading /> : <ViewModalMarkup owner={owner} />}
      </Modal>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>

          <WithPermission userPermissions={userPermissions} requiredPermission={'property-owner.update'}>
            <DropdownMenuItem onClick={() => router.push(`/dashboard/property-owners/${data.id}/edit`)}>Edit</DropdownMenuItem>
          </WithPermission>
          <WithPermission userPermissions={userPermissions} requiredPermission={'property-owner.view'}>
            <DropdownMenuItem
              onClick={() => {
                params.set('view', data.id);
                router.push(pathname + '?' + params.toString());
              }}
            >
              View
            </DropdownMenuItem>
          </WithPermission>
          {/* <DropdownMenuItem
            onClick={() => router.push(`/dashboard/client/${data.id}`)}
          >
            Disable
          </DropdownMenuItem> */}
          {/* <WithPermission userPermissions={userPermissions} requiredPermission={'property-owner.delete'}>
            <DropdownMenuItem onClick={() => setOpen(true)}>Delete</DropdownMenuItem>
          </WithPermission> */}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};

const ViewModalMarkup = ({ owner }: { owner: any }) => {
  return (
    <>
      <div className="flex items-center space-x-4">
        <Avatar className="h-12 w-12">
          <AvatarImage src={owner?.image?.secureUrl} />
          <AvatarFallback className="bg-primary/10 text-primary">
            {/* {owner?.firstName[0]}
            {owner?.lastName[0]} */}
          </AvatarFallback>
        </Avatar>
        <div>
          <h2 className="text-lg">
            {owner?.firstName} {owner?.lastName}
          </h2>
          <p className="text-xs">Owner Information</p>
        </div>
      </div>
      <Separator className="my-4 h-[1.5px]" />
      <CardContent className="flex items-center justify-between p-0 max-sm:flex-col max-sm:items-start max-sm:gap-y-4">
        <div className="space-y-2.5">
          <div className="flex items-center space-x-4">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">{owner?.address?.length > 30 ? owner?.address?.slice(0, 8) + '...' + owner?.address?.slice(-8) : owner?.address}</span>
          </div>
          <div className="flex items-center space-x-4">
            <Mail className="h-4 w-4 text-muted-foreground" />
            <Link href={`mailto:${owner?.email}`} className="text-sm hover:text-primary">
              {owner?.email}
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            <Phone className="h-4 w-4 text-muted-foreground" />
            <Link href={`tel:${owner?.phone}`} className="text-sm hover:text-primary">
              {owner?.phone}
            </Link>
          </div>
        </div>
        <div className="space-y-2.5">
          <div className="flex items-center space-x-4">
            <Label className="whitespace-nowrap text-[13px]  text-muted-foreground">Bank Name</Label>
            <span className="w-full text-right text-sm">{owner?.bankName?.length > 20 ? owner?.bankName?.slice(0, 8) + '...' + owner?.bankName?.slice(-8) : owner?.bankName}</span>
          </div>
          <div className="flex items-center space-x-4">
            <Label className="whitespace-nowrap text-[13px] text-muted-foreground">Account Number</Label>
            <span className="w-full text-right text-sm">{owner?.accountNo}</span>
          </div>
          <div className="flex items-center space-x-4">
            <Label className="whitespace-nowrap text-[13px] text-muted-foreground">IFSC Code</Label>
            <span className="w-full text-right text-sm">{owner?.ifsc}</span>
          </div>
        </div>
      </CardContent>
    </>
  );
};
