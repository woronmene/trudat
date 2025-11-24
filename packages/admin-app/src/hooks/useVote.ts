import { useState, useCallback } from 'react';

export function useVote() {
  const [userVotes, setUserVotes] = useState<any[]>([]);
  const [pollStats, setPollStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const fetchUserVotes = useCallback(async (pollNumber: string) => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const response = await fetch(`/api/admin/votes/${pollNumber}/history`);
      if (!response.ok) throw new Error('Failed to fetch user votes');
      const data = await response.json();
      setUserVotes(data);
    } catch (error) {
      setFetchError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchPollStats = useCallback(async (pollNumber: string) => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const response = await fetch(`/api/admin/votes/${pollNumber}/stats`);
      if (!response.ok) throw new Error('Failed to fetch poll stats');
      const data = await response.json();
      setPollStats(data);
    } catch (error) {
      setFetchError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    userVotes,
    pollStats,
    isLoading,
    fetchError,
    fetchUserVotes,
    fetchPollStats,
  };
}
