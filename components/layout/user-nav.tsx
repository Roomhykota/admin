'use client';
import { useLogout } from '@/api/user-query';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useAuthStore } from '@/store/userStore';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { LogOut, User } from 'lucide-react';

export function UserNav() {
  const router = useRouter();
  const { mutate: logOut } = useLogout();
  const queryClient = useQueryClient();
  const { user, setUser, setPermissions } = useAuthStore((state) => state);
  // const { data: profile, isLoading, isFetching } = useGetProfile();

  const logout = () => {
    logOut(undefined, {
      onSuccess: () => {
        queryClient.removeQueries(['user'] as any);
        setUser(null);
        setPermissions([]);
        toast.success('Signed Out Successfully', {
          position: 'top-right'
        });
        router.push('/');
      },
      onError: (error: Error) => {
        toast.error(error.message || 'Failed to logout', {
          position: 'top-right'
        });
      }
    });
  };

  // if (isLoading || isFetching) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-6 w-6">
            <AvatarImage src={user?.image?.secureUrl} alt={user?.firstName} className="object-cover" />
            <AvatarFallback>{user?.firstName?.charAt(0)}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-2">
            <p className="text-sm font-medium leading-none">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push('/dashboard/profile')}>
          <User className="mr-2 h-4 w-4" />
          Profile
          <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={logout}>
          <LogOut className="mr-2 h-4 w-4" />
          Log out
          <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
