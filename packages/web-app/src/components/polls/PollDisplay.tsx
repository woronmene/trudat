/**
 * ETSO (Enhanced Time-Series Optimized) Layout Specifications
 * 
 * Layout Structure:
 * - Main container: max-w-7xl mx-auto px-4 sm:px-6 lg:px-8
 * - Title section: bg-[#1A1A1A] border border-[#333333] rounded-lg p-6
 * - Barchart section: bg-[#1A1A1A] border border-[#333333] rounded-lg p-6
 * - Action bar: flex items-center gap-4
 * 
 * Color Scheme:
 * - Primary background: #1A1A1A
 * - Secondary background: #2A2A2A
 * - Border color: #333333
 * - Text colors: 
 *   - Primary: white
 *   - Secondary: #9CA3AF
 *   - Accent: #4A90E2
 * 
 * Spacing Hierarchy:
 * - Major sections: space-y-3
 * - Internal padding: p-6
 * - Component margins: mb-1
 * - Icon spacing: gap-4
 * 
 * Typography:
 * - Title: text-2xl font-semibold
 * - Description: text-sm text-gray-400
 * - Metadata: text-xs text-gray-500
 * 
 * Icons:
 * - Size: w-5 h-5
 * - Interactive states: hover:scale-110
 * - Hover effects: transition-all duration-200
 * 
 * Sidebar Specifications:
 * - Position: sticky top-24
 * - Category buttons:
 *   - Container: bg-[#1A1A1A] border border-[#333333] rounded-lg p-3
 *   - Button styles: 
 *     - Default: bg-[#2A2A2A] text-gray-300
 *     - Selected: bg-[#4A90E2] text-white
 *     - Disabled: bg-[#2A2A2A] text-gray-600 cursor-not-allowed
 *   - Tooltip for disabled state:
 *     - Position: fixed with transform
 *     - Style: bg-gray-900 text-white text-xs
 *     - Arrow: absolute positioned with rotate-45
 *     - Z-index: 9999
 * - Poll cards:
 *   - Container: bg-[#1A1A1A] border border-[#333333] rounded-lg p-3
 *   - Hover effect: hover:bg-[#2A2A2A] transition-colors
 *   - Title: text-sm font-medium group-hover:text-[#4A90E2]
 *   - Metadata: text-xs text-gray-500
 * 
 * Empty States:
 * - Message: "No polls available for now"
 * - Style: text-sm text-gray-500 text-center py-2
 * - Container: bg-[#1A1A1A] border border-[#333333] rounded-lg
 */

'use client';

import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { formatDistanceToNow, format } from 'date-fns';
import { signIn } from 'next-auth/react';
import { 
  MessageSquare
} from 'lucide-react';
import { 
  SimpleStar as Star,
  SimpleBell as Bell,
  SimpleQrCode as QrCode,
  SimpleImage as ImageIcon,
  SimpleFilter as Filter,
  SimpleMaximize2 as Maximize2,
  SimpleMessageCircle as MessageCircle,
  SimpleShare2 as Share2,
  SimpleMoreHorizontal as MoreHorizontal,
  SimpleFlag as Flag,
  SimpleX as X,
  SimpleDownload as Download,
  SimpleChevronDown as ChevronDown,
  SimpleSmile as Smile,
  SimpleClock as Clock,
  SimpleBarChart2 as BarChart2,
  SimpleMinimize2 as Minimize2,
  SimpleArrowUp as ArrowUp
} from '@/components/ui/SimpleIcons';
import { 
  SimpleUser as User,
  SimpleTrendingUp as TrendingUp,
  SimpleThumbsUp as ThumbsUp,
  SimpleThumbsDown as ThumbsDown,
  SimpleVideo as Video,
  SimpleMap as MapIcon,
  SimpleUsers as Users
} from '@/components/ui/SimpleIcons';
import Link from 'next/link';
import PollNavigation from '../polls/PollNavigation';
import UserPollsDisplay from '../polls/UserPollsDisplay';
import { FEATURE_FLAGS } from '@/lib/featureFlags';
import { toast } from 'react-hot-toast';
import { QRCodeComponent } from '@/components/QRCode';
import html2canvas from 'html2canvas';
import { useSession } from 'next-auth/react';
import { FiImage, FiVideo, FiUser, FiMap, FiFilter, FiMaximize2 } from 'react-icons/fi';
import { Poll, UserLevel, PollStatus, PollVisibility } from '@prisma/client';
import { useTheme } from '@/contexts/ThemeContext';
import BarChart from '@/components/charts/BarChart';
import { cn } from '@/lib/utils';
import { BookmarkButton } from './BookmarkButton';
import CommentList from '@/components/comments/CommentList';
import { CommentForm } from '@/components/comments/CommentForm';
import { PollComments } from './PollComments';
import { PollActions } from './PollActions';
import { PollAnalytics } from './PollAnalytics';
import { useTranslation } from '@/contexts/TranslationContext';
import { EnhancedCommentSection } from '@/components/comments/EnhancedCommentSection';
import { EndedBadge } from '@/components/EndedBadge';
import { FiMapPin } from 'react-icons/fi';
import { getCountryName } from '@trudat/shared';

