"use client";
import React, { useState, useEffect } from 'react';
import { Poll } from '@/types/poll';
import { AlertCircle, Trash2, RefreshCw } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ApiResponse, VotedPollsResponse, RemovePollResponse } from '@/types/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

export default function VotedPollsPage() {
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [pollToRemove, setPollToRemove] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRetrying, setIsRetrying] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchVotedPolls();
  }, []);

  const fetchVotedPolls = async () => {
    try {
      setError(null);
      const response = await fetch('/api/user/voted-polls');
      const data: ApiResponse<VotedPollsResponse> = await response.json();
      
      if ('error' in data) {
        throw new Error(data.error);
      }
      
      setPolls(data.data.polls.sort((a: Poll, b: Poll) => a.title.localeCompare(b.title)));
    } catch (error) {
      console.error('Error fetching voted polls:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch voted polls');
      toast({
        title: 'Error',
        description: 'Failed to load voted polls',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
      setIsRetrying(false);
    }
  };

  const handleRetry = () => {
    setIsRetrying(true);
    fetchVotedPolls();
  };

  const handleRemoveFromList = async (pollNumber: string) => {
    try {
      const response = await fetch(`/api/user/voted-polls/${pollNumber}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to remove poll from list');
      }

      setPolls(polls.filter(poll => poll.secureHash !== pollNumber));
      toast({
        title: 'Success',
        description: 'Poll removed from your voted list',
      });
    } catch (error) {
      console.error('Error removing poll from list:', error);
      toast({
        title: 'Error',
        description: 'Failed to remove poll from list',
        variant: 'destructive',
      });
    }
    setPollToRemove(null);
  };

  if (loading) {
    return (
      <div className="container py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Voted Polls</h1>
          {error && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRetry}
              disabled={isRetrying}
              className="text-muted-foreground hover:text-foreground"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isRetrying ? 'animate-spin' : ''}`} />
              Retry
            </Button>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-md bg-destructive/10 text-destructive text-sm flex items-center">
            <AlertCircle className="h-4 w-4 mr-2 flex-shrink-0" />
            {error}
          </div>
        )}
        
        <div className="flex items-center justify-center py-8 text-muted-foreground">
          <RefreshCw className="h-5 w-5 animate-spin mr-2" />
          Loading polls...
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <Card>
        <CardHeader>
          <CardTitle>Voted Polls</CardTitle>
        </CardHeader>
        <CardContent>
          {polls.length === 0 ? (
            <p className="text-center text-gray-500">You haven't voted on any polls yet.</p>
          ) : (
            <div className="space-y-4">
              {polls.map((poll) => {
                const isArchived = poll.status === 'archived';
                const isEnded = poll.status === 'ended';

                return (
                  <div
                    key={poll.secureHash}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div>
                      <h3 className="font-medium">#{poll.pollNumber} - {poll.title}</h3>
                      <p className="text-sm text-gray-500">
                        Voted on {new Date(poll.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <Button
                        variant="outline"
                        onClick={() => handleRemoveFromList(poll.secureHash)}
                      >
                        Remove
                      </Button>
                      <Button
                        variant="default"
                        onClick={() => window.location.href = `/polls/${poll.secureHash}`}
                      >
                        View Poll
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
} 