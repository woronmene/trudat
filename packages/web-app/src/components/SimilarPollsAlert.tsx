import React, { useState, useEffect } from 'react';
import { FiAlertTriangle, FiX } from 'react-icons/fi';
import { useTheme } from '@/contexts/ThemeContext';

interface SimilarPollsAlertProps {
  title: string;
  onSelectPoll: (pollNumber: string) => void;
}

interface SimilarPoll {
  id: string;
  title: string;
  userPollNumber: string;
  similarity: number;
}

export default function SimilarPollsAlert({ title, onSelectPoll }: SimilarPollsAlertProps) {
  const { colors } = useTheme();
  const [similarPolls, setSimilarPolls] = useState<SimilarPoll[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const fetchSimilarPolls = async () => {
      if (!title.trim()) return;
      
      setIsLoading(true);
      try {
        const response = await fetch(`/api/polls/similar?title=${encodeURIComponent(title)}`);
        if (response.ok) {
          const data = await response.json();
          setSimilarPolls(data);
        }
      } catch (error) {
        console.error('Error fetching similar polls:', error);
      } finally {
        setIsLoading(false);
      }
    };

    const debounceTimer = setTimeout(fetchSimilarPolls, 500);
    return () => clearTimeout(debounceTimer);
  }, [title]);

  if (!title.trim() || similarPolls.length === 0) return null;

  return (
    <div className="rounded-lg p-4" style={{ backgroundColor: colors.status.warning + '20', borderColor: colors.status.warning + '50', borderWidth: '1px' }}>
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3">
          <FiAlertTriangle className="w-5 h-5 mt-0.5" style={{ color: colors.status.warning }} />
          <div>
            <h3 className="text-sm font-medium" style={{ color: colors.text.primary }}>
              Similar polls found
            </h3>
            <p className="text-sm mt-1" style={{ color: colors.text.secondary }}>
              Consider checking these similar polls before creating a new one
            </p>
          </div>
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          style={{ color: colors.text.tertiary }}
          onMouseEnter={(e) => e.currentTarget.style.color = colors.text.primary}
          onMouseLeave={(e) => e.currentTarget.style.color = colors.text.tertiary}
        >
          <FiX className="w-5 h-5" />
        </button>
      </div>

      {isExpanded && (
        <div className="mt-4 space-y-2">
          {isLoading ? (
            <div className="text-sm" style={{ color: colors.text.secondary }}>Loading similar polls...</div>
          ) : (
            similarPolls.map((poll) => (
              <button
                key={poll.id}
                onClick={() => onSelectPoll(poll.userPollNumber)}
                className="w-full text-left p-2 rounded transition-colors"
                style={{ backgroundColor: colors.status.warning + '10' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.status.warning + '20'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.status.warning + '10'}
              >
                <div className="text-sm" style={{ color: colors.text.primary }}>{poll.title}</div>
                <div className="text-xs mt-1" style={{ color: colors.text.secondary }}>
                  {Math.round(poll.similarity * 100)}% similar
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
} 