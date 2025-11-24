import { useState, useEffect } from 'react';

interface DefaultFilterData {
  pollNumber?: string;
  pollTitle?: string;
  locationFilterType: 'GLOBAL' | 'INCLUDE' | 'EXCLUDE' | string;
  locationFilterLocations: string[];
  locationFilterIds: string[];
  markers?: any;
  type: 'poll-specific' | 'global';
  
  // Global specific fields
  pollsWithFilters?: number;
  uniqueLocations?: string[];
  uniqueLocationIds?: string[];
  recentPolls?: Array<{
    pollNumber: string;
    title: string;
    locationFilterType?: string;
    locationsCount: number;
    idsCount: number;
  }>;
}

interface UseDefaultFiltersOptions {
  pollNumber?: string | null;
  enabled?: boolean;
}

export function useDefaultFilters({
  pollNumber = null,
  enabled = true
}: UseDefaultFiltersOptions = {}) {
  const [data, setData] = useState<DefaultFilterData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const fetchDefaultFilters = async () => {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();
        
        if (pollNumber && pollNumber !== 'all') {
          params.append('pollNumber', pollNumber);
        }

        const response = await fetch(`/api/analytics/default-filters?${params.toString()}`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();

        if (result.error) {
          throw new Error(result.error);
        }

        setData(result);

        console.log('🔍 Default filters loaded:', {
          type: result.type,
          pollNumber: result.pollNumber || 'global',
          locationsCount: result.locationFilterLocations?.length || result.uniqueLocations?.length || 0,
          hasMarkers: !!result.markers
        });

      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
        setError(errorMessage);
        setData(null);
        console.error('Error fetching default filters:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDefaultFilters();
  }, [pollNumber, enabled]);

  return {
    data,
    loading,
    error,
    refetch: () => {
      if (enabled) {
        const fetchDefaultFilters = async () => {
          setLoading(true);
          setError(null);

          try {
            const params = new URLSearchParams();
            
            if (pollNumber && pollNumber !== 'all') {
              params.append('pollNumber', pollNumber);
            }

            const response = await fetch(`/api/analytics/default-filters?${params.toString()}`);
            
            if (!response.ok) {
              throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();

            if (result.error) {
              throw new Error(result.error);
            }

            setData(result);

          } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
            setError(errorMessage);
            setData(null);
            console.error('Error fetching default filters:', err);
          } finally {
            setLoading(false);
          }
        };

        fetchDefaultFilters();
      }
    }
  };
} 