'use client';

import { useEffect, useRef, useState } from 'react';
import { useChatStore } from '@/store/chatStore';
import { useAuthStore } from '@/store/userStore';
import { useRouter } from 'next/navigation';
import { Bell, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image';

export function QuoteNotifications() {
  // useQuoteNotifications();
  const { quoteNotifications, tenant, quoteRequestId, quoteRequestResponded, setQuoteNotifications, setQuoteRequestResponded } = useChatStore();
  const [isVisible, setIsVisible] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<any>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const router = useRouter();
  // Use store methods directly instead of useSocketEvents hook
  const { respondToQuoteRequest } = useChatStore();
  // console.log('user', user);

  // Show modal and start notification sound when quoteNotifications is true
  useEffect(() => {
    if (quoteNotifications) {
      setIsVisible(true);
      startNotificationSound();
    }
  }, [quoteNotifications]);

  // Handle quote request response
  useEffect(() => {
    if (quoteRequestResponded) {
      if (quoteRequestResponded.success && quoteRequestResponded.chatRoomId) {
        // Show success message
        toast.success(`Great! You've ${quoteRequestResponded.status.toLowerCase()} the quote request from ${tenant?.name}. The chat room has been created and you can start messaging them now!`);

        // Navigate to the chat room
        router.push(`/dashboard/chat/${quoteRequestResponded.chatRoomId}`);
      } else {
        toast.success(`You've ${quoteRequestResponded.status.toLowerCase()} the quote request from ${tenant?.name}.`);
      }

      // Close the modal and stop sounds
      stopNotificationSound();
      handleClose();

      // Clear the response state
      setQuoteRequestResponded(null);
    }
  }, [quoteRequestResponded, tenant, router, setQuoteRequestResponded]);

  // Initialize audio
  useEffect(() => {
    // Create an interesting notification melody using Web Audio API
    const createNotificationSound = () => {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

      // Create a distinctive quote request notification melody
      const playNote = (frequency: number, startTime: number, duration: number, volume: number, type: OscillatorType = 'sine') => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, startTime);
        gainNode.gain.setValueAtTime(volume, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

        oscillator.start(startTime);
        oscillator.stop(startTime + duration);
      };

      // Play a distinctive quote request melody: D-F#-A-D (ascending with harmonics)
      const baseTime = audioContext.currentTime;

      // Main melody - ascending with rich harmonics
      playNote(293.66, baseTime, 0.2, 0.6, 'triangle'); // D4
      playNote(369.99, baseTime + 0.15, 0.2, 0.7, 'triangle'); // F#4
      playNote(440.0, baseTime + 0.3, 0.25, 0.8, 'triangle'); // A4
      playNote(587.33, baseTime + 0.5, 0.3, 0.9, 'triangle'); // D5

      // Add harmonic layers for richness
      playNote(587.33, baseTime + 0.1, 0.4, 0.3, 'sine'); // D5 harmonic
      playNote(880.0, baseTime + 0.25, 0.35, 0.4, 'sine'); // A5 harmonic

      // Fun descending slide with bell-like tones
      setTimeout(() => {
        const slideTime = audioContext.currentTime;
        playNote(587.33, slideTime, 0.15, 0.6, 'triangle'); // D5
        playNote(440.0, slideTime + 0.1, 0.15, 0.6, 'triangle'); // A4
        playNote(369.99, slideTime + 0.2, 0.15, 0.6, 'triangle'); // F#4
        playNote(293.66, slideTime + 0.3, 0.2, 0.7, 'triangle'); // D4

        // Add a final flourish
        setTimeout(() => {
          const flourishTime = audioContext.currentTime;
          playNote(659.25, flourishTime, 0.1, 0.5, 'sine'); // E5
          playNote(783.99, flourishTime + 0.08, 0.12, 0.6, 'sine'); // G5
          playNote(659.25, flourishTime + 0.16, 0.1, 0.5, 'sine'); // E5
        }, 100);
      }, 600);

      return { audioContext };
    };

    // Store the audio creation function
    audioRef.current = { createNotificationSound };

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const startNotificationSound = () => {
    if (!isPlaying) {
      setIsPlaying(true);

      // Create continuous notification sound
      const playSound = () => {
        if (audioRef.current?.createNotificationSound) {
          audioRef.current.createNotificationSound();
        }
      };

      // Play sound immediately
      playSound();

      // Set up interval to play sound every 3 seconds
      intervalRef.current = setInterval(playSound, 3000);
    }
  };

  const stopNotificationSound = () => {
    if (isPlaying) {
      setIsPlaying(false);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
  };

  const handleClose = () => {
    setIsVisible(false);
    setQuoteNotifications(false);
    stopNotificationSound();
  };

  const handleAccept = async () => {
    if (!quoteRequestId) {
      toast.error('No quote request ID available');
      return;
    }

    // Use the centralized socket function
    respondToQuoteRequest({
      quoteRequestId: quoteRequestId,
      status: 'ACCEPTED',
      message: 'Quote request accepted'
    });

    // Don't close modal yet - wait for server response
    // The modal will close when we receive 'quoteRequestResponded' event
  };

  const handleReject = async () => {
    if (!quoteRequestId) {
      toast.error('No quote request ID available');
      return;
    }

    // Use the centralized socket function
    respondToQuoteRequest({
      quoteRequestId: quoteRequestId,
      status: 'REJECTED',
      message: 'Quote request rejected'
    });

    handleClose();

    // Don't close modal yet - wait for server response
    // The modal will close when we receive 'quoteRequestResponded' event
  };

  // Don't render if not visible
  if (!isVisible) {
    return null;
  }

  const tenantName = tenant ? `${tenant.name}`.trim() : 'A potential tenant';
  const tenantInitials = tenant ? `${tenant.name?.charAt(0) || ''}`.toUpperCase() : 'T';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-900">
        {/* Notification Sound Indicator */}
        {isPlaying && (
          <div className="absolute left-4 top-2 z-20">
            <div className="flex animate-pulse items-center gap-2 rounded-full bg-red-500 px-3 py-1 text-sm font-medium text-white">
              <div className="h-2 w-2 animate-bounce rounded-full bg-white"></div>
              New Quote Request
            </div>
          </div>
        )}

        {/* Close Button */}
        <button onClick={handleClose} className="group absolute right-4 top-4 z-10 rounded-full p-2 transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-800">
          <X className="h-5 w-5 text-gray-600 group-hover:text-gray-800 dark:text-gray-400 dark:group-hover:text-gray-200" />
        </button>

        <div className="flex flex-col lg:flex-row">
          {/* Left Content */}
          <div className="flex-1 p-8 lg:p-10">
            {/* Header with sparkle icon */}
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-full bg-gradient-to-r from-green-400 to-blue-500 p-2">
                <Bell className="h-5 w-5 text-white" />
              </div>
              <h2 className="bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-3xl font-bold text-transparent dark:from-white dark:to-gray-300">New Match Found for Your Property!</h2>
            </div>

            <p className="mb-8 text-lg leading-relaxed text-gray-700 dark:text-gray-300">
              Great news! {tenantName}&apos;s property requirements perfectly match your offerings. Connect now to explore this opportunity and provide the ideal solution they&apos;re searching for!
            </p>

            {/* Tenant Info Card */}
            {tenant && (
              <Card className="mb-8 border-0 bg-gradient-to-r from-blue-50 to-indigo-50 shadow-lg dark:from-blue-900/20 dark:to-indigo-900/20">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      <Avatar className="h-16 w-16 shadow-lg ring-4 ring-white dark:ring-gray-800">
                        <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${tenant.name}`} />
                        <AvatarFallback className="bg-gradient-to-r from-blue-500 to-indigo-600 text-lg font-semibold text-white">{tenantInitials}</AvatarFallback>
                      </Avatar>
                      <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-green-500 dark:border-gray-800">
                        <div className="h-2 w-2 rounded-full bg-white"></div>
                      </div>
                    </div>
                    <div className="flex-1">
                      <h3 className="mb-1 text-xl font-bold text-gray-900 dark:text-white">{tenantName}</h3>
                      <Badge variant="secondary" className="border-0 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                        Potential Tenant
                      </Badge>

                      {/* Tenant Contact Info */}
                      {/* <div className="mt-4 space-y-2">
                        {tenant.email && (
                          <div className="flex items-center space-x-3 text-sm text-gray-600 dark:text-gray-400">
                            <Mail className="h-4 w-4 text-blue-500" />
                            <span>{tenant.email}</span>
                          </div>
                        )}
                        {tenant.phone && (
                          <div className="flex items-center space-x-3 text-sm text-gray-600 dark:text-gray-400">
                            <Phone className="h-4 w-4 text-green-500" />
                            <span>{tenant.phone}</span>
                          </div>
                        )}
                      </div> */}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Action Button */}
            <div className="mb-6 flex flex-col gap-4 sm:flex-row">
              <Button
                onClick={handleAccept}
                className="w-full transform rounded-xl bg-gradient-to-r from-green-500 to-blue-600 px-8 py-4 text-lg font-semibold text-white shadow-lg transition-all duration-300 hover:scale-105 hover:from-green-600 hover:to-blue-700 hover:shadow-xl"
              >
                Accept
              </Button>
              <Button
                onClick={handleReject}
                className="w-full transform rounded-xl bg-gradient-to-r from-red-500 to-orange-600 px-8 py-4 text-lg font-semibold text-white shadow-lg transition-all duration-300 hover:scale-105 hover:from-red-600 hover:to-orange-700 hover:shadow-xl"
              >
                Reject
              </Button>
            </div>
          </div>

          {/* Right Illustration */}
          <div className="relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-green-50 via-blue-50 to-indigo-50 p-8 dark:from-green-900/20 dark:via-blue-900/20 dark:to-indigo-900/20 lg:w-64">
            {/* Background decoration */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute right-4 top-4 h-20 w-20 rounded-full bg-green-400"></div>
              <div className="absolute bottom-8 left-4 h-16 w-16 rounded-full bg-blue-400"></div>
              <div className="absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 transform rounded-full bg-indigo-400"></div>
            </div>

            <div className="relative z-10 text-center">
              <Image src="/new-tenanat.png" width={500} height={500} alt="New tenant illustration" className="h-auto max-h-64 w-full object-contain drop-shadow-lg" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