interface HistoricalData {
  date: string;
  options: {
    id: string;
    text: string;
    votes: number;
  }[];
}

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user: {
    id: string;
    username: string;
  };
  replies?: Comment[];
  _count?: {
    replies: number;
  };
}

interface PaginationInfo {
  total: number;
  pages: number;
  currentPage: number;
  limit: number;
  hasMore: boolean;
}

interface User {
  id: string;
  username: string;
  userLevel: string;
}

interface UserWithPolls {
  id: string;
  username: string;
  polls: Array<{
    id: string;
    title: string;
    qualityScore: number;
    isActive: boolean;
    isAnonymous: boolean;
    _count: {
      votes: number;
    };
  }>;
}

interface PollDisplayProps {
  pollNumber: string;
  poll: {
    id: string;
    title: string;
    options: {
      id: string;
      text: string;
      votes?: number;
      _count?: {
        votes: number;
      };
      color?: string;
    }[];
    totalVotes: number;
    createdAt: string;
    imageUrl?: string | null;
    youtubeUrl?: string | null;
    isAnonymous: boolean;
    totalComments: number;
    description?: string;
    user?: {
      username: string;
    };
    qualityScore?: number;
    secureHash: string;
    _count?: {
      comments: number;
    };
    status: PollStatus;
    hasForum?: boolean;
    forumCreatedAt?: string | null;
    uniqueVoters?: number;
    defaultFilter?: string | null;
  };
  userLevel: number;
  isLoggedIn: boolean;
  isPollCreator: boolean;
  selectedDate: Date;
  isShared: boolean;
  isFullscreen: boolean;
  allowComments: boolean;
  initialComments?: any[];
  hasForum?: boolean;
  forumCreatedAt?: string | null;
  isReadOnly?: boolean;
  locationFilter?: {
    isActive: boolean;
    type: string;
    locations: string[];
  } | null;
}

// Add cache for qualifying users with TTL
interface CacheEntry {
  qualifies: boolean;
  timestamp: number;
}

const qualifyingUsersCache = new Map<string, CacheEntry>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

const check3xPlay = async (userId: string): Promise<boolean> => {
  // Check cache first
  const cached = qualifyingUsersCache.get(userId);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.qualifies;
  }

  try {
    const response = await fetch(`/api/users/${userId}/polls`);
    if (!response.ok) {
      console.error('Failed to fetch user polls:', response.status);
      return false;
    }
    
    const userData = await response.json() as UserWithPolls;

    const activeStarredPolls = userData.polls.filter(
      poll => poll.isActive && poll.qualityScore >= 3 && !poll.isAnonymous
    );
    
    const qualifies = activeStarredPolls.length >= 3;

    // Cache the result with timestamp
    qualifyingUsersCache.set(userId, { qualifies, timestamp: Date.now() });
    return qualifies;
  } catch (error) {
    console.error('Error checking 3xPlay:', error);
    return false;
  }
};

// Add emoji data
const EMOJI_SET = [
  { emoji: '😊', label: 'Happy' },
  { emoji: '😢', label: 'Sad' },
  { emoji: '😡', label: 'Angry' },
  { emoji: '👍', label: 'Thumbs Up' },
  { emoji: '❤️', label: 'Heart' },
  { emoji: '🎉', label: 'Celebrate' },
  { emoji: '🙏', label: 'Pray' },
  { emoji: '🤔', label: 'Thinking' },
  { emoji: '👏', label: 'Clap' },
  { emoji: '🔥', label: 'Fire' }
];

// Add proper type for QRCode level
type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

// Fix component usage with proper type casting
const ForumLink = ({ href, children, ...props }: { href: string; children: React.ReactNode; [key: string]: any }) => {
  const LinkComponent = Link as any;
  return (
    <LinkComponent href={href} {...props}>
      {children}
    </LinkComponent>
  );
};

const PollImage = ({ src, alt, ...props }: { src: string; alt: string; [key: string]: any }) => {
  if (!src || src.trim() === '') return null;
  const ImageComponent = Image as any;
  return (
    <ImageComponent src={src} alt={alt} {...props} />
  );
};

