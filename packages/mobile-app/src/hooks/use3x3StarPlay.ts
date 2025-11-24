import { useState, useEffect } from 'react';
import { check3x3StarPlay } from '../api/qualityScore';
import { Poll } from '../types/poll';

interface Use3x3StarPlayResult {
  isQualified: boolean;
  qualifiedPolls: Poll[];
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export const use3x3StarPlay = (userId: string): Use3x3StarPlayResult => {
  const [isQualified, setIsQualified] = useState(false);
  const [qualifiedPolls, setQualifiedPolls] = useState<Poll[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchQualification = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await check3x3StarPlay(userId);
      setIsQualified(result.isQualified);
      setQualifiedPolls(result.qualifiedPolls);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to check 3x3StarPlay qualification'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchQualification();
  }, [userId]);

  return {
    isQualified,
    qualifiedPolls,
    isLoading,
    error,
    refetch: fetchQualification,
  };
}; 