'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import dynamic from 'next/dynamic';

// Dynamically import the map component to avoid SSR issues
const Map = dynamic(() => import('@/components/Map'), {
  ssr: false,
  loading: () => <div className="h-[400px] flex items-center justify-center">Loading map...</div>
});

interface VoteLocation {
  id: string;
  latitude: number;
  longitude: number;
  count: number;
  option: {
    text: string;
  };
}

interface Poll {
  id: string;
  secureHash: string;
  pollNumber: string;
  title: string;
}

export default function VoteMap() {
  const [selectedPollNumber, setSelectedPollNumber] = useState<string>('all');
  const [polls, setPolls] = useState<Poll[]>([]);
  const [locations, setLocations] = useState<VoteLocation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchPolls();
  }, []);

  useEffect(() => {
    if (polls.length > 0) {
      fetchVoteLocations();
    }
  }, [selectedPollNumber, polls]);

  const fetchPolls = async () => {
    try {
      const response = await fetch('/api/admin/polls');
      const data = await response.json();
      setPolls(data);
    } catch (error) {
      console.error('Error fetching polls:', error);
      toast({
        title: 'Error',
        description: 'Failed to load polls',
        variant: 'destructive',
      });
    }
  };

  const fetchVoteLocations = async () => {
    try {
      setIsLoading(true);
      const url = selectedPollNumber === 'all'
        ? '/api/admin/votes/locations'
        : `/api/admin/votes/${selectedPollNumber}/locations`;
      
      const response = await fetch(url);
      const data = await response.json();
      setLocations(data);
    } catch (error) {
      console.error('Error fetching vote locations:', error);
      toast({
        title: 'Error',
        description: 'Failed to load vote locations',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Vote Locations</CardTitle>
          <Select
            value={selectedPollNumber}
            onValueChange={setSelectedPollNumber}
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Select a poll" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Polls</SelectItem>
              {polls.map((poll) => (
                <SelectItem key={poll.pollNumber} value={poll.pollNumber}>
                  #{poll.pollNumber} - {poll.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-[400px] flex items-center justify-center">
            Loading vote locations...
          </div>
        ) : locations.length === 0 ? (
          <div className="h-[400px] flex items-center justify-center text-gray-500">
            No vote locations found
          </div>
        ) : (
          <div className="h-[400px]">
            <Map data={locations} />
          </div>
        )}
      </CardContent>
    </Card>
  );
} 