// Fix QRCodeSVG usage
const PollQRCode = ({ value, size, level, includeMargin }: { value: string; size: number; level: ErrorCorrectionLevel; includeMargin: boolean }) => {
  return (
    <div className="w-full h-full">
      <QRCodeComponent pollNumber={value} />
    </div>
  );
};

// Helper to convert ISO alpha-3 codes to country names
function getCountryNameFromCode(countryCode: string): string {
  const countryMap: Record<string, string> = {
    'NGA': 'Nigeria',
    'USA': 'United States',
    'GBR': 'United Kingdom',
    'ZAF': 'South Africa',
    'TUR': 'Turkey',
    'DEU': 'Germany',
    'UKR': 'Ukraine',
    'JPN': 'Japan',
    'TCD': 'Chad',
    'NER': 'Niger',
    'MLI': 'Mali',
    'BFA': 'Burkina Faso',
    'SEN': 'Senegal',
    'SLE': 'Sierra Leone',
    'LBR': 'Liberia',
    'CAF': 'Central African Republic',
    'MRT': 'Mauritania',
    'GMB': 'Gambia',
    'GAB': 'Gabon',
    'LSO': 'Lesotho',
    'GNB': 'Guinea-Bissau',
    'GNQ': 'Equatorial Guinea',
    'CMR': 'Cameroon',
    'AGO': 'Angola',
    'SWZ': 'Eswatini',
    'DJI': 'Djibouti',
    'COM': 'Comoros',
    'CPV': 'Cape Verde',
    'STP': 'São Tomé and Príncipe',
    'SYC': 'Seychelles',
    'ZWE': 'Zimbabwe',
    'NAM': 'Namibia',
    'RWA': 'Rwanda',
    'BDI': 'Burundi',
    'TUN': 'Tunisia',
    'MMR': 'Myanmar',
    'PRK': 'North Korea',
    'UZB': 'Uzbekistan',
    'KHM': 'Cambodia',
    'KGZ': 'Kyrgyzstan',
    'TKM': 'Turkmenistan',
    'GEO': 'Georgia',
    'MNG': 'Mongolia',
    'ARM': 'Armenia',
    'TLS': 'Timor-Leste',
    'BRN': 'Brunei',
    'LIE': 'Liechtenstein',
    'MCO': 'Monaco',
    'SMR': 'San Marino',
    'AND': 'Andorra',
    'VAT': 'Vatican City',
    'MEX': 'Mexico',
    'GTM': 'Guatemala',
    'CUB': 'Cuba',
    'HTI': 'Haiti',
    'DOM': 'Dominican Republic',
    'HND': 'Honduras',
    'NIC': 'Nicaragua',
    'SLV': 'El Salvador',
    'CRI': 'Costa Rica',
    'PAN': 'Panama',
    'JAM': 'Jamaica',
    'TTO': 'Trinidad and Tobago',
    'BLZ': 'Belize',
    'BHS': 'Bahamas',
    'BRB': 'Barbados',
    'LCA': 'Saint Lucia',
    'GRD': 'Grenada',
    'VCT': 'Saint Vincent and the Grenadines',
    'ATG': 'Antigua and Barbuda',
    'DMA': 'Dominica',
    'KNA': 'Saint Kitts and Nevis',
    'ECU': 'Ecuador',
    'BOL': 'Bolivia',
    'PRY': 'Paraguay',
    'URY': 'Uruguay',
    'GUY': 'Guyana',
    'SUR': 'Suriname',
    'GUF': 'French Guiana',
    'NZL': 'New Zealand',
    'PNG': 'Papua New Guinea',
    'FJI': 'Fiji',
    'SLB': 'Solomon Islands',
    'VUT': 'Vanuatu',
    'WSM': 'Samoa',
    'KIR': 'Kiribati',
    'TON': 'Tonga',
    'FSM': 'Micronesia',
    'PLW': 'Palau',
    'MHL': 'Marshall Islands',
    'TUV': 'Tuvalu',
    'NRU': 'Nauru',
    'GRC': 'Greece',
    'SGP': 'Singapore',
    'AUS': 'Australia',
    'CAN': 'Canada',
    'FRA': 'France',
    'ITA': 'Italy',
    'ESP': 'Spain',
    'NLD': 'Netherlands',
    'BEL': 'Belgium',
    'CHE': 'Switzerland',
    'AUT': 'Austria',
    'SWE': 'Sweden',
    'NOR': 'Norway',
    'DNK': 'Denmark',
    'FIN': 'Finland',
    'POL': 'Poland',
    'CZE': 'Czech Republic',
    'HUN': 'Hungary',
    'RUS': 'Russia',
    'CHN': 'China',
    'KOR': 'South Korea',
    'IND': 'India',
    'THA': 'Thailand',
    'MYS': 'Malaysia',
    'IDN': 'Indonesia',
    'PHL': 'Philippines',
    'VNM': 'Vietnam',
    'BRA': 'Brazil',
    'ARG': 'Argentina',
    'CHL': 'Chile',
    'COL': 'Colombia',
    'PER': 'Peru',
    'VEN': 'Venezuela',
    'KEN': 'Kenya',
    'GHA': 'Ghana',
    'EGY': 'Egypt',
    'MAR': 'Morocco',
    'DZA': 'Algeria',
    'TUN': 'Tunisia',
    'LBY': 'Libya',
    'SDN': 'Sudan',
    'ETH': 'Ethiopia',
    'UGA': 'Uganda',
    'TZA': 'Tanzania',
    'RWA': 'Rwanda',
    'BDI': 'Burundi',
    'MWI': 'Malawi',
    'ZMB': 'Zambia',
    'ZWE': 'Zimbabwe',
    'BWA': 'Botswana',
    'NAM': 'Namibia',
    'MOZ': 'Mozambique',
    'MDG': 'Madagascar',
    'MUS': 'Mauritius',
    'SYC': 'Seychelles',
    'COM': 'Comoros',
    'DJI': 'Djibouti',
    'ERI': 'Eritrea',
    'SOM': 'Somalia',
    'PAK': 'Pakistan',
    'BGD': 'Bangladesh',
    'LKA': 'Sri Lanka',
    'NPL': 'Nepal',
    'BTN': 'Bhutan',
    'MDV': 'Maldives',
    'AFG': 'Afghanistan',
    'IRN': 'Iran',
    'IRQ': 'Iraq',
    'SYR': 'Syria',
    'LBN': 'Lebanon',
    'JOR': 'Jordan',
    'ISR': 'Israel',
    'PSE': 'Palestine',
    'CYP': 'Cyprus',
    'MLT': 'Malta',
    'ALB': 'Albania',
    'MKD': 'North Macedonia',
    'SRB': 'Serbia',
    'MNE': 'Montenegro',
    'BIH': 'Bosnia and Herzegovina',
    'HRV': 'Croatia',
    'SVN': 'Slovenia',
    'SVK': 'Slovakia',
    'UKR': 'Ukraine',
    'BLR': 'Belarus',
    'LTU': 'Lithuania',
    'LVA': 'Latvia',
    'EST': 'Estonia',
    'MDA': 'Moldova',
    'ROU': 'Romania',
    'BGR': 'Bulgaria'
  };
  
  return countryMap[countryCode] || countryCode;
}

