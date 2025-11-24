'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { PollCard } from '@/components/PollCard';
import Link from 'next/link';
import { 
  FiTrendingUp, 
  FiClock, 
  FiMap, 
  FiShare2, 
  FiPlusCircle, 
  FiUser, 
  FiBookmark, 
  FiFileText, 
  FiPlay, 
  FiStopCircle, 
  FiArchive,
  FiSettings,
  FiMessageSquare,
  FiBell,
  FiHelpCircle,
  FiCrown,
  FiStar,
  FiShield,
  FiAward
} from 'react-icons/fi';
import { 
  Plus, 
  Crown, 
  Star, 
  Shield, 
  Award, 
  TrendingUp, 
  Map, 
  Clock, 
  Share2, 
  MessageSquare, 
  Bell, 
  FileText,
  Settings,
  HelpCircle,
  ShoppingBag
} from 'lucide-react';
import { useNotificationCount } from '@/hooks/useNotificationCount';
import { useTranslation } from '@/contexts/TranslationContext';

interface Poll {
  id: string;
  title: string;
  description?: string;
  secureHash: string;
  createdAt: string;
  isAnonymous: boolean;
  user: {
    username: string;
  };
  options: {
    id: string;
    text: string;
    voteCount: number;
  }[];
  totalVotes: number;
  totalComments: number;
  status: 'draft' | 'live' | 'ended' | 'archived';
  visibility: string;
  userPollNumber?: string;
  qualityScore: number;
  finalStats?: {
    totalVotes: number;
    totalComments: number;
    optionStats: {
      optionId: string;
      text: string;
      voteCount: number;
    }[];
    endedAt: string;
  };
}

