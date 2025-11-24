import { formatDistanceToNow } from 'date-fns';
import { MessageSquare } from 'lucide-react';
import { Tooltip } from './ui/tooltip';
import { useTranslation } from '@/lib/i18n/useTranslation';

interface ForumReplyProps {
  reply: {
    id: string;
    content: string;
    createdAt: string;
    isMigrated?: boolean;
    author: {
      username: string;
      userLevel: number;
    };
  };
}

export function ForumReply({ reply }: ForumReplyProps) {
  const { t } = useTranslation();

  return (
    <div className="bg-[#2A2A2A] rounded-lg p-4 mb-4 border border-[#3A3A3A]">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-white">{reply.author.username}</span>
          <span className="text-xs text-gray-400">{t('forum.userLevel')} {reply.author.userLevel}</span>
          {reply.isMigrated && (
            <Tooltip content={t('forum.migratedFromPollComments')}>
              <MessageSquare className="w-4 h-4 text-blue-400" />
            </Tooltip>
          )}
        </div>
        <span className="text-xs text-gray-400">
          {formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true })}
        </span>
      </div>
      <p className="text-sm text-gray-200 whitespace-pre-wrap">{reply.content}</p>
    </div>
  );
} 