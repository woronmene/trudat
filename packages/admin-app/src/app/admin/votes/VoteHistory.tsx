'use client';

import React, { useEffect, useState } from 'react';
import { useVote } from '@/hooks/useVote';
import { useAdminPolls } from '@/hooks/useAdminPolls';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function VoteHistory() {
  const { userVotes, fetchUserVotes, isLoading, fetchError } = useVote();
  const { polls, isLoading: isLoadingPolls } = useAdminPolls();
  const [selectedPollNumber, setSelectedPollNumber] = useState<string>('');
  const [voteHistory, setVoteHistory] = useState<any[]>([]);

  const fetchUserVotesLocal = async (pollNumber: string) => {
    try {
      const response = await fetch(`/api/votes/${pollNumber}/history`);
      const data = await response.json();
      setVoteHistory(data);
    } catch (error) {
      console.error('Error fetching vote history:', error);
    }
  };

  useEffect(() => {
    if (selectedPollNumber) {
      fetchUserVotesLocal(selectedPollNumber);
    }
  }, [selectedPollNumber]);

  if (isLoading || isLoadingPolls) return <div>Loading...</div>;
  if (fetchError) return <div>Error: {fetchError}</div>;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Vote History</CardTitle>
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
        {userVotes.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Option
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Time
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {userVotes.map((vote) => (
                  <tr key={vote.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {vote.userId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {vote.optionId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {vote.latitude.toFixed(4)}, {vote.longitude.toFixed(4)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(vote.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-gray-500">No votes recorded yet</div>
        )}
      </CardContent>
    </Card>
  );
} 
