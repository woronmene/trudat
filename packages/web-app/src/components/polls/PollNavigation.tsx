'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';
import { 
  FiTrendingUp, 
  FiClock, 
  FiMessageSquare, 
  FiUser, 
  FiShare2, 
  FiBookmark, 
  FiFlag, 
  FiMoreHorizontal,
  FiThumbsUp, 
  FiThumbsDown, 
  FiBell, 
  FiCode, 
  FiImage, 
  FiVideo, 
  FiBarChart2, 
  FiMessageCircle,
  FiArrowUp 
} from 'react-icons/fi';
import { EndedBadge } from '@/components/EndedBadge';
import debounce from 'lodash/debounce';
import { formatDistanceToNow } from 'date-fns';

interface SuggestedPoll {
  id: string;
  title: string;
  description?: string;
  userPollNumber: string;
  createdAt: string;
  isAnonymous: boolean;
  qualityScore?: number;
  status?: string;
  user: {
    username: string;
  };
  _count: {
    votes: number;
    comments: number;
  };
  secureHash: string;
}

interface CategoryGroup {
  category: string;
  categoryId?: string;
  polls: SuggestedPoll[];
}

interface ApiResponse {
  polls?: SuggestedPoll[];
}

interface SidebarProps {
  currentPollId?: string;
  userId?: string;
}

