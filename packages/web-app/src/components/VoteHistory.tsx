'use client';

import React, { useState, useEffect } from 'react';
import { FiClock, FiChevronDown, FiChevronUp } from 'react-icons/fi';

interface VoteHistoryProps {
  pollNumber: string;
  selectedDate: Date;
  startDate: Date;
  endDate: Date;
}

interface VoteData {
  timestamp: string;
  count: number;
  optionId: string;
  optionText: string;
}

export default function VoteHistory({ pollNumber, selectedDate, startDate, endDate }: VoteHistoryProps) {
  const [voteData, setVoteData] = useState<VoteData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchVoteHistory = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(
          `/api/public/polls/${pollNumber}/analytics?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`
        );
        if (!response.ok) {
          throw new Error('Failed to fetch vote history');
        }
        const data = await response.json();
        setVoteData(data.timeDistribution || []);
      } catch (error) {
        setError('Failed to load vote history');
      } finally {
        setIsLoading(false);
      }
    };
    
    if (pollNumber && pollNumber !== 'all') {
      fetchVoteHistory();
    }
  }, [pollNumber, startDate, endDate]);

  if (error) {
    return (
      <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 text-red-200">
        {error}
      </div>
    );
  }

  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-lg p-4">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between text-white"
      >
        <div className="flex items-center space-x-2">
          <FiClock className="w-5 h-5" />
          <span className="font-medium">Vote History</span>
        </div>
        {isExpanded ? (
          <FiChevronUp className="w-5 h-5" />
        ) : (
          <FiChevronDown className="w-5 h-5" />
        )}
      </button>

      {isExpanded && (
        <div className="mt-4 space-y-3">
          {isLoading ? (
            <div className="text-white/70">Loading vote history...</div>
          ) : voteData.length === 0 ? (
            <div className="text-white/70">
              No vote data available for this poll.
            </div>
          ) : (
            <div className="space-y-2">
              {voteData.slice(-10).map((vote, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-white/5 rounded-lg"
                >
                  <div>
                    <span className="text-white font-medium">{vote.optionText}</span>
                    <span className="text-sm text-white/70 ml-2">
                      {new Date(vote.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <span className="text-sm text-white/80 bg-blue-600 px-2 py-1 rounded">
                    {vote.count} votes
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
} 