// Helper to parse filter key and return only the human-readable rule for user tooltips
function getFilterTooltipUserOnly(filterKey: string, t: (key: string, params?: any) => string) {
  if (!filterKey || filterKey === 'glo_bal') return '';
  // Example: NGA_inc or NGA_exc
  const [countryCode, mode] = filterKey.split('_');
  const country = getCountryName(countryCode);
  
  if (mode === 'inc') {
    return t('polls.locationFilter.include', { country });
  } else if (mode === 'exc') {
    return t('polls.locationFilter.exclude', { country });
  } else {
    return t('polls.locationFilter.by', { country });
  }
}

const PollDisplay = ({
  pollNumber,
  poll,
  userLevel,
  isLoggedIn,
  isPollCreator,
  isShared,
  isFullscreen,
  allowComments,
  initialComments,
  hasForum,
  forumCreatedAt,
  isReadOnly,
  locationFilter
}: PollDisplayProps) => {
  
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { data: session } = useSession();
  const [isNotified, setIsNotified] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [uniqueVotesData, setUniqueVotesData] = useState<any>(null);
  const [filteredVoteCounts, setFilteredVoteCounts] = useState<{totalVotes: number, uniqueVoters: number} | null>(null);
  
  const [userReaction, setUserReaction] = useState<'LIKE' | 'DISLIKE' | null>(null);
  const [reactionCounts, setReactionCounts] = useState({ likes: 0, dislikes: 0 });
  const [isReactionLoading, setIsReactionLoading] = useState(false);
  const [forumExists, setForumExists] = useState<boolean>(!!hasForum);


  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setShowScrollTop(scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const checkNotificationStatus = async () => {
      if (!isLoggedIn) return;
      try {
        const response = await fetch(`/api/polls/${pollNumber}/notification-status`);
        if (response.ok) {
          const data = await response.json();
          setIsNotified(data.isNotified);
        }
      } catch (error) {
        console.error('Error checking notification status:', error);
      }
    };

    checkNotificationStatus();
  }, [pollNumber, isLoggedIn]);

  // Data caching and parameter tracking (similar to VoteDistributionTable)
  const dataCache = useRef<Map<string, any>>(new Map());
  const lastFetchParams = useRef<string>('');
  const uniqueVotesDataRef = useRef<any>(null);
  const [isLoadingChartData, setIsLoadingChartData] = useState(false);

  // Fetch unique votes data for chart with proper caching
  const fetchUniqueVotes = useCallback(async (date?: Date, filter?: string) => {
    console.log('🔍 PollDisplay: fetchUniqueVotes called:', {
      pollNumber,
      date,
      filter,
      hasPollNumber: !!pollNumber
    });
    
    if (!pollNumber) {
      console.log('🔍 PollDisplay: No pollNumber, returning early');
      return;
    }

    // Use provided filter or fall back to poll's defaultFilter
    const activeFilter = filter || poll?.defaultFilter || 'glo_bal';
    const needsLocationFilter = activeFilter !== 'glo_bal';
    const targetDate = date || new Date();
    const keyDate = targetDate.toISOString().split('T')[0];
    
    // Create cache key similar to VoteDistributionTable
    const currentParams = `${pollNumber}-${keyDate}-${activeFilter}`;
    
    // Check cache first
    if (dataCache.current.has(currentParams)) {
      const cachedData = dataCache.current.get(currentParams)!;
      setUniqueVotesData(cachedData);
      uniqueVotesDataRef.current = cachedData;
      lastFetchParams.current = currentParams;
      setIsLoadingChartData(false);
      return;
    }
    
    // Skip fetch if parameters haven't changed
    if (currentParams === lastFetchParams.current && uniqueVotesDataRef.current) {
      setIsLoadingChartData(false);
      return;
    }

        // Set loading state when fetching new data
        setIsLoadingChartData(true);
        
        try {
          // Add cache-busting for TODAY data (same as TimeBar approach)
          const isToday = keyDate === new Date().toISOString().split('T')[0];
          const cacheBuster = isToday ? `&_t=${Date.now()}` : '';
          
          // Send date in YYYY-MM-DD for stability
          const d = new Date(targetDate);
          const dateParam = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
          
          console.log('🔍 PollDisplay: Making API call to:', `/api/polls/${pollNumber}/indexed-option-breakdown?date=${dateParam}&defaultFilter=${activeFilter}${cacheBuster}`);
          
          const response = await fetch(`/api/polls/${pollNumber}/indexed-option-breakdown?date=${dateParam}&defaultFilter=${activeFilter}${cacheBuster}`);
          
        if (response.ok) {
          const data = await response.json();
          console.log('🔍 PollDisplay: API response received:', {
            hasData: !!data,
            dataKeys: Object.keys(data || {}),
            options: data?.options?.length,
            totalUniqueVotes: data?.totalUniqueVotes,
            optionsData: data?.options?.map(opt => ({ text: opt.text, votes: opt.votes }))
          });
        
        // Always update data when filter changes - don't prevent refresh
          setUniqueVotesData(data);
        uniqueVotesDataRef.current = data;
        lastFetchParams.current = currentParams;
        dataCache.current.set(currentParams, data);
        
        // Update filtered vote counts for filtered polls - use sum of actual bar values
        console.log('🔍 PollDisplay: Processing API response:', {
          needsLocationFilter,
          hasData: !!data,
          dataOptions: data?.options?.length,
          dataTotalUniqueVotes: data?.totalUniqueVotes,
          activeFilter
        });
        
        if (needsLocationFilter && data) {
          let totalFilteredVotes = 0;
          
          if (data.options && data.options.length > 0) {
            // Use sum of option votes
            totalFilteredVotes = data.options.reduce((sum, option) => sum + (option.votes || 0), 0);
            console.log('🔍 PollDisplay: Calculated from options:', {
              totalFilteredVotes,
              options: data.options.map(opt => ({ text: opt.text, votes: opt.votes }))
            });
          } else if (data.totalUniqueVotes) {
            // Fallback: use totalUniqueVotes
            totalFilteredVotes = data.totalUniqueVotes;
            console.log('🔍 PollDisplay: Using totalUniqueVotes:', { totalFilteredVotes });
          }
          
          if (totalFilteredVotes > 0) {
            console.log('🔍 PollDisplay: Setting filtered vote counts:', { totalFilteredVotes });
            setFilteredVoteCounts({
              totalVotes: totalFilteredVotes,
              uniqueVoters: totalFilteredVotes
            });
          } else {
            console.log('🔍 PollDisplay: No filtered votes found, not setting counts');
          }
        } else {
          // Clear filtered counts for global polls
          console.log('🔍 PollDisplay: Clearing filtered counts (global poll)');
          setFilteredVoteCounts(null);
        }
        }
      } catch (error) {
        console.error('Error fetching unique votes:', error);
    } finally {
      setIsLoadingChartData(false);
    }
  }, [pollNumber, poll?.defaultFilter]);
  
  // Debug: Log when fetchUniqueVotes changes
  console.log('🔍 PollDisplay: fetchUniqueVotes function reference changed');

  // Keep ref in sync with state (similar to VoteDistributionTable)
  useEffect(() => {
    uniqueVotesDataRef.current = uniqueVotesData;
  }, [uniqueVotesData]);

  // Update filtered vote counts when uniqueVotesData changes (backup mechanism)
  useEffect(() => {
    if (uniqueVotesData && poll?.defaultFilter && poll.defaultFilter !== 'glo_bal') {
      let totalFilteredVotes = 0;
      
      if (uniqueVotesData.options && uniqueVotesData.options.length > 0) {
        totalFilteredVotes = uniqueVotesData.options.reduce((sum, option) => sum + (option.votes || 0), 0);
      } else if (uniqueVotesData.totalUniqueVotes) {
        totalFilteredVotes = uniqueVotesData.totalUniqueVotes;
      }
      
      if (totalFilteredVotes > 0) {
        setFilteredVoteCounts({
          totalVotes: totalFilteredVotes,
          uniqueVoters: totalFilteredVotes
        });
      }
    } else if (!poll?.defaultFilter || poll.defaultFilter === 'glo_bal') {
      setFilteredVoteCounts(null);
    }
  }, [uniqueVotesData, poll?.defaultFilter]);

  // Initial fetch on mount - explicitly pass the poll's defaultFilter
  useEffect(() => {
    console.log('🔍 PollDisplay: Initial fetch useEffect triggered:', {
      pollDefaultFilter: poll?.defaultFilter,
      pollNumber,
      hasDefaultFilter: !!poll?.defaultFilter
    });
    
    if (poll?.defaultFilter) {
      console.log('🔍 PollDisplay: Calling fetchUniqueVotes with defaultFilter:', poll.defaultFilter);
      fetchUniqueVotes(undefined, poll.defaultFilter);
    } else {
      console.log('🔍 PollDisplay: Calling fetchUniqueVotes without defaultFilter');
      fetchUniqueVotes();
    }
  }, [fetchUniqueVotes, poll?.defaultFilter]);

  // Force refresh when filter changes (similar to VoteDistributionTable)
  useEffect(() => {
    if (pollNumber && poll?.defaultFilter) {
      fetchUniqueVotes(undefined, poll.defaultFilter);
    }
  }, [poll?.defaultFilter, pollNumber, fetchUniqueVotes]);

  // Prepare chart data - SIMPLE APPROACH like VoteDistributionTable
  const chartData = useMemo(() => {
    // Show loading state when fetching filtered data
    if (isLoadingChartData && poll?.defaultFilter && poll.defaultFilter !== 'glo_bal') {
      return {
        labels: [],
        data: [],
        backgroundColor: [],
        borderColor: [],
        totalVotes: 0,
        optionsCount: 0,
        isLoading: true
      };
    }

    // Use uniqueVotesData if available (filtered data), otherwise fall back to poll data
    if (uniqueVotesData && uniqueVotesData.options && uniqueVotesData.options.length > 0) {
      return {
        labels: uniqueVotesData.options.map(option => option.text),
        data: uniqueVotesData.options.map(option => option.votes),
        backgroundColor: uniqueVotesData.options.map(option => option.color || '#4F46E5'),
        borderColor: uniqueVotesData.options.map(option => option.color || '#4F46E5'),
        totalVotes: uniqueVotesData.totalUniqueVotes,
        optionsCount: uniqueVotesData.options.length,
        isLoading: false
      };
    } else {
      // Fallback to poll data
      return {
        labels: poll.options.map(option => option.text),
        data: poll.options.map(option => option.votes || (option as any)._count?.votes || 0),
        backgroundColor: poll.options.map(option => option.color || '#4F46E5'),
        borderColor: poll.options.map(option => option.color || '#4F46E5'),
        totalVotes: poll.totalVotes,
        optionsCount: poll.options.length,
        isLoading: false
      };
    }
  }, [uniqueVotesData, poll.options, isLoadingChartData, poll?.defaultFilter]);

  // Persist baseline max (from first non-empty chart) to keep scale constant across markers
  const baselineMaxVotesRef = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (!baselineMaxVotesRef.current && chartData && Array.isArray(chartData.data) && chartData.data.length > 0) {
      const initialMax = Math.max(...chartData.data);
      baselineMaxVotesRef.current = isFinite(initialMax) && initialMax > 0 ? initialMax : undefined;
    }
  }, [chartData]);

  // Handle TimeBar date changes
  const handleTimeBarDateChange = useCallback((date: Date, filter?: string) => {
    // Use the filter passed from the TimeBar, or fall back to poll's defaultFilter
    const currentFilter = filter || poll?.defaultFilter || 'glo_bal';
    console.log('🔍 PollDisplay handleTimeBarDateChange:', {
      date: date.toISOString(),
      filter,
      pollDefaultFilter: poll?.defaultFilter,
      currentFilter
    });
    fetchUniqueVotes(date, currentFilter);
  }, [fetchUniqueVotes, poll?.defaultFilter]);

  // Ensure forum existence is verified client-side using secureHash
  useEffect(() => {
    const checkForum = async () => {
      try {
        const res = await fetch(`/api/forums/poll/${poll.secureHash}`);
        if (!res.ok) return;
        const data = await res.json();
        setForumExists(!!data.exists);
      } catch (_) {
        // keep previous state on error
      }
    };
    checkForum();
  }, [poll.secureHash, poll._count?.comments]);

  const handleMediaClick = (type: 'video' | 'image', url: string) => {
    if (type === 'video') {
      window.open(url, '_blank');
    } else {
      window.open(url, '_blank');
    }
  };

  const handleQRCodeClick = () => {
    // Implement QR code functionality
  };

  const handleShare = (platform: string) => {
    // Implement share functionality
  };

  const handleNotificationToggle = async () => {
    if (!isLoggedIn) return;

    try {
      const response = await fetch(`/api/public/polls/${pollNumber}/notifications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ enabled: !isNotified }),
      });

      if (!response.ok) {
        throw new Error('Failed to toggle notification');
      }

      setIsNotified(!isNotified);
    } catch (error) {
      console.error('Error toggling notification:', error);
    }
  };

  const handleAdvancedAnalytics = () => {
    // Implement advanced analytics functionality
  };

  const handleHeatMap = () => {
    // Implement heat map functionality
  };

  const handleForumClick = () => {
    if (!hasForum) return;
    // Implement forum click functionality
  };

  const handleReportPoll = () => {
    // Implement report poll functionality
  };

  const handleToggleFullscreen = () => {
    // Implement fullscreen toggle functionality
  };

  // Fetch reactions on mount
  const fetchReactions = useCallback(async () => {
    if (!isLoggedIn) return;
    
    try {
      const response = await fetch(`/api/public/polls/${pollNumber}/reactions`);
      if (!response.ok) throw new Error('Failed to fetch reactions');
      
      const data = await response.json();
      setUserReaction(data.userReaction);
      setReactionCounts({
        likes: data.counts.likes,
        dislikes: data.counts.dislikes
      });
    } catch (error) {
      console.error('Error fetching reactions:', error);
    }
  }, [pollNumber, isLoggedIn]);

  // Handle reaction updates from PollActions
  const handleReactionUpdate = useCallback((type: string, likeCount: number, dislikeCount: number) => {
    setReactionCounts({ likes: likeCount, dislikes: dislikeCount });
    
    // Update user reaction state
    setUserReaction(prevReaction => {
      if (type === 'LIKE') {
        return prevReaction === 'LIKE' ? null : 'LIKE';
      } else if (type === 'DISLIKE') {
        return prevReaction === 'DISLIKE' ? null : 'DISLIKE';
      }
      return prevReaction;
    });
  }, []);

  // Fetch reactions on mount
  useEffect(() => {
    if (isLoggedIn) {
      fetchReactions();
    }
  }, [isLoggedIn, fetchReactions]);

  if (!poll) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <p style={{ color: colors.text.secondary }}>Poll not found</p>
      </div>
    );
  }

  // Debug logging
  return (
    <div className="space-y-3" style={{ color: colors.text.primary }}>
      {/* Title Section with PollCard look */}
      <div className="rounded-lg p-4 mb-2" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.borderHover, borderWidth: '1px' }}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold" style={{ 
              color: poll.status === 'ended' ? colors.text.primary + 'B3' : colors.text.primary 
            }}>{poll.title}
              {/* Show filter icon if defaultFilter is not 'glo_bal' or if a location filter is active */}
              {(poll.defaultFilter && poll.defaultFilter !== 'glo_bal') && (
                <span
                  className="inline-flex items-center gap-1 ml-2 rounded px-2 py-1 text-xs cursor-help shadow-sm transition-colors"
                  style={{ 
                    backgroundColor: colors.background.tertiary, 
                    borderColor: colors.ui.border, 
                    borderWidth: '1px',
                    color: colors.text.primary 
                  }}
                  title={getFilterTooltipUserOnly(poll.defaultFilter, t)}
                >
                  <FiMapPin className="w-3 h-3" />
                </span>
              )}
            </h1>
            {poll.status === 'ended' && <EndedBadge size="md" />}
            {/* Removed duplicate location filter badge next to title */}
          </div>
        </div>
        {poll.description && (
          <p className="mb-2" style={{ color: colors.text.secondary }}>{poll.description}</p>
        )}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-2">
            <User size={16} style={{ color: colors.text.primary }} />
            <span className="font-bold" style={{ color: colors.text.primary }} title={poll.isAnonymous ? t('polls.anonymousTooltip') : undefined}>
              {poll.isAnonymous ? 'Anonymous' : poll.user?.username}
            </span>
            <div className="flex items-center space-x-1" title={t('polls.totalVotes')}>
              <TrendingUp size={16} style={{ color: colors.text.secondary }} />
              <span style={{ color: colors.text.secondary }}>
                {poll.totalVotes}
              </span>
            </div>
            <span style={{ color: colors.text.secondary }}>•</span>
            <div className="flex items-center space-x-1" title={t('polls.uniqueVoters')}>
              <Users size={16} style={{ color: colors.text.secondary }} />
              <span style={{ color: colors.text.secondary }}>
                {poll.uniqueVoters ?? poll.totalVotes}
              </span>
            </div>
            {typeof poll.qualityScore === 'number' && poll.qualityScore > 0 && (
              <>
                <span style={{ color: colors.text.secondary }}>•</span>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <svg
                      key={star}
                      className="w-4 h-4"
                      style={{
                        fill: star <= Math.round(poll.qualityScore) ? colors.text.secondary : 'none',
                        stroke: colors.text.secondary,
                        strokeWidth: 1.5,
                        opacity: 0.5,
                      }}
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.967a1 1 0 00.95.69h4.175c.969 0 1.371 1.24.588 1.81l-3.38 2.455a1 1 0 00-.364 1.118l1.287 3.966c.3.922-.755 1.688-1.54 1.118l-3.38-2.454a1 1 0 00-1.175 0l-3.38 2.454c-.784.57-1.838-.196-1.54-1.118l1.287-3.966a1 1 0 00-.364-1.118L2.05 9.394c-.783-.57-.38-1.81.588-1.81h4.175a1 1 0 00.95-.69l1.286-3.967z" />
                    </svg>
                  ))}
                </div>
              </>
            )}
          </div>
          <span className="text-sm" style={{ color: colors.text.secondary }}>
            {formatDistanceToNow(new Date(poll.createdAt), { addSuffix: true })}
          </span>
        </div>
      </div>



      {/* Barchart Section */}
      <div className="rounded-lg p-3 mb-2" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.borderHover, borderWidth: '1px' }}>
        <PollAnalytics
          pollNumber={pollNumber}
          poll={poll}
          userLevel={userLevel}
          isLoggedIn={isLoggedIn}
          isPollCreator={isPollCreator}
          isShared={isShared}
          isFullscreen={isFullscreen}
          isLocationFiltered={locationFilter?.isActive || false}
          locationFilter={locationFilter}
          onChartDataUpdate={handleTimeBarDateChange}
        />
        <div className="mt-2 pt-2" style={{ borderTopColor: colors.ui.border, borderTopWidth: '1px' }}>
          <div className="flex items-center justify-end">
            <PollActions
              poll={poll}
              isLoggedIn={isLoggedIn}
              isNotified={isNotified}
              hasForum={forumExists}
              pollNumber={pollNumber}
              userLevel={userLevel}
              isLiked={userReaction === 'LIKE'}
              isDisliked={userReaction === 'DISLIKE'}
              currentUserId={session?.user?.id}
              onReactionUpdate={handleReactionUpdate}
              onNotificationToggle={setIsNotified}
              chartData={chartData}
              userLevelNumber={userLevel}
            />
          </div>
        </div>
      </div>

      {/* Comments Section */}
      {allowComments && (
        <div className="rounded-lg p-4" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.borderHover, borderWidth: '1px' }}>
          <EnhancedCommentSection
            pollId={pollNumber}
            initialCommentCount={poll.totalComments ?? 0}
            pollStatus={poll.status}
            userLevel={isLoggedIn ? (session?.user?.userLevel || "user") : undefined}
            initialComments={initialComments}
            hasForum={hasForum}
            forumCreatedAt={forumCreatedAt}
            isReadOnly={isReadOnly}
          />
        </div>
      )}
    </div>
  );
};

export default PollDisplay; 