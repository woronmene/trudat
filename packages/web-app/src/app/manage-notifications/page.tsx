'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Bell, Trash2, User, Calendar } from 'lucide-react';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

interface PollSubscription {
  id: string;
  pollNumber: string;
  poll: {
    id: string;
    title: string;
    createdAt: string;
    user: {
      username: string;
    };
  };
  createdAt: string;
}

export default function ManageNotificationsPage() {
  const { data: session } = useSession();
  const [subscriptions, setSubscriptions] = useState<PollSubscription[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (session?.user) {
      fetchSubscriptions();
    }
  }, [session]);

  const fetchSubscriptions = async () => {
    try {
      const response = await fetch('/api/notifications/poll-subscriptions');
      if (!response.ok) throw new Error('Failed to fetch subscriptions');
      const data = await response.json();
      setSubscriptions(data);
    } catch (error) {
      toast.error('Failed to load subscriptions');
    } finally {
      setIsLoading(false);
    }
  };

  const unsubscribeFromPoll = async (pollNumber: string) => {
    try {
      const response = await fetch(`/api/public/polls/${pollNumber}/notifications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: false }),
      });

      if (!response.ok) throw new Error('Failed to unsubscribe');
      
      setSubscriptions(subscriptions.filter(sub => sub.pollNumber !== pollNumber));
      toast.success('Unsubscribed from poll notifications');
    } catch (error) {
      toast.error('Failed to unsubscribe');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-white">Loading subscriptions...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white">Manage Poll Notifications</h1>
          <Link 
            href="/notifications" 
            className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
          >
            View All Notifications
          </Link>
        </div>

        <div className="space-y-4">
          {subscriptions.length === 0 ? (
            <div className="text-center text-gray-400 py-8">
              <Bell className="w-16 h-16 mx-auto mb-4 text-gray-600" />
              <p className="text-lg">No poll notifications subscribed</p>
              <p className="text-sm">You'll see polls you've subscribed to here</p>
            </div>
          ) : (
            subscriptions.map((subscription) => (
              <div
                key={subscription.id}
                className="p-4 rounded-lg bg-gray-800 border border-gray-700"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <Bell className="w-5 h-5 text-blue-500" />
                      <h3 className="text-white font-medium">
                        <Link 
                          href={`/polls/${subscription.pollNumber}`}
                          className="hover:text-blue-400 transition-colors"
                        >
                          {subscription.poll.title}
                        </Link>
                      </h3>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-400">
                      <div className="flex items-center space-x-1">
                        <User className="w-4 h-4" />
                        <span>{subscription.poll.user.username}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>Subscribed {new Date(subscription.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => unsubscribeFromPoll(subscription.pollNumber)}
                    className="p-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors"
                    title="Unsubscribe from notifications"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
} 