export default function Sidebar({ currentPollId, userId }: SidebarProps) {
  const { data: session } = useSession();
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [selectedTab, setSelectedTab] = useState('All');
  const tabMapping = {
    [t('categories.all')]: 'All',
    [t('categories.trending')]: 'Trending',
    [t('categories.popular')]: 'Popular',
    [t('categories.forYou')]: 'For You'
  };
  const [suggestedPolls, setSuggestedPolls] = useState<CategoryGroup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const fetchTimeoutRef = useRef<NodeJS.Timeout>();

  // Memoize the user ID to prevent unnecessary re-renders
  const effectiveUserId = useMemo(() => userId || session?.user?.id, [userId, session?.user?.id]);

  // Add scroll handler
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatCompactDate = (date: Date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}d`;
    if (diffInSeconds < 31536000) return `${Math.floor(diffInSeconds / 2592000)}mo`;
    return `${Math.floor(diffInSeconds / 31536000)}y`;
  };

  // Add useEffect to trigger fetch when tab changes
  useEffect(() => {
    const fetchSuggestedPolls = async () => {
      if (!currentPollId) return;
      
      setIsLoading(true);
      setError(null);
      
      try {
        const params = new URLSearchParams({
          excludePollId: currentPollId,
          tab: tabMapping[selectedTab] || selectedTab,
          limit: '20',
          _t: Date.now().toString(), // Cache-busting parameter
          ...(currentPollId && { currentPollId }),
        });

        const response = await fetch(`/api/public/polls/suggested?${params}`, {
          cache: 'no-store' // Ensure no caching
        });
        if (!response.ok) {
          // If there's an error, set empty polls array instead of throwing
          setSuggestedPolls([{
            category: selectedTab,
            polls: []
          }]);
          return;
        }
        
        const data = await response.json();
        setSuggestedPolls(data);
      } catch (err) {
        // On error, set empty polls array instead of error state
        setSuggestedPolls([{
          category: selectedTab,
          polls: []
        }]);
        // Only log error if not on welcome page
        if (!window.location.pathname.includes('/welcome')) {
          console.error('Error fetching suggested polls:', err);
        }
      } finally {
        setIsLoading(false);
      }
    };

    // Clear any existing timeout
    if (fetchTimeoutRef.current) {
      clearTimeout(fetchTimeoutRef.current);
    }

    // Fetch immediately when tab changes
    fetchSuggestedPolls();
  }, [selectedTab, currentPollId]); // Add selectedTab to dependencies

  return (
    <div className="w-full max-w-sm flex-shrink-0">
      <div className="sticky top-24 mt-8 space-y-6">
        {/* Category Section */}
        <div className="space-y-2">
          <h2 className="text-sm font-semibold px-1" style={{ color: colors.text.secondary }}>{t('categories.title')}</h2>
          <div className="rounded-lg p-2" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.borderHover, borderWidth: '1px' }}>
            <div className="flex gap-1.5">
              {[t('categories.all'), t('categories.trending'), t('categories.popular'), t('categories.forYou')].map((tab) => (
                <button
                  key={tab}
                  onClick={() => {
                    if (tab === t('categories.forYou') && !session?.user) {
                      return;
                    }
                    setSelectedTab(tab);
                  }}
                  className="relative flex-1 px-2.5 py-1.5 rounded-md transition-all text-sm font-medium truncate"
                  style={{
                    backgroundColor: selectedTab === tab 
                      ? colors.brand.primary 
                      : tab === t('categories.forYou') && !session?.user
                        ? colors.background.tertiary 
                        : colors.background.secondary,
                    color: selectedTab === tab 
                      ? colors.text.inverse 
                      : tab === t('categories.forYou') && !session?.user
                        ? colors.text.tertiary 
                        : colors.text.secondary,
                    cursor: tab === t('categories.forYou') && !session?.user ? 'not-allowed' : 'pointer'
                  }}
                >
                  {tab}
                  {tab === t('categories.forYou') && !session?.user && (
                    <div className="fixed transform -translate-y-full -translate-x-1/2 text-xs px-3 py-2 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-[9999]"
                      style={{ backgroundColor: colors.background.card, color: colors.text.primary, borderColor: colors.ui.borderHover, borderWidth: '1px' }}>
                      {t('categories.signInTooltip')}
                      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 rotate-45 w-2 h-2" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.borderHover }}></div>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Suggested Polls Section */}
        <div className="space-y-2">
          <h2 className="text-sm font-semibold px-1" style={{ color: colors.text.secondary }}>{t('suggestedPolls.title')}</h2>
          {isLoading ? (
            <div className="flex justify-center py-3">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2" style={{ borderBottomColor: colors.brand.primary }}></div>
            </div>
          ) : !suggestedPolls || suggestedPolls.length === 0 || (suggestedPolls[0] && suggestedPolls[0].polls && suggestedPolls[0].polls.length === 0) ? (
            <div className="rounded-lg p-4 text-center" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.borderHover, borderWidth: '1px', color: colors.text.secondary }}>
              {t('suggestedPolls.noPollsAvailable')}
            </div>
          ) : (
            <div className="space-y-2">
              {suggestedPolls.map((group) => (
                <div key={group.categoryId || group.category} className="space-y-2">
                  {!group.polls || group.polls.length === 0 ? (
                    <div className="text-center py-4 rounded-lg" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.borderHover, borderWidth: '1px', color: colors.text.secondary }}>
                      {t('suggestedPolls.noPollsForCategory')}
                    </div>
                  ) : (
                    group.polls.map((poll) => {
                      const pollData = {
                        ...poll,
                        voteCount: poll.voteCount ?? 0,
                        commentCount: poll.commentCount ?? 0
                      };
                      return (
                        <Link
                          key={poll.id}
                          href={`/polls/${poll.secureHash}`}
                          className="block rounded-lg p-3 transition-colors"
                          style={{ 
                            backgroundColor: colors.background.card, 
                            borderColor: colors.ui.borderHover, 
                            borderWidth: '1px' 
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.background.tertiary}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.background.card}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                              <h3 className="text-sm font-medium truncate" style={{ 
                                color: poll.status === 'ended' ? colors.text.primary + 'B3' : colors.text.primary 
                              }}>{poll.title}</h3>
                              {poll.status === 'ended' && <EndedBadge size="sm" />}
                            </div>
                            <span className="text-xs ml-2 flex-shrink-0" style={{ color: colors.text.secondary }}>{formatCompactDate(new Date(poll.createdAt))}</span>
                          </div>
                          <div className="flex items-center justify-between text-xs" style={{ color: colors.text.secondary }}>
                            <div className="flex items-center">
                              <FiUser className="mr-1" size={12} />
                              <span>{poll.isAnonymous ? 'Anonymous' : poll.user?.username}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              {poll.qualityScore !== undefined && poll.qualityScore > 0 && (
                                <div className="flex items-center gap-0.5">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <svg
                                      key={star}
                                      className="w-2.5 h-2.5"
                                      style={{ 
                                        fill: star <= Math.round(poll.qualityScore || 0) ? colors.text.secondary : 'none',
                                        stroke: colors.text.secondary,
                                        strokeWidth: 1.5,
                                        opacity: 0.5
                                      }}
                                      viewBox="0 0 24 24"
                                    >
                                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                                    </svg>
                                  ))}
                                </div>
                              )}
                              <span className={`text-gray-500 mx-1 ${(!poll.qualityScore || poll.qualityScore === 0) ? 'invisible' : ''}`}>•</span>
                              <span className="flex items-center">
                                <FiMessageSquare className="mr-1" size={12} />
                                {poll.commentCount}
                              </span>
                              <span className="text-gray-500 mx-1">•</span>
                              <span className="flex items-center">
                                <FiTrendingUp className="mr-1" size={12} />
                                {pollData.voteCount}
                              </span>
                            </div>
                          </div>
                        </Link>
                      );
                    })
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 