const USER_LEVEL_INFO = {
  BRONZE: {
    name: 'Bronze',
    icon: <Shield className="w-5 h-5" />,
    color: 'from-yellow-800 to-yellow-600',
    textColor: 'text-white',
    borderColor: 'border-yellow-900',
    benefits: ['Create polls', 'Basic voting', 'View results'],
    limitCount: 1
  },
  SILVER: {
    name: 'Silver',
    icon: <Star className="w-5 h-5" />,
    color: 'from-gray-200 to-gray-400',
    textColor: 'text-gray-800',
    borderColor: 'border-gray-300',
    benefits: ['All Bronze features', 'Basic analytics', 'Vote history'],
    limitCount: 3
  },
  GOLD: {
    name: 'Gold',
    icon: <Award className="w-5 h-5" />,
    color: 'from-yellow-300 to-yellow-500',
    textColor: 'text-yellow-900',
    borderColor: 'border-yellow-400',
    benefits: ['All Silver features', 'Advanced analytics', 'Heat maps', 'Geographic insights'],
    limitCount: 10
  },
  PLATINUM: {
    name: 'Platinum',
    icon: <Crown className="w-5 h-5" />,
    color: 'from-yellow-400 via-pink-400 to-purple-500',
    textColor: 'text-white',
    borderColor: 'border-transparent',
    benefits: ['All Gold features', 'Anonymous poll analytics', 'Priority support', 'Advanced insights'],
    limitCount: 30
  }
};

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { colors, currentTheme } = useTheme();
  const { unreadCount, totalCount } = useNotificationCount();
  const [pollCounts, setPollCounts] = useState({ draft: 0, live: 0, ended: 0, archived: 0 });
  const [polls, setPolls] = useState<Poll[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { t } = useTranslation();

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch poll counts
        const res = await fetch('/api/polls/my-polls');
        if (res.ok) {
        const data = await res.json();
        const counts = { draft: 0, live: 0, ended: 0, archived: 0 };
        data.forEach((poll: any) => {
          if (counts[poll.status] !== undefined) counts[poll.status]++;
        });
        setPollCounts(counts);
          setPolls(data);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (session?.user) {
      fetchData();
    }
  }, [session]);

  // Wait for session to load before checking authentication
  if (status === 'loading') {
    return (
      <div className="loading-container flex items-center justify-center" style={{ backgroundColor: colors.background.primary }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 mx-auto mb-4" style={{ borderColor: colors.brand.primary }}></div>
          <p style={{ color: colors.text.secondary }}>Loading...</p>
        </div>
      </div>
    );
  }

  // Only redirect if we're definitely unauthenticated
  if (status === 'unauthenticated') {
    router.push('/login');
    return null;
  }

  // If we have a session but no user, something went wrong
  if (session && !session.user) {
    router.push('/login');
    return null;
  }

  const needsProfileUpdate = !session.user.phoneVerified || !session.user.emailVerified;
  const userLevel = session?.user?.userLevel || 'BRONZE';
  const levelInfo = USER_LEVEL_INFO[userLevel.toUpperCase() as keyof typeof USER_LEVEL_INFO];

  const getNotificationDescription = () => {
    if (unreadCount === 0) {
      return t('notifications.noNotifications');
    }
    
    const plural = unreadCount !== 1 ? 's' : '';
    return t('notifications.unreadCount', {
      params: { count: unreadCount, plural }
    });
  };

  const dashboardItems = [
    {
      title: t('navigation.createPoll'),
      description: t('dashboard.quickActions.createPollDescription', { defaultValue: 'Create a new poll to gather insights' }),
      icon: Plus,
      href: '/create-poll',
      show: true,
      color: 'bg-blue-600 hover:bg-blue-700'
    },
    {
      title: t('dashboard.managePolls.title', { defaultValue: 'Manage Polls' }),
      description: t('dashboard.managePolls.description', { defaultValue: 'View and manage your polls' }),
      icon: Settings,
      href: '/manage-polls',
      show: true,
      color: 'bg-green-600 hover:bg-green-700'
    },
    {
      title: t('navigation.bookmarks'),
      description: t('dashboard.bookmarks.description', { defaultValue: 'View your saved polls and bookmarks' }),
      icon: FiBookmark,
      href: '/bookmarks',
      show: true,
      color: 'bg-orange-600 hover:bg-orange-700'
    },
    {
      title: t('dashboard.voteHistory.title', { defaultValue: 'Vote History' }),
      description: t('dashboard.voteHistory.description', { defaultValue: 'Track your voting activity and history' }),
      icon: Clock,
      href: '/vote-history',
      show: true,
      color: 'bg-purple-600 hover:bg-purple-700'
    },
    {
      title: t('dashboard.analytics.title', { defaultValue: 'Analytics' }),
      description: t('dashboard.analytics.description', { defaultValue: 'AI-powered poll analysis and detailed insights' }),
      icon: TrendingUp,
      href: '/analytics',
      show: ['SILVER', 'GOLD', 'PLATINUM'].includes(session.user.userLevel),
      color: 'bg-indigo-600 hover:bg-indigo-700'
    },
    {
      title: t('actionBar.heatMap'),
      description: t('dashboard.heatMap.description', { defaultValue: 'Visualize voting patterns and trends' }),
      icon: Map,
      href: '/heat-map',
      show: ['GOLD', 'PLATINUM'].includes(session.user.userLevel),
      color: 'bg-red-600 hover:bg-red-700'
    },
    {
      title: t('forum.title'),
      description: t('dashboard.discussion.description', { defaultValue: 'Trending polls and discussions' }),
      icon: MessageSquare,
      href: '/forums',
      show: true,
      color: 'bg-pink-600 hover:bg-pink-700'
    },
    {
      title: t('notifications.title'),
      description: t('notifications.description'),
      icon: Bell,
      href: '/notifications',
      show: true,
      color: 'bg-yellow-600 hover:bg-yellow-700',
      badge: unreadCount > 0 ? unreadCount.toString() : undefined
    },
    {
      title: 'MarketPlace',
      description: t('dashboard.marketplace.description', { defaultValue: 'Buy and sell polls with other users' }),
      icon: ShoppingBag,
      href: '/marketplace',
      show: true,
      color: 'bg-emerald-600 hover:bg-emerald-700'
    },
    {
      title: t('dashboard.testimonials.title', { defaultValue: 'Leave a Testimonial' }),
      description: t('dashboard.testimonials.description', { defaultValue: 'Share your experience with TruDat' }),
      icon: MessageSquare,
      href: '/testimonials',
      show: true,
      color: 'bg-cyan-600 hover:bg-cyan-700'
    }
    ,
    {
      title: t('dashboard.advertise.title'),
      description: t('dashboard.advertise.description'),
      icon: ShoppingBag,
      href: '/ads/purchase',
      show: true,
      color: 'bg-teal-600 hover:bg-teal-700'
    },
    {
      title: t('navigation.settings'),
      description: t('dashboard.settings.manageAccount'),
      icon: Settings,
      href: '/settings',
      show: true,
      color: 'bg-slate-600 hover:bg-slate-700'
    }
  ];

  const handleActivate = async (pollId: string) => {
    try {
      const response = await fetch(`/api/polls/${pollId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'live' }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to activate poll');
      }

      setPolls(polls.map(poll => 
        poll.id === pollId ? { ...poll, status: 'live' } : poll
      ));
    } catch (error) {
      console.error('Error activating poll:', error);
      setError(error instanceof Error ? error.message : 'Failed to activate poll');
    }
  };

  const handleDeactivate = async (pollId: string) => {
    try {
      const response = await fetch(`/api/polls/${pollId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'ended' }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to end poll');
      }

      setPolls(polls.map(poll => 
        poll.id === pollId ? { ...poll, status: 'ended' } : poll
      ));
    } catch (error) {
      console.error('Error ending poll:', error);
      setError(error instanceof Error ? error.message : 'Failed to end poll');
    }
  };

  const handleEdit = async (pollId: string) => {
    try {
      const poll = polls.find(p => p.id === pollId);
      if (!poll) return;

      const canEdit = poll.status === 'draft' || (poll.status === 'live' && poll.totalVotes === 0);
      if (!canEdit) {
        setError('Cannot edit this poll');
        return;
      }

      router.push(`/create-poll?edit=${poll.secureHash}`);
    } catch (error) {
      console.error('Error navigating to edit page:', error);
      setError('Failed to navigate to edit page');
    }
  };

  const handleDelete = async (pollId: string) => {
    try {
      const poll = polls.find(p => p.id === pollId);
      if (!poll) return;

      if (poll.status !== 'draft') {
        setError('Only draft polls can be deleted');
        return;
      }

      if (window.confirm('Are you sure you want to delete this poll?')) {
        const response = await fetch(`/api/polls/${pollId}`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to delete poll');
        }

        setPolls(polls.filter(poll => poll.id !== pollId));
      }
    } catch (error) {
      console.error('Error deleting poll:', error);
      setError(error instanceof Error ? error.message : 'Failed to delete poll');
    }
  };

  const handleArchive = async (pollId: string) => {
    try {
      const poll = polls.find(p => p.id === pollId);
      if (!poll) return;

      // Use secureHash if available, otherwise use userPollNumber
      const pollIdentifier = poll.secureHash || poll.userPollNumber;
      const response = await fetch(`/api/polls/${pollIdentifier}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'archived' }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to archive poll');
      }

      setPolls(polls.map(poll => 
        poll.id === pollId ? { ...poll, status: 'archived' } : poll
      ));
    } catch (error) {
      console.error('Error archiving poll:', error);
      setError(error instanceof Error ? error.message : 'Failed to archive poll');
    }
  };

  if (isLoading) {
    return (
      <div className="loading-container flex items-center justify-center" style={{ backgroundColor: colors.background.primary }}>
        <div className="animate-spin rounded-full h-32 w-32 border-b-2" style={{ borderColor: colors.brand.primary }}></div>
      </div>
    );
  }

  return (
    <div className="page-container py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="space-y-8">
          {/* User Level Banner */}
          <div className="rounded-xl p-6 shadow-lg border" style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border, borderWidth: '1px' }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                {levelInfo.icon}
                <div>
                  <h1 className="text-2xl font-bold" style={{ color: colors.text.primary }}>{t('pages.dashboard.title')}</h1>
                  <p className="text-lg" style={{ color: colors.text.secondary }}>{t('dashboard.welcome')} {session?.user?.username || session?.user?.name},</p>
                  <p className="text-sm" style={{ color: colors.text.secondary }}>{t('dashboard.member', { level: levelInfo.name })}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm" style={{ color: colors.text.secondary }}>{t('dashboard.activeLivePolls', { count: levelInfo.limitCount })}</p>
                <Link 
                  href="/benefits" 
                  className="text-sm underline hover:no-underline"
                  style={{ color: colors.text.secondary }}
                >
                  {t('dashboard.viewBenefits')}
                </Link>
              </div>
            </div>
          </div>

          {/* Profile Completion Alert */}
      {needsProfileUpdate && (
            <Alert className="rounded-lg" style={{ backgroundColor: colors.status.warning + '20', borderColor: colors.status.warning, borderWidth: '1px' }}>
              <FiUser className="h-4 w-4" style={{ color: colors.status.warning }} />
              <AlertDescription style={{ color: colors.text.primary }}>
            Please complete your profile to access all features. 
            <button 
                  onClick={() => router.push('/profile')}
                  className="ml-2 underline hover:no-underline"
                  style={{ color: colors.brand.primary }}
            >
              Update Profile
            </button>
          </AlertDescription>
        </Alert>
      )}
      
      {/* Poll Status Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <Link href="/manage-polls?status=draft" className="block rounded-lg p-6 text-center transition-all duration-200" style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border, borderWidth: '1px' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.background.tertiary} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.background.secondary}>
          <FiFileText className="mx-auto mb-2 w-8 h-8" style={{ color: colors.brand.primary }} />
          <div className="text-2xl font-bold" style={{ color: colors.text.primary }}>{pollCounts.draft}</div>
          <div style={{ color: colors.text.secondary }}>{t('dashboard.draftPolls')}</div>
        </Link>
        <Link href="/manage-polls?status=live" className="block rounded-lg p-6 text-center transition-all duration-200" style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border, borderWidth: '1px' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.background.tertiary} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.background.secondary}>
          <FiPlay className="mx-auto mb-2 w-8 h-8" style={{ color: colors.brand.primary }} />
          <div className="text-2xl font-bold" style={{ color: colors.text.primary }}>{pollCounts.live}</div>
          <div style={{ color: colors.text.secondary }}>{t('dashboard.activePolls')}</div>
        </Link>
        <Link href="/manage-polls?status=ended" className="block rounded-lg p-6 text-center transition-all duration-200" style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border, borderWidth: '1px' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.background.tertiary} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.background.secondary}>
          <FiStopCircle className="mx-auto mb-2 w-8 h-8" style={{ color: colors.brand.primary }} />
          <div className="text-2xl font-bold" style={{ color: colors.text.primary }}>{pollCounts.ended}</div>
          <div style={{ color: colors.text.secondary }}>{t('dashboard.endedPolls')}</div>
        </Link>
        <Link href="/manage-polls?status=archived" className="block rounded-lg p-6 text-center transition-all duration-200" style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border, borderWidth: '1px' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.background.tertiary} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.background.secondary}>
          <FiArchive className="mx-auto mb-2 w-8 h-8" style={{ color: colors.brand.primary }} />
          <div className="text-2xl font-bold" style={{ color: colors.text.primary }}>{pollCounts.archived}</div>
          <div style={{ color: colors.text.secondary }}>{t('forums.recentlyArchived.title', { defaultValue: t('dashboard.endedPolls') })}</div>
        </Link>
      </div>
      
          {/* Quick Actions */}
          <div>
            <h2 className="text-xl font-bold mb-4" style={{ color: colors.text.primary }}>{t('dashboard.quickActions')}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
              {dashboardItems.filter(item => item.show).map((item) => {
          const Icon = item.icon;
          const quickCardBg = currentTheme === 'dark' ? '#1F2630' : colors.background.tertiary;
          const quickCardHover = currentTheme === 'dark' ? '#232C38' : colors.background.secondary;
          return (
                  <Link
              key={item.title}
                    href={item.href}
                    className="rounded-xl p-5 sm:p-6 min-h-[120px] shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-1 active:scale-[.99] relative"
                    style={{ backgroundColor: quickCardBg, color: colors.text.primary }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = quickCardHover)}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = quickCardBg)}
                  >
                    <div className="flex items-center space-x-3">
                      <Icon className="w-5 h-5" />
                      <div>
                        <h3 className="font-semibold" style={{ color: colors.text.primary }}>{item.title}</h3>
                        <p className="text-sm" style={{ color: colors.text.secondary }}>{item.description}</p>
                      </div>
                    </div>
                    {item.badge && (
                      <div className="absolute top-2 right-2 text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center" style={{ backgroundColor: colors.status.error, color: colors.background.primary }}>
                        {item.badge}
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>

          

          {/* Help & Support */}
          <div className="rounded-xl p-6 shadow-lg" style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border, borderWidth: '1px' }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <HelpCircle className="w-5 h-5" style={{ color: colors.brand.primary }} />
                <div>
                  <h3 className="font-semibold" style={{ color: colors.text.primary }}>{t('dashboard.needHelp')}</h3>
                  <p className="text-sm" style={{ color: colors.text.secondary }}>{t('dashboard.helpDescription')}</p>
                </div>
              </div>
              <div className="flex space-x-2">
                <Link 
                  href="/help"
                  className="px-4 py-2 rounded-lg font-semibold transition-colors"
                  style={{ backgroundColor: colors.brand.primary, color: colors.background.primary }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.brand.primary + 'CC'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.brand.primary}
                >
                  {t('dashboard.helpCentre')}
                </Link>
                <Link 
                  href="/contact"
                  className="px-4 py-2 rounded-lg font-semibold transition-colors"
                  style={{ backgroundColor: colors.background.tertiary, color: colors.text.primary }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.background.input}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.background.tertiary}
                >
{t('dashboard.contactSupport')}
                </Link>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
} 