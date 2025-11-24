import { FiPlay } from 'react-icons/fi';
import { useTranslation } from '@/contexts/TranslationContext';

interface CommentProps {
  id: string;
  content: string;
  author: {
    id: string;
    name: string;
    activePollsCount: number;
  };
  createdAt: string;
  onShowUserPolls: (userId: string) => void;
}

export default function Comment({ id, content, author, createdAt, onShowUserPolls }: CommentProps) {
  const { t } = useTranslation();

  return (
    <div className="border-b py-4">
      <div className="flex items-center gap-2">
        <span className="font-medium">{author.name}</span>
        {author.activePollsCount > 5 && (
          <button
            onClick={() => onShowUserPolls(author.id)}
            className="p-1 hover:bg-gray-100 rounded-full"
            aria-label={t('userPolls.viewPolls')}
          >
            <FiPlay className="w-4 h-4 text-blue-500" />
          </button>
        )}
        <span className="text-sm text-gray-500">
          {new Date(createdAt).toLocaleDateString()}
        </span>
      </div>
      <p className="mt-2 text-gray-700">{content}</p>
    </div>
  );
} 