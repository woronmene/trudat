'use client';

import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Card } from '@/components/ui/card';
import { useAppName } from '@/config/app-name';

interface Vote {
  id: string;
  optionId: string;
  location: string;
}

interface PollResultsData {
  totalVotes: number;
  optionVotes: Record<string, number>;
  locationData: {
    country: string;
    count: number;
  }[];
}

interface PollResultsProps {
  pollNumber: string;
  options: { id: string; text: string; color: string }[];
  locationFilterType: 'GLOBAL' | 'INCLUDE' | 'EXCLUDE';
  locationFilterLocations: string[];
}

export function PollResults({ 
  pollNumber, 
  options, 
  locationFilterType,
  locationFilterLocations 
}: PollResultsProps) {
  const [votes, setVotes] = useState<Vote[]>([]);
  const [filteredVotes, setFilteredVotes] = useState<Vote[]>([]);
  const [lastAction, setLastAction] = useState<string>('');
  const [results, setResults] = useState<PollResultsData | null>(null);
  const [loading, setLoading] = useState(true);
  const appName = useAppName();

  useEffect(() => {
    const fetchVotes = async () => {
      const response = await fetch(`/api/polls/${pollNumber}/votes`);
      const data = await response.json();
      setVotes(data);
    };
    fetchVotes();
  }, [pollNumber]);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const response = await fetch(`/api/polls/${pollNumber}`);
        const data = await response.json();
        setResults({
          totalVotes: data._count.votes,
          optionVotes: data.options.reduce((acc: Record<string, number>, option: any) => {
            acc[option.id] = option._count.votes;
            return acc;
          }, {}),
          locationData: []
        });
      } catch (error) {
        console.error('Error fetching poll results:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [pollNumber]);

  useEffect(() => {
    if (locationFilterType === 'GLOBAL') {
      setFilteredVotes(votes);
      setLastAction('*Displaying global results');
      return;
    }

    const filtered = votes.filter(vote => {
      const voteLocation = vote.location?.toLowerCase() || '';
      return locationFilterLocations.every(location => {
        const filterLocation = location.toLowerCase();
        if (locationFilterType === 'INCLUDE') {
          return voteLocation.includes(filterLocation);
        } else {
          return !voteLocation.includes(filterLocation);
        }
      });
    });

    setFilteredVotes(filtered);
    
    if (locationFilterType === 'INCLUDE') {
      setLastAction(`*Only displaying results from ${locationFilterLocations.join(', ')}`);
    } else {
      setLastAction(`*Displaying results excluding those from ${locationFilterLocations.join(', ')}`);
    }
  }, [votes, locationFilterType, locationFilterLocations]);

  const voteCounts = options.map(option => ({
    name: option.text,
    votes: filteredVotes.filter(vote => vote.optionId === option.id).length,
  }));

  const totalVotes = filteredVotes.length;
  const uniqueVoters = new Set(filteredVotes.map(vote => vote.id)).size;

  return (
    <Card className="p-6">
      <div className="space-y-1">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Poll Results</h3>
        </div>

        <div className="h-64 relative">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={voteCounts}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="votes" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
          <div className="absolute bottom-2 right-2 text-xs text-gray-400 space-y-1">
            <div>{lastAction}</div>
            <div>© {appName}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-sm text-gray-500">Total Votes</div>
            <div className="text-2xl font-bold">{totalVotes}</div>
          </div>
          <div className="text-center">
            <div className="text-sm text-gray-500">Unique Voters</div>
            <div className="text-2xl font-bold">{uniqueVoters}</div>
          </div>
        </div>
      </div>
    </Card>
  );
} 