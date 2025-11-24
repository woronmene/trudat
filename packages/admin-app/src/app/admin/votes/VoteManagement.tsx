'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface VoteManagementProps {}

interface User {
  id: string;
  username: string;
  email: string;
  lastVoteLocation?: {
    latitude: number;
    longitude: number;
    pollNumber: string;
    createdAt: string;
  };
}

interface Poll {
  id: string;
  pollNumber: string;
  title: string;
  options: {
    id: string;
    text: string;
  }[];
}

export function VoteManagement({}: VoteManagementProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [selectedPoll, setSelectedPoll] = useState<string>('');
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('assign');
  const { toast } = useToast();

  useEffect(() => {
    fetchUsers();
    fetchPolls();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin/users');
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({
        title: 'Error',
        description: 'Failed to load users',
        variant: 'destructive',
      });
    }
  };

  const fetchPolls = async () => {
    try {
      const response = await fetch('/api/admin/polls');
      if (response.ok) {
        const data = await response.json();
        setPolls(data);
      }
    } catch (error) {
      console.error('Error fetching polls:', error);
      toast({
        title: 'Error',
        description: 'Failed to load polls',
        variant: 'destructive',
      });
    }
  };

  const handleAssignVote = async () => {
    if (!selectedUser || !selectedPoll || !selectedOption || !reason) {
      toast({
        title: 'Error',
        description: 'Please fill in all fields',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    try {
      const user = users.find(u => u.id === selectedUser);
      if (!user?.lastVoteLocation) {
        toast({
          title: 'Error',
          description: 'User has no previous vote location',
          variant: 'destructive',
        });
        return;
      }

      const response = await fetch('/api/admin/votes/assign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: selectedUser,
          pollNumber: selectedPoll,
          optionId: selectedOption,
          latitude: user.lastVoteLocation.latitude,
          longitude: user.lastVoteLocation.longitude,
          reason,
        }),
      });

      if (response.ok) {
        toast({
          title: 'Success',
          description: 'Vote assigned successfully',
        });
        setSelectedUser('');
        setSelectedPoll('');
        setSelectedOption('');
        setReason('');
      } else {
        const data = await response.json();
        throw new Error(data.error || 'Failed to assign vote');
      }
    } catch (error) {
      console.error('Error assigning vote:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to assign vote',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleModerateVote = async (voteId: string, action: 'remove' | 'flag' | 'restore') => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/admin/votes/moderate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          voteId,
          action,
          reason,
        }),
      });

      if (response.ok) {
        toast({
          title: 'Success',
          description: `Vote ${action}ed successfully`,
        });
        setReason('');
      } else {
        const data = await response.json();
        throw new Error(data.error || `Failed to ${action} vote`);
      }
    } catch (error) {
      console.error('Error moderating vote:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : `Failed to ${action} vote`,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const selectedPollData = polls.find(p => p.pollNumber === selectedPoll);

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="assign">Assign Votes</TabsTrigger>
        <TabsTrigger value="moderate">Moderate Votes</TabsTrigger>
        <TabsTrigger value="settings">Voting Settings</TabsTrigger>
      </TabsList>

      <TabsContent value="assign" className="space-y-4">
        <Alert>
          <AlertDescription>
            Assign votes to users based on their last vote location. This is useful for correcting data or testing purposes.
          </AlertDescription>
        </Alert>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="user">Select User</Label>
            <Select value={selectedUser} onValueChange={setSelectedUser}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a user" />
              </SelectTrigger>
              <SelectContent>
                {users.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.username} ({user.email})
                    {user.lastVoteLocation && (
                      <span className="text-xs text-gray-500 ml-2">
                        - Last vote: {user.lastVoteLocation.pollNumber}
                      </span>
                    )}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="poll">Select Poll</Label>
            <Select value={selectedPoll} onValueChange={setSelectedPoll}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a poll" />
              </SelectTrigger>
              <SelectContent>
                {polls.map((poll) => (
                  <SelectItem key={poll.pollNumber} value={poll.pollNumber}>
                    #{poll.pollNumber} - {poll.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {selectedPollData && (
          <div>
            <Label htmlFor="option">Select Option</Label>
            <Select value={selectedOption} onValueChange={setSelectedOption}>
              <SelectTrigger>
                <SelectValue placeholder="Choose an option" />
              </SelectTrigger>
              <SelectContent>
                {selectedPollData.options.map((option) => (
                  <SelectItem key={option.id} value={option.id}>
                    {option.text}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <div>
          <Label htmlFor="reason">Reason for Assignment</Label>
          <Textarea
            id="reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain why this vote is being assigned..."
            rows={3}
          />
        </div>

        <Button 
          onClick={handleAssignVote} 
          disabled={isLoading || !selectedUser || !selectedPoll || !selectedOption || !reason}
          className="w-full"
        >
          {isLoading ? 'Assigning...' : 'Assign Vote'}
        </Button>
      </TabsContent>

      <TabsContent value="moderate" className="space-y-4">
        <Alert>
          <AlertDescription>
            Moderate votes by removing, flagging, or restoring them. This helps maintain data integrity.
          </AlertDescription>
        </Alert>

        <div>
          <Label htmlFor="moderation-reason">Reason for Moderation</Label>
          <Textarea
            id="moderation-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain the reason for moderation..."
            rows={3}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button 
            onClick={() => handleModerateVote('vote-id', 'remove')}
            disabled={isLoading || !reason}
            variant="destructive"
          >
            Remove Vote
          </Button>
          <Button 
            onClick={() => handleModerateVote('vote-id', 'flag')}
            disabled={isLoading || !reason}
            variant="outline"
          >
            Flag Vote
          </Button>
          <Button 
            onClick={() => handleModerateVote('vote-id', 'restore')}
            disabled={isLoading || !reason}
            variant="secondary"
          >
            Restore Vote
          </Button>
        </div>
      </TabsContent>

      <TabsContent value="settings" className="space-y-4">
        <Alert>
          <AlertDescription>
            Configure voting settings and rules for the platform.
          </AlertDescription>
        </Alert>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="max-votes">Max Votes per User per Poll</Label>
            <Input
              id="max-votes"
              type="number"
              placeholder="10"
              defaultValue="10"
            />
          </div>

          <div>
            <Label htmlFor="vote-cooldown">Vote Cooldown (seconds)</Label>
            <Input
              id="vote-cooldown"
              type="number"
              placeholder="30"
              defaultValue="30"
            />
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="require-location"
            defaultChecked
            className="rounded"
          />
          <Label htmlFor="require-location">Require location for voting</Label>
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="require-verification"
            defaultChecked
            className="rounded"
          />
          <Label htmlFor="require-verification">Require phone verification for voting</Label>
        </div>

        <Button className="w-full">
          Save Settings
        </Button>
      </TabsContent>
    </Tabs>
  );
} 
