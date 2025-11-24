import { useState, useEffect } from 'react';
import { getAds } from '@/api/ads';
import type { Ad } from '@/types/ads';

export function useAds() {
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchAds() {
      try {
        const fetchedAds = await getAds();
        // Filter active ads and sort by priority
        const activeAds = fetchedAds
          .filter(ad => ad.status === 'active' && ad.approvalStatus === 'approved')
          .sort((a, b) => (b.priority || 0) - (a.priority || 0));
        setAds(activeAds);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to fetch ads'));
      } finally {
        setLoading(false);
      }
    }

    fetchAds();
  }, []);

  return { ads, loading, error };
} 