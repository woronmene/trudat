'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PieChart } from '@/components/charts/PieChart';
import { CommentSection } from '@/components/comments/CommentSection';
import { UserInviteList } from '@/components/discussion/UserInviteList';
import { Button } from '@/components/ui/button';
import { FiX } from 'react-icons/fi';

interface DiscussionForumProps {
  poll: {
    id: string;
    title: string;
    options: Array<{
      id: string;
      text: string;
      color: string;
      votes: number;
    }>;
    user: {
      id: string;
      name: string;
      image: string;
    };
  };
  inviteLimit: number;
  currentUser: {
    id: string;
    name: string;
    email: string;
  };
}

export default function DiscussionForum({ poll, inviteLimit, currentUser }: DiscussionForumProps) {
  const router = useRouter();
  const [activeUsers, setActiveUsers] = useState<string[]>([]);
  const [invitedUsers, setInvitedUsers] = useState<string[]>([]);

  useEffect(() => {
    // Set up WebSocket connection for real-time updates
    const ws = new WebSocket(process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001');
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'USER_JOINED') {
        setActiveUsers(prev => [...new Set([...prev, data.userId])]);
      } else if (data.type === 'USER_LEFT') {
        setActiveUsers(prev => prev.filter(id => id !== data.userId));
      }
    };

    // Send join message
    ws.send(JSON.stringify({
      type: 'JOIN',
      pollId: poll.id,
      userId: currentUser.id,
    }));

    return () => {
      ws.send(JSON.stringify({
        type: 'LEAVE',
        pollId: poll.id,
        userId: currentUser.id,
      }));
      ws.close();
    };
  }, [poll.id, currentUser.id]);

  const handleClose = () => {
    router.push(`/polls/${poll.id}`);
  };

  const handleInvite = async (userId: string) => {
    if (invitedUsers.length >= inviteLimit) {
      alert(`You can only invite up to ${inviteLimit} users`);
      return;
    }

    try {
      const response = await fetch('/api/discussion/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pollId: poll.id,
          invitedUserId: userId,
        }),
      });

      if (response.ok) {
        setInvitedUsers(prev => [...prev, userId]);
      }
    } catch (error) {
      console.error('Error inviting user:', error);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">{poll.title}</h1>
        <Button variant="ghost" onClick={handleClose}>
          <FiX className="w-5 h-5" />
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <PieChart
            data={poll.options.map(option => ({
              name: option.text,
              value: option.votes,
              color: option.color,
            }))}
          />
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Active Users</h2>
          <UserInviteList
            activeUsers={activeUsers}
            invitedUsers={invitedUsers}
            onInvite={handleInvite}
            inviteLimit={inviteLimit}
          />
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <CommentSection
          pollId={poll.id}
          currentUser={currentUser}
        />
      </div>
    </div>
  );
} 