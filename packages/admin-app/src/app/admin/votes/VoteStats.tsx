'use client';

import React, { useEffect, useState } from 'react';
import { useVote } from '@/hooks/useVote';
import { useAdminPolls } from '@/hooks/useAdminPolls';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface PollStat {
  optionId: string;
  _count: number;
}

export default function VoteStats() {
  const { pollStats, fetchPollStats, isLoading, fetchError } = useVote();
  const { polls, isLoading: isLoadingPolls } = useAdminPolls();
  const [selectedPollNumber, setSelectedPollNumber] = useState<string>('');
  const [stats, setStats] = useState<PollStat[]>([]);

  const fetchPollStatsLocal = async (pollNumber: string) => {
    try {
      const response = await fetch(`/api/votes/${pollNumber}/stats`);
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Error fetching poll stats:', error);
    }
  };

  useEffect(() => {
    if (selectedPollNumber) {
      fetchPollStatsLocal(selectedPollNumber);
    }
  }, [selectedPollNumber]);

  if (isLoading || isLoadingPolls) return <div>Loading...</div>;
  if (fetchError) return <div>Error: {fetchError}</div>;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Vote Statistics</CardTitle>
      </CardHeader>
      <CardContent>
        <Select
          value={selectedPollNumber}
          onValueChange={setSelectedPollNumber}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select a poll" />
          </SelectTrigger>
          <SelectContent>
            {polls.map((poll) => (
              <SelectItem key={poll.id} value={poll.pollNumber}>
                #{poll.pollNumber} - {poll.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {stats && pollStats.length > 0 ? (
          <div className="space-y-4">
            {pollStats.map((stat: PollStat) => (
              <div key={stat.optionId} className="flex items-center justify-between">
                <span className="text-gray-600">Option {stat.optionId}</span>
                <span className="font-semibold">{stat._count} votes</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-gray-500">No votes recorded yet</div>
        )}
      </CardContent>
    </Card>
  );
} 
