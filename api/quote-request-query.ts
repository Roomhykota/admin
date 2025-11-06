import axiosInstance from '@/lib/axios';
import { useMutation } from '@tanstack/react-query';

// Types for quote request operations
export interface QuoteRequestResponse {
  quoteRequestId: string;
  status: 'ACCEPTED' | 'REJECTED';
  message?: string;
}

// Hook to respond to a quote request
export const useRespondToQuoteRequest = () => {
  return useMutation({
    mutationKey: ['quote-request', 'respond'],
    mutationFn: async (data: QuoteRequestResponse) => {
      const { data: response } = await axiosInstance.post('/quote-request/respond', data);
      return response.data;
    }
  });
};
