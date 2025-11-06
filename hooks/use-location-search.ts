import { useCallback } from 'react';
import axiosInstance from '@/lib/axios';

interface Location {
  id: string;
  name: string;
  type: 'CITY' | 'AREA';
  state?: string;
  country?: string;
}

interface LocationSearchResult {
  locations: Location[];
  totalCount: number;
}

export const useLocationSearch = (type: 'CITY' | 'AREA') => {
  const searchLocations = useCallback(
    async (query: string, page: number): Promise<LocationSearchResult> => {
      const params = new URLSearchParams({
        type,
        page: page.toString(),
        limit: '10',
        ...(query && { search: query })
      });

      try {
        const { data } = await axiosInstance.get(`/location?${params}`);

        return {
          locations: data.data?.result || [], // Access data.data.result from the response
          totalCount: data.data?.totalDocuments || 0
        };
      } catch (error) {
        console.error('Error fetching locations:', error);
        return {
          locations: [],
          totalCount: 0
        };
      }
    },
    [type]
  );

  return { searchLocations };
};
