'use_client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useNotificationStore } from '@/store/notificationStore';
import { Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { useRespondToQuoteRequest } from '@/api/quote-request-query';
import { useAuthStore } from '@/store/userStore';
import { useQueryClient } from '@tanstack/react-query';
interface NotificationItemProps {
  notification: any; // Using any for now since we don't know exact API structure
  onClose: () => void;
}

export function NotificationItem({ notification, onClose }: NotificationItemProps) {
  const router = useRouter();
  const { markAsRead } = useNotificationStore();
  const respondToQuoteRequestMutation = useRespondToQuoteRequest();
  const queryClient = useQueryClient();
  const handleAccept = async () => {
    if (!notification.quoteRequestId) {
      toast.error('No quote request ID available');
      return;
    }

    try {
      const response = await respondToQuoteRequestMutation.mutateAsync({
        quoteRequestId: notification.quoteRequestId,
        status: 'ACCEPTED',
        message: 'Quote request accepted'
      });

      toast.success('Quote request accepted successfully!');
      markAsRead(notification.id);
      onClose();

      // Redirect to chat window if chatRoom is created
      if (response?.chatRoom?.id) {
        router.push(`/dashboard/chat/${response.chatRoom.id}`);
      }
    } catch (error) {
      toast.error('Failed to accept quote request');
    }
  };

  const handleReject = async () => {
    if (!notification.quoteRequestId) {
      toast.error('No quote request ID available');
      return;
    }

    try {
      await respondToQuoteRequestMutation.mutateAsync({
        quoteRequestId: notification.quoteRequestId,
        status: 'REJECTED',
        message: 'Quote request rejected'
      });

      toast.success('Quote request rejected');
      onClose();
      queryClient.invalidateQueries({ queryKey: ['notification'] });
    } catch (error) {
      toast.error('Failed to reject quote request');
    }
  };

  const { user } = useAuthStore();
  const ownerId = user?.id;
  const getActionButtons = () => {
    if (
      notification.dealDone === false &&
      notification.quoteRequestId &&
      (notification.quoteRequest.responses.some((response: any) => response.ownerId !== ownerId) || notification.quoteRequest.responses.length === 0)
    ) {
      return (
        <div className="mt-2 flex gap-2">
          <Button size="sm" onClick={handleAccept} disabled={respondToQuoteRequestMutation.isPending} className="flex-1">
            <Check className="mr-1 h-3 w-3" />
            Accept
          </Button>
          <Button size="sm" variant="outline" onClick={handleReject} disabled={respondToQuoteRequestMutation.isPending} className="flex-1">
            <X className="mr-1 h-3 w-3" />
            Reject
          </Button>
        </div>
      );
    }
    return null;
  };

  const getMessage = () => {
    if (notification.dealDone === false && notification.quoteRequestId && notification.quoteRequest.responses.some((response: any) => response.ownerId === ownerId)) {
      // const ownerResponse = notification.quoteRequest.responses.find((response: any) => response.ownerId === ownerId);
      return `You have responded to the quote request from ${notification.quoteRequest.tenant?.firstName} ${notification.quoteRequest.tenant?.lastName}`;
    } else if (notification.dealDone === true) {
      return 'You missed this deal. It has already been won by someone else.';
    }
    console.log(
      notification.dealDone,
      notification.quoteRequestId,
      notification.quoteRequest.responses.some((response: any) => response.ownerId !== ownerId)
    );
    return notification.message || 'New notification received';
  };

  return (
    <div className={`cursor-pointer border-b p-3 transition-colors last:border-b-0 hover:bg-muted/50 ${!notification.isRead ? '' : ''}`}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="mb-1 text-sm text-muted-foreground">{getMessage()}</p>

          {getActionButtons()}
        </div>
      </div>
    </div>
  );
}
