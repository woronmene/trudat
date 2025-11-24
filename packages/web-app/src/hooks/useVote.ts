import { useState } from 'react';
import { useSession } from 'next-auth/react';

interface VoteData {
  pollNumber: string;
  optionId: string;
  latitude: number;
  longitude: number;
  metadata?: Record<string, any>;
}

interface VoteStats {
  optionId: string;
  _count: number;
}

interface VoteLocation {
  latitude: number;
  longitude: number;
  optionId: string;
  createdAt: Date;
}

interface UseVoteReturn {
  // Vote recording
  recordVote: (data: VoteData) => Promise<void>;
  isRecording: boolean;
  recordError: string | null;

  // Vote fetching
  userVotes: any[];
  pollStats: VoteStats[];
  locationData: VoteLocation[];
  isLoading: boolean;
  fetchError: string | null;

  // Fetch functions
  fetchUserVotes: (pollNumber: string) => Promise<void>;
  fetchPollStats: (pollNumber: string) => Promise<void>;
  fetchLocationData: (pollNumber: string) => Promise<void>;
}

export function useVote(): UseVoteReturn {
  const { data: session } = useSession();
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [recordError, setRecordError] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [userVotes, setUserVotes] = useState<any[]>([]);
  const [pollStats, setPollStats] = useState<VoteStats[]>([]);
  const [locationData, setLocationData] = useState<VoteLocation[]>([]);

  const recordVote = async (data: VoteData) => {
    if (!session?.user) {
      setRecordError('You must be logged in to vote');
      return;
    }

    setIsRecording(true);
    setRecordError(null);

    try {
      const response = await fetch('/api/votes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        
        // Check for demographics requirements
        if (error.error === 'Demographics required for voting') {
          throw new Error(error.details?.message || 'Please complete your profile with age and gender to vote');
        }
        
        throw new Error(error.message || 'Failed to record vote');
      }

      // Refresh user's votes after recording
      await fetchUserVotes(data.pollNumber);
    } catch (error: any) {
      setRecordError(error.message);
    } finally {
      setIsRecording(false);
    }
  };

  const fetchUserVotes = async (pollNumber: string) => {
    if (!session?.user) return;

    setIsLoading(true);
    setFetchError(null);

    try {
      const response = await fetch(`/api/votes?pollNumber=${pollNumber}&type=user`);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch votes');
      }
      const data = await response.json();
      setUserVotes(data);
    } catch (error: any) {
      setFetchError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPollStats = async (pollNumber: string) => {
    if (!session?.user) return;

    setIsLoading(true);
    setFetchError(null);

    try {
      const response = await fetch(`/api/votes?pollNumber=${pollNumber}&type=stats`);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch stats');
      }
      const data = await response.json();
      setPollStats(data);
    } catch (error: any) {
      setFetchError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchLocationData = async (pollNumber: string) => {
    if (!session?.user) return;

    setIsLoading(true);
    setFetchError(null);

    try {
      const response = await fetch(`/api/votes?pollNumber=${pollNumber}&type=location`);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch location data');
      }
      const data = await response.json();
      setLocationData(data);
    } catch (error: any) {
      setFetchError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    recordVote,
    isRecording,
    recordError,
    userVotes,
    pollStats,
    locationData,
    isLoading,
    fetchError,
    fetchUserVotes,
    fetchPollStats,
    fetchLocationData,
  };
} 