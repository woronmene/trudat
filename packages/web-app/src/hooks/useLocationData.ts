import { useState, useEffect } from 'react';

interface LocationData {
  country: string;
  count: number;
  continent?: string;
}

interface LocationResponse {
  success: boolean;
  data: LocationData[];
  metadata: {
    pollNumber: string | null;
    totalLocations: number;
    type: string;
  };
  error?: string;
}

interface UseLocationDataOptions {
  pollNumber?: string | null;
  limit?: number;
  minVotes?: number;
  enabled?: boolean;
}

export function useLocationData({
  pollNumber = null,
  limit = 20,
  minVotes = 1,
  enabled = true
}: UseLocationDataOptions = {}) {
  const [data, setData] = useState<LocationData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<LocationResponse['metadata'] | null>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const fetchLocationData = async () => {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();
        
        if (pollNumber && pollNumber !== 'all') {
          params.append('pollNumber', pollNumber);
        }
        
        params.append('limit', limit.toString());
        params.append('minVotes', minVotes.toString());

        const response = await fetch(`/api/tpv/locations/top?${params.toString()}`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result: LocationResponse = await response.json();

        if (result.success) {
          setData(result.data);
          setMetadata(result.metadata);
        } else {
          throw new Error(result.error || 'Failed to fetch location data');
        }

      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
        setError(errorMessage);
        setData([]);
        setMetadata(null);
        console.error('Error fetching location data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLocationData();
  }, [pollNumber, limit, minVotes, enabled]);

  return {
    data,
    loading,
    error,
    metadata,
    refetch: () => {
      if (enabled) {
        // Trigger a re-fetch by updating a dependency
        const fetchLocationData = async () => {
          setLoading(true);
          setError(null);

          try {
            const params = new URLSearchParams();
            
            if (pollNumber && pollNumber !== 'all') {
              params.append('pollNumber', pollNumber);
            }
            
            params.append('limit', limit.toString());
            params.append('minVotes', minVotes.toString());

            const response = await fetch(`/api/tpv/locations/top?${params.toString()}`);
            
            if (!response.ok) {
              throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result: LocationResponse = await response.json();

            if (result.success) {
              setData(result.data);
              setMetadata(result.metadata);
            } else {
              throw new Error(result.error || 'Failed to fetch location data');
            }

          } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
            setError(errorMessage);
            setData([]);
            setMetadata(null);
            console.error('Error fetching location data:', err);
          } finally {
            setLoading(false);
          }
        };

        fetchLocationData();
      }
    }
  };
} 