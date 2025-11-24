'use client';

import React, { useState, useEffect } from 'react';
import { Poll } from '@prisma/client';
import { useTranslation } from '@/contexts/TranslationContext';
import { useRouter } from 'next/navigation';
import { LanguageProvider } from '@/context/LanguageContext';

interface UserPollsDisplayProps {
  userId: string;
  excludePollId?: string;
}

interface PollData {
  id: string;
  title: string;
  description?: string;
  isAnonymous: boolean;
}

interface ApiResponse {
  polls: PollData[];
}

function UserPollsDisplayContent({ userId, excludePollId }: UserPollsDisplayProps) {
  const [polls, setPolls] = useState<PollData[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation();
  const router = useRouter();

  useEffect(() => {
    const fetchPolls = async () => {
      try {
        const response = await fetch(`/api/polls/user/${userId}`);
        if (!response.ok) throw new Error('Failed to fetch polls');
        const data = await response.json();
        setPolls(data.filter((poll: Poll) => poll.id !== excludePollId));
      } catch (error) {
        console.error('Error fetching polls:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPolls();
  }, [userId, excludePollId]);

  if (loading) {
    return <div className="text-center py-4">{t('common.loading')}</div>;
  }

  if (polls.length === 0) {
    return <div className="text-center py-4">{t('userPolls.noPolls')}</div>;
  }

  return (
    <div className="space-y-4">
      {polls.map((poll) => (
        <div
          key={poll.id}
          className="p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
          onClick={() => router.push(`/public/polls/${poll.id}`)}
        >
          <h4 className="font-medium">{poll.title}</h4>
          <p className="text-sm text-gray-500 mt-1 line-clamp-2">
            {poll.description}
          </p>
        </div>
      ))}
    </div>
  );
}

export default function UserPollsDisplay(props: UserPollsDisplayProps) {
  return (
    <LanguageProvider>
      <UserPollsDisplayContent {...props} />
    </LanguageProvider>
  );
} 