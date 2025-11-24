import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';
import { ForumBookmarkButton } from './polls/ForumBookmarkButton';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';

interface ForumPollCardProps {
  poll: {
    id: string;
    title: string;
    status: string;
    isAnonymous: boolean;
    createdAt?: string | Date;
    totalVotes?: number;
    uniqueVoters?: number;
    secureHash: string;
    options?: Array<{
      id: string;
      text: string;
      votes?: number;
    }>;
  };
  author: {
    username: string;
  };
  forumId?: string;
}

export function ForumPollCard({ poll, author, forumId }: ForumPollCardProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const options = poll.options || [];
  const computedTotalVotes =
    typeof poll.totalVotes === 'number' ? poll.totalVotes : options.reduce((sum, o) => sum + (o.votes || 0), 0);

  // Safely format createdAt
  const createdAtDate = poll.createdAt ? new Date(poll.createdAt) : null;
  const createdAtLabel = createdAtDate && !isNaN(createdAtDate.getTime())
    ? formatDistanceToNow(createdAtDate, { addSuffix: true })
    : '';

  return (
    <div className="rounded-lg p-4 mb-4" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.borderHover, borderWidth: '1px' }}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <h1 className="text-xl font-semibold" style={{ color: colors.text.primary }}>{poll.title}</h1>
          <span className={`px-3 py-1 text-sm font-medium rounded-full text-white ${
            poll.status === 'live' ? 'bg-blue-600' :
            poll.status === 'ended' ? 'bg-red-600' :
            'bg-gray-600'
          }`}>
            {poll.status === 'ended' ? t('forum.poll.status.ended') : poll.status}
          </span>
        </div>
        <div className="flex items-center space-x-2">
          {forumId && (
            <ForumBookmarkButton forumId={forumId} />
          )}
          {poll.status !== 'archived' && (
            <a 
              href={`/polls/${poll.secureHash}`}
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-red-500 rounded-md hover:bg-red-600 transition-colors"
            >
              {t('forum.poll.goToPoll')}
            </a>
          )}
        </div>
      </div>
      
      {/* Poll Options */}
      {options.length > 0 && (
        <div className="grid grid-cols-2 gap-2 mb-4">
          {options.map((option) => {
            const optionVotes = option.votes || 0;
            const percentage = computedTotalVotes > 0 
              ? Math.round((optionVotes / computedTotalVotes) * 100) 
              : 0;
            return (
              <div key={option.id} className="flex items-center justify-between p-2.5 rounded" style={{ backgroundColor: colors.background.tertiary }}>
                <span className="text-sm font-medium truncate pr-2" style={{ color: colors.text.primary }}>{option.text}</span>
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium" style={{ color: colors.text.secondary }}>{optionVotes.toLocaleString()}</span>
                  <span className="text-sm font-medium" style={{ color: colors.text.tertiary }}>({percentage}%)</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Poll Metadata */}
      <div className="flex flex-wrap items-center justify-between text-sm" style={{ color: colors.text.tertiary }}>
        <div className="flex items-center">
          <span>{t('forum.poll.createdBy')} {author?.username || t('forum.anonymous')} {createdAtLabel}</span>
        </div>
        <div className="flex items-center">
          <span>{t('forum.poll.uniqueVoters')}: {poll.uniqueVoters?.toLocaleString() || 0}</span>
        </div>
      </div>
    </div>
  );
} 