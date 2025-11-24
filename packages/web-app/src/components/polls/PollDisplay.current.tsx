'use client';

import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import TimeBar from './TimeBar';
import Image from 'next/image';
import { formatDistanceToNow, format } from 'date-fns';
import { signIn } from 'next-auth/react';
import { 
  User,
  TrendingUp,
  MessageSquare,
  Star, 
  ThumbsUp, 
  ThumbsDown, 
  Bell, 
  QrCode, 
  Image as ImageIcon, 
  Video, 
  Map as MapIcon, 
  Filter, 
  Maximize2, 
  MessageCircle, 
  Share2, 
  MoreHorizontal, 
  Flag, 
  X, 
  Download, 
  ChevronDown, 
  Smile
} from 'lucide-react';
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
import BarChart from '../charts/BarChart';
import { cn } from '@/lib/utils';
import BookmarkButton from '../polls/BookmarkButton';
import FullScreenOverlay from './FullScreenOverlay';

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

export interface PollDisplayProps {
  pollNumber: string;
  userLevel: number; // Changed from UserLevel to number
  isLoggedIn: boolean;
  isPollCreator: boolean;
  selectedDate: Date;
  isShared: boolean;
  initialPoll: {
    id: string;
    title: string;
    description: string | null;
    createdAt: string;
    isAnonymous: boolean;
    user: {
      id: string;
      name: string;
      username: string;
      image: string | null;
    };
    options: {
      id: string;
      text: string;
      votes: number;
      color?: string;
    }[];
    totalVotes: number;
    totalComments: number;
    imageUrl?: string | null;
    youtubeUrl?: string | null;
    secureHash: string;
  };
}

// Add cache for qualifying users with TTL
interface CacheEntry {
  qualifies: boolean;
  timestamp: number;
}

const qualifyingUsersCache = new Map<string, CacheEntry>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

const check3x3StarPlay = async (userId: string): Promise<boolean> => {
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
    console.error('Error checking 3x3StarPlay:', error);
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

const PollDisplay = ({
  pollNumber,
  userLevel,
  isLoggedIn,
  isPollCreator,
  selectedDate,
  isShared,
  initialPoll,
}: PollDisplayProps) => {
  const { t } = useTranslation();
  const [poll, setPoll] = useState(initialPoll);
  const [isLoading, setIsLoading] = useState(false);
  const [userReaction, setUserReaction] = useState<'LIKE' | 'DISLIKE' | null>(null);
  const [reactionCounts, setReactionCounts] = useState({ likes: 0, dislikes: 0 });
  const [newComment, setNewComment] = useState('');
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [expandedReplies, setExpandedReplies] = useState<Set<string>>(new Set());
  const [pagination, setPagination] = useState<PaginationInfo>({
    total: 0,
    pages: 0,
    currentPage: 1,
    limit: 10,
    hasMore: false
  });
  const [qualifyingUsers, setQualifyingUsers] = useState<Set<string>>(new Set());
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [showUserPolls, setShowUserPolls] = useState(false);
  const [isFeatureEnabled, setIsFeatureEnabled] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);
  const [overlayContent, setOverlayContent] = useState<{
    type: 'video' | 'image';
    url: string;
  } | null>(null);
  const [showQRCode, setShowQRCode] = useState(false);
  const [qrCodeRef, setQrCodeRef] = useState<HTMLDivElement | null>(null);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState<{ target: 'new' | 'edit' | 'reply', commentId?: string } | null>(null);
  const [emojiPickerPosition, setEmojiPickerPosition] = useState({ x: 0, y: 0 });
  const [emojiPickerTarget, setEmojiPickerTarget] = useState<'new' | 'edit' | 'reply' | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const emojiPickerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const MAX_COMMENT_LENGTH = 340; // Maximum characters allowed in a comment
  const EDIT_TIME_LIMIT = 5 * 60 * 1000; // 5 minutes in milliseconds
  const { data: session } = useSession();
  const currentUserId = session?.user?.id;
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [hasForum, setHasForum] = useState(false);
  const [showForumGuidance, setShowForumGuidance] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [historicalData, setHistoricalData] = useState<HistoricalData[]>([]);
  const [isDataFilterActive, setIsDataFilterActive] = useState(false);
  const [startDate, setStartDate] = useState<Date>(new Date(initialPoll.createdAt));
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [currentDate, setCurrentDate] = useState<Date>(selectedDate);
  const chartRef = useRef<HTMLDivElement>(null);
  const [isNotified, setIsNotified] = useState(false);
  const pollRef = useRef<HTMLDivElement>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const componentRef = useRef<HTMLDivElement>(null);
  const [isFullscreenOverlayOpen, setIsFullscreenOverlayOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isReactionLoading, setIsReactionLoading] = useState(false);


  const userLevelMap = { bronze: 1, silver: 2, gold: 3, platinum: 4 };

  // Ensure dates are valid
  useEffect(() => {
    if (!selectedDate || isNaN(selectedDate.getTime())) {
      setCurrentDate(new Date());
    } else {
      setCurrentDate(selectedDate);
    }
  }, [selectedDate]);

  // Debug: Log initial poll data and check forum on mount
  useEffect(() => {
    console.log('🚀 Component mounted with poll data:', {
      id: poll.id,
      title: poll.title,
      commentCount: poll.commentCount,
      secureHash: poll.secureHash,
      hasForum: hasForum
    });
    
    // Check forum immediately on mount
    if (poll.commentCount >= 1000) {
      const checkForumOnMount = async () => {
        try {
          const response = await fetch(`/api/forums/poll/${poll.secureHash}`);
          if (response.ok) {
            const data = await response.json();
            setHasForum(!!data.exists);
          }
        } catch (error) {
          console.error('🚀 Error checking forum on mount:', error);
        }
      };
      checkForumOnMount();
    }
  }, [poll.commentCount, poll.secureHash]);

  useEffect(() => {
    if (pollNumber) {
      fetchComments(1).catch(error => {
        console.error('Error in initial comment fetch:', error);
        toast.error('Failed to load comments');
      });
    } else {
      console.warn('No poll number provided for comment fetching');
    }
  }, [pollNumber]);

  const canEditComment = (createdAt: string) => {
    const commentTime = new Date(createdAt).getTime();
    const currentTime = new Date().getTime();
    return currentTime - commentTime <= EDIT_TIME_LIMIT;
  };

  const handleEditComment = async (commentId: string, content: string) => {
    // Find if this is a reply and get its parent comment
        const parentComment = comments.find(comment => 
          comment.replies?.some(reply => reply.id === commentId)
        );
    const isReply = !!parentComment;

    if (!canEditComment(
      isReply 
        ? parentComment?.replies?.find(r => r.id === commentId)?.createdAt || ''
        : comments.find(c => c.id === commentId)?.createdAt || ''
    )) {
      toast.error('Comment can no longer be edited (5-minute limit)');
      return;
    }

    try {
      const endpoint = isReply 
        ? `/api/polls/${pollNumber}/comments/${parentComment.id}/replies`
        : `/api/comments/${commentId}`;

      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          content,
          replyId: isReply ? commentId : undefined,
          parentId: isReply ? parentComment.id : undefined
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to edit comment');
      }

      const updatedComment = await response.json();

      // Update the comments state
      setComments(prevComments => {
        if (isReply) {
          // If it's a reply, update it in the replies array
          return prevComments.map(comment => {
            if (comment.id === parentComment.id) {
              const updatedReplies = comment.replies?.map(reply => 
                reply.id === commentId 
                  ? { ...updatedComment, user: reply.user }
                  : reply
              ) || [];
            return {
              ...comment,
                replies: updatedReplies
            };
          }
          return comment;
          });
        } else {
          // If it's a main comment, update it in the main comments array
          return prevComments.map(comment => 
            comment.id === commentId 
              ? { ...updatedComment, user: comment.user, replies: comment.replies || [] }
              : comment
          );
        }
      });

      setEditingCommentId(null);
      setEditContent('');
      toast.success('Comment updated successfully');
    } catch (error) {
      console.error('Error editing comment:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to edit comment');
    }
  };

  const startEditing = (comment: Comment) => {
    setEditingCommentId(comment.id);
    setEditContent(comment.content);
  };

  const cancelEditing = () => {
    setEditingCommentId(null);
    setEditContent('');
  };

  const handleDeleteComment = async (commentId: string) => {
    // Find if this is a reply and get its parent comment
        const parentComment = comments.find(comment => 
          comment.replies?.some(reply => reply.id === commentId)
        );
    const isReply = !!parentComment;

    if (!canEditComment(
      isReply 
        ? parentComment?.replies?.find(r => r.id === commentId)?.createdAt || ''
        : comments.find(c => c.id === commentId)?.createdAt || ''
    )) {
      toast.error('Comment can no longer be deleted (5-minute limit)');
      return;
    }

    try {
      const endpoint = isReply 
        ? `/api/polls/${pollNumber}/comments/${parentComment.id}/replies/${commentId}`
        : `/api/comments/${commentId}`;

      const response = await fetch(endpoint, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete comment');
      }

      // Remove the comment from the state
      setComments(prevComments => {
        if (isReply) {
          // If it's a reply, filter it out from the replies array
          return prevComments.map(comment => {
            if (comment.id === parentComment.id) {
              const updatedReplies = comment.replies?.filter(reply => reply.id !== commentId) || [];
              return {
            ...comment,
                replies: updatedReplies
              };
            }
            return comment;
          });
        } else {
          // If it's a main comment, filter it out from the main comments array
          return prevComments.filter(comment => comment.id !== commentId);
        }
      });
      toast.success('Comment deleted successfully');
    } catch (error) {
      console.error('Error deleting comment:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to delete comment');
    }
  };

  useEffect(() => {
    console.log('Initial Poll Data:', {
      id: initialPoll.id,
      title: initialPoll.title,
      imageUrl: initialPoll.imageUrl,
      youtubeUrl: initialPoll.youtubeUrl
    });
  }, [initialPoll]);

  useEffect(() => {
    fetchComments();
  }, [pollNumber]);

  useEffect(() => {
    if (selectedDate) {
      fetchHistoricalData(selectedDate);
    }
  }, [selectedDate, pollNumber]);

  // Move fetchReactions here, before the useEffect that uses it
  const fetchReactions = useCallback(async () => {
    try {
      const response = await fetch(`/api/public/polls/${poll.secureHash}/reactions`);
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Response not ok:', errorText);
        throw new Error(`Failed to fetch reactions: ${response.status} ${errorText}`);
      }
      
      const data = await response.json();
      setUserReaction(data.userReaction);
      setReactionCounts({
        likes: data.counts.likes,
        dislikes: data.counts.dislikes
      });
    } catch (error) {
      console.error('Error fetching reactions:', error);
      console.error('Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      });
    }
  }, [poll.secureHash, isLoggedIn]);

  // Fetch reactions on mount
  useEffect(() => {
    if (isLoggedIn) {
      fetchReactions();
    } else {
    }
  }, [isLoggedIn, fetchReactions]);

  // Debug userReaction state changes
  useEffect(() => {
  }, [userReaction]);

  // Add effect to clear expired cache entries
  useEffect(() => {
    const cleanupCache = () => {
      const now = Date.now();
      qualifyingUsersCache.forEach((data, userId) => {
        if (now - data.timestamp >= CACHE_TTL) {
          qualifyingUsersCache.delete(userId);
        }
      });
    };

    // Clean up cache every minute
    const interval = setInterval(cleanupCache, 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Add ESC key listener for fullscreen mode
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isFullscreen) {
        handleToggleFullscreen();
      }
    };

    if (isFullscreen) {
      document.addEventListener('keydown', handleEscKey);
    }

    return () => {
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [isFullscreen]);

  // Add effect to check feature flag
  useEffect(() => {
    const checkFeatureFlag = async () => {
      try {
        const response = await fetch('/api/admin/feature-flags');
        if (response.ok) {
          const data = await response.json() as Record<string, boolean>;
          const enabled = data[FEATURE_FLAGS.THREE_X_THREE_STAR_PLAY] ?? false;
          setIsFeatureEnabled(enabled);
        }
      } catch (error) {
        console.error('Error checking feature flag:', error);
        setIsFeatureEnabled(false);
      }
    };
    checkFeatureFlag();
  }, []);

  // Update the checkUsers effect to respect feature flag
  useEffect(() => {
    const checkUsers = async () => {
      if (!isFeatureEnabled || comments.length === 0) {
        return;
      }

      const newQualifyingUsers = new Set<string>();
      console.log('Starting 3x3 Star Play check for users:', 
        comments.map(c => `Username: ${c.user.username}, ID: ${c.user.id}`)
      );
      
      // Get unique user IDs from comments
      const uniqueUserIds = Array.from(new Set(
        comments
          .map(comment => comment.user.id)
          .filter((id): id is string => id !== undefined)
      ));
      // Batch check users
      const userChecks = uniqueUserIds.map(async (userId) => {
        const qualifies = await check3x3StarPlay(userId);
        if (qualifies) {
          newQualifyingUsers.add(userId);
        }
      });

      // Wait for all checks to complete
      await Promise.all(userChecks);
      setQualifyingUsers(newQualifyingUsers);
    };
    
    checkUsers();
  }, [comments, isFeatureEnabled]);

  // Add effect to recheck qualification when poll status changes
  useEffect(() => {
    const recheckQualification = async () => {
      const userIds = Array.from(qualifyingUsers);
      for (const userId of userIds) {
        const stillQualifies = await check3x3StarPlay(userId);
        if (!stillQualifies) {
          setQualifyingUsers(prev => {
            const next = new Set(prev);
            next.delete(userId);
            return next;
          });
        }
      }
    };

    // Recheck every 5 minutes
    const interval = setInterval(recheckQualification, CACHE_TTL);
    return () => clearInterval(interval);
  }, [qualifyingUsers]);

  const fetchHistoricalData = async (date: Date) => {
    try {
      setIsLoading(true);
      const response = await fetch(
        `/api/polls/${pollNumber}/historical-data?date=${date.toISOString()}`
      );
      if (!response.ok) throw new Error('Failed to fetch historical data');
      const data = await response.json();
      // Update historical data state
      setHistoricalData(prevData => [...prevData, {
        date: date.toISOString(),
        options: data.options || []
      }]);

      // Update poll with historical data
      if (data.options && data.options.length > 0) {
        const totalVotes = data.options.reduce((sum: number, option: any) => sum + option.votes, 0);
        setPoll(prevPoll => ({
          ...prevPoll,
          options: prevPoll.options.map(option => {
            const historicalOption = data.options.find((o: any) => o.id === option.id);
            return {
              ...option,
              votes: historicalOption?.votes ?? option.votes
            };
          }),
          totalVotes
        }));
      }
    } catch (error) {
      console.error('Error fetching historical data:', error);
      toast.error('Failed to load historical data');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchComments = async (page = 1) => {
    setIsLoadingComments(true);
    try {
      const response = await fetch(`/api/public/polls/${pollNumber}/comments?page=${page}&limit=${pagination.limit}`);
      if (!response.ok) throw new Error('Failed to fetch comments');
      const data = await response.json() as { comments: Comment[], pagination?: PaginationInfo };
      
      if (page === 1) {
        setComments(data.comments || []);
      } else {
        setComments(prev => [...prev, ...(data.comments || [])]);
      }

      // Set pagination with default values if data.pagination is undefined
      setPagination({
        total: data.pagination?.total || 0,
        pages: data.pagination?.pages || 0,
        currentPage: data.pagination?.currentPage || 1,
        limit: data.pagination?.limit || pagination.limit,
        hasMore: data.pagination?.hasMore || false
      });

      // Check if we've reached the 1000 comment threshold
      if (data.pagination.total >= 1000 && !hasForum) {
        // Check if forum exists (use secureHash, not internal ID)
        const forumResponse = await fetch(`/api/forums/poll/${poll.secureHash}`);
        const forumData = await forumResponse.json();
        
        if (!forumData.exists) {
          // Create forum and migrate comments
          const createForumResponse = await fetch('/api/forums', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              pollId: poll.id,
              title: `Discussion: ${poll.title}`,
              migrateComments: true
            }),
          });

          if (createForumResponse.ok) {
            setHasForum(true);
          } else {
            // Notify admins about the failure
            await fetch('/api/admin/notifications', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                type: 'FORUM_CREATION_FAILED',
                pollId: poll.id,
                pollTitle: poll.title,
                error: await createForumResponse.text()
              }),
            });
            // Silently set hasForum to true to prevent repeated attempts
            setHasForum(true);
          }
        } else {
          setHasForum(true);
        }
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
      toast.error('Failed to load comments');
    } finally {
      setIsLoadingComments(false);
    }
  };

  const handleReaction = useCallback(async (type: 'LIKE' | 'DISLIKE') => {
    if (!isLoggedIn) {
      signIn(undefined, { callbackUrl: window.location.href });
      return;
    }

    if (isReactionLoading) {
      return;
    }

    try {
      setIsReactionLoading(true);
      const response = await fetch(`/api/public/polls/${pollNumber}/reactions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type }),
        credentials: 'include',
      });

      if (response.status === 401) {
        signIn(undefined, { callbackUrl: window.location.href });
        return;
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        console.error('Failed to update reaction:', {
          status: response.status,
          statusText: response.statusText,
          error: errorData
        });
        throw new Error('Failed to update reaction');
      }

      const data = await response.json();
      // Update the user's reaction state based on the current state
      setUserReaction(prevReaction => {
        // If clicking the same reaction type, remove it (toggle off)
        if (prevReaction === type) {
          return null;
        }
        // Otherwise, set the new reaction (switch from one to another or set new)
        return type;
      });

      // Update the reaction counts from the API response
      setReactionCounts({
        likes: data.likeCount || 0,
        dislikes: data.dislikeCount || 0
      });
      // Fetch the latest reaction state to ensure synchronization
      await fetchReactions();
    } catch (error) {
      console.error('Error updating reaction:', error);
      toast.error('Failed to update reaction');
    } finally {
      setIsReactionLoading(false);
    }
  }, [isLoggedIn, pollNumber, isReactionLoading]);

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    try {
      const response = await fetch(`/api/polls/${pollNumber}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: newComment }),
      });

      if (!response.ok) throw new Error('Failed to add comment');

      const newCommentData = await response.json();
      
      // Add user information to the new comment
      const commentWithUser = {
        ...newCommentData,
        user: {
          id: session?.user?.id,
          name: session?.user?.name || 'Anonymous'
        }
      };

      setComments(prevComments => [commentWithUser, ...prevComments]);
      setNewComment('');
    } catch (error) {
      console.error('Error adding comment:', error);
      toast.error('Failed to add comment');
    }
  };

  const handleLoadMore = () => {
    if (pagination.hasMore) {
      fetchComments(pagination.currentPage + 1);
    }
  };

  const toggleReplies = async (commentId: string) => {
    if (expandedReplies.has(commentId)) {
      // Hide replies
      setExpandedReplies(prev => {
        const next = new Set(prev);
        next.delete(commentId);
        return next;
      });
    } else {
      // Show replies
      setExpandedReplies(prev => new Set(prev).add(commentId));
      // Fetch replies if not already loaded
      const comment = comments.find(c => c.id === commentId);
      if (comment && (!comment.replies || comment.replies.length === 0)) {
        try {
          const response = await fetch(`/api/polls/${pollNumber}/comments/${commentId}/replies`);
          if (!response.ok) throw new Error('Failed to fetch replies');
          const data = await response.json();
          setComments(prev => prev.map(c => 
            c.id === commentId ? { ...c, replies: data.replies } : c
          ));
        } catch (error) {
          console.error('Error fetching replies:', error);
        }
      }
    }
  };

  const handleUserIconClick = (userId: string) => {
    if (!qualifyingUsers.has(userId)) {
      return;
    }
    
    // Find the comment to get the username
    const comment = comments.find(c => c.user.id === userId);
    if (!comment) {
      return;
    }

    // Navigate to search page with username as query
    router.push(`/search?q=${encodeURIComponent(comment.user.username)}`);
  };

  const chartData = useMemo(() => {
    if (!poll || !poll.options || poll.options.length === 0) {
      return {
        labels: [],
        datasets: [{
          label: 'Votes',
          data: [],
          backgroundColor: [],
          borderColor: [],
          borderWidth: 1,
          barThickness: 30,
          maxBarThickness: 30,
        }]
      };
    }

    const validOptions = poll.options.filter(option => option && option.text && option.text.trim().length > 0);
    if (validOptions.length === 0) {
      return {
        labels: [],
        datasets: [{
          label: 'Votes',
          data: [],
          backgroundColor: [],
          borderColor: [],
          borderWidth: 1,
          barThickness: 30,
          maxBarThickness: 30,
        }]
      };
    }

    const labels = validOptions.map(option => option.text.trim());
    const data = validOptions.map(option => option.votes || 0);
    const backgroundColor = validOptions.map(option => {
      const color = option.color || '#0000FF';
      const r = parseInt(color.slice(1, 3), 16);
      const g = parseInt(color.slice(3, 5), 16);
      const b = parseInt(color.slice(5, 7), 16);
      return `rgba(${r}, ${g}, ${b}, 0.8)`;
    });
    const borderColor = validOptions.map(option => option.color || '#0000FF');

    console.log('Chart data prepared:', {
      labels,
      data,
      backgroundColor,
      borderColor,
      totalVotes: poll.totalVotes,
      optionsCount: validOptions.length
    });

    return {
      labels,
      datasets: [{
        label: 'Votes',
        data,
        backgroundColor,
        borderColor,
        borderWidth: 1,
        barThickness: 30,
        maxBarThickness: 30,
      }]
    };
  }, [poll]);

  // Persist a baseline for fullscreen scaling using the first chart render
  const fullscreenBaselineRef = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (fullscreenBaselineRef.current) return;
    if (chartData && Array.isArray(chartData.datasets?.[0]?.data) && chartData.datasets[0].data.length > 0) {
      const initialMax = Math.max(...(chartData.datasets[0].data as number[]));
      fullscreenBaselineRef.current = isFinite(initialMax) && initialMax > 0 ? initialMax : undefined;
    }
  }, [chartData]);

  const handleMediaClick = (type: 'video' | 'image', url: string) => {
    if (type === 'video') {
      // Convert YouTube watch URL to embed URL
      const videoId = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/)?.[1];
      if (videoId) {
        url = `https://www.youtube.com/embed/${videoId}`;
      }
    }
    setOverlayContent({ type, url });
    setShowOverlay(true);
  };

  const closeOverlay = () => {
    setShowOverlay(false);
    setOverlayContent(null);
  };

  const handleReportPoll = async () => {
    if (!isLoggedIn) {
      // Show sign in prompt if user is not logged in
      signIn(undefined, { callbackUrl: window.location.href });
      return;
    }

    try {
      const response = await fetch('/api/content/report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'poll',
          contentId: poll.id,
          reason: 'Reported by user'
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to report poll');
      }

      // Show success message
      toast.success('Poll reported successfully');
    } catch (error) {
      console.error('Error reporting poll:', error);
      toast.error('Failed to report poll');
    }
  };

  // Create a deep link URL that will open the app with the poll
  const deepLinkUrl = `trudat://poll/${pollNumber}`;
  
  // Fallback URL for app store if app is not installed
  const appStoreUrl = process.env.NEXT_PUBLIC_APPLE_APP_STORE_URL || 'https://apps.apple.com/app/trudat';
  const playStoreUrl = process.env.NEXT_PUBLIC_GOOGLE_PLAY_STORE_URL || 'https://play.google.com/store/apps/details?id=com.trudat.app';
  
  // Combined URL with fallback
  const qrCodeUrl = `${deepLinkUrl}?fallback=${encodeURIComponent(appStoreUrl)}&android=${encodeURIComponent(playStoreUrl)}`;

  const handleShareQRCode = async () => {
    if (!qrCodeRef) return;

    try {
      // Convert the QR code div to a canvas
      const canvas = await html2canvas(qrCodeRef);
      
      // Convert canvas to blob
      canvas.toBlob(async (blob) => {
        if (!blob) return;

        // Create a File object
        const file = new File([blob], 'trudat-poll-qr.png', { type: 'image/png' });

        // Create a more descriptive share message
        const shareMessage = `Join the discussion on "${poll.title}"!\n\n${poll.description}\n\nScan this QR code with your mobile device to open this poll in the trudat app and cast your vote.`;

        // Check if Web Share API is available
        if (navigator.share) {
          try {
            await navigator.share({
              title: poll.title,
              text: shareMessage,
              files: [file]
            });
          } catch (error) {
            console.error('Error sharing:', error);
            // Fallback to download if sharing fails
            downloadQRCode();
          }
        } else {
          // Fallback to download if Web Share API is not available
          downloadQRCode();
        }
      }, 'image/png');
    } catch (error) {
      console.error('Error generating QR code image:', error);
      toast.error('Failed to share QR code');
    }
  };

  const downloadQRCode = () => {
    if (!qrCodeRef) return;

    html2canvas(qrCodeRef).then(canvas => {
      const link = document.createElement('a');
      link.download = 'trudat-poll-qr.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    });
  };

  const handleReplySubmit = async (commentId: string) => {
    if (!replyContent.trim()) return;

    // Find if this is a reply to a reply
    const parentComment = comments.find(comment => 
      comment.replies?.some(reply => reply.id === commentId)
    );
    const isReplyToReply = !!parentComment;

    // Continue with the reply submission
    try {
      const endpoint = `/api/polls/${pollNumber}/comments/${commentId}/replies`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          content: replyContent,
          parentId: commentId
        }),
      });

      if (!response.ok) throw new Error('Failed to post reply');
      const newReply = await response.json();
      
      setComments(prev => prev.map(c => {
        if (c.id === commentId) {
          const updatedReplies = c.replies ? [...c.replies, newReply] : [newReply];
          return { ...c, replies: updatedReplies };
        }
        return c;
      }));

      if (!expandedReplies.has(commentId)) {
        setExpandedReplies(prev => new Set(prev).add(commentId));
      }

      setReplyingTo(null);
      setReplyContent('');
    } catch (error) {
      console.error('Error posting reply:', error);
      toast.error('Failed to post reply');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent, commentId?: string) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (commentId) {
        handleReplySubmit(commentId);
      } else {
        handleAddComment();
      }
    }
  };

  const handleEmojiClick = (emoji: string) => {
    if (emojiPickerTarget === 'edit') {
      setEditContent(prev => {
        const newContent = prev + emoji;
        return newContent.length <= MAX_COMMENT_LENGTH ? newContent : prev;
      });
    } else if (emojiPickerTarget === 'reply') {
      setReplyContent(prev => {
        const newContent = prev + emoji;
        return newContent.length <= MAX_COMMENT_LENGTH ? newContent : prev;
      });
    } else {
      setNewComment(prev => {
        const newContent = prev + emoji;
        return newContent.length <= MAX_COMMENT_LENGTH ? newContent : prev;
      });
    }
    setShowEmojiPicker(null);
    setEmojiPickerTarget(null);
  };

  const toggleEmojiPicker = (e: React.MouseEvent, target: 'new' | 'edit' | 'reply') => {
    e.preventDefault();
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    
    // Calculate position to ensure picker stays within viewport
    let x = rect.left;
    let y = rect.bottom + 5;
    
    // Adjust x position if picker would go off right edge
    if (x + 300 > windowWidth) { // 300px is approximate width of picker
      x = windowWidth - 310;
    }
    
    // Adjust y position if picker would go off bottom edge
    if (y + 200 > windowHeight) { // 200px is approximate height of picker
      y = rect.top - 205;
    }
    
    setEmojiPickerPosition({ x, y });
    setEmojiPickerTarget(target);
    setShowEmojiPicker({ target, commentId: undefined });
  };

  // Add click outside handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target as Node)) {
        setShowEmojiPicker(null);
        setEmojiPickerTarget(null);
      }
    };

    if (showEmojiPicker) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showEmojiPicker]);

  // Add scroll handler
  useEffect(() => {
    const handleScroll = () => {
      if (showEmojiPicker) {
        setShowEmojiPicker(null);
        setEmojiPickerTarget(null);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [showEmojiPicker]);

  // Add effect to check for forum
  useEffect(() => {
    const checkForum = async () => {
      try {
        // Check if comments exceed 1000
        if (poll.commentCount >= 1000) {
          const response = await fetch(`/api/forums/poll/${poll.secureHash}`);
          if (response.ok) {
            const data = await response.json();
            setHasForum(!!data.exists);
          } else {
            console.error('❌ Forum API response not ok:', response.status);
          }
        } else {
          setHasForum(false);
        }
      } catch (error) {
        console.error('❌ Error checking forum:', error);
        setHasForum(false);
      }
    };
    
    checkForum();
  }, [poll.id, poll.commentCount, poll.secureHash]);

  const handleForumClick = () => {
    if (poll.commentCount >= 1000) {
      if (!isLoggedIn) {
        signIn(undefined, { callbackUrl: `/forums/${poll.secureHash}` });
        return;
      }
      if (hasForum) {
        // Check if forum actually exists or just can be created
        if (poll.commentCount >= 1000) {
          // Try to navigate to forum, if it doesn't exist, create it
          router.push(`/forums/${poll.secureHash}`);
        } else {
          // Create forum
          createForum();
        }
      } else {
        // Create forum
        createForum();
      }
    }
  };

  const createForum = async () => {
    try {
      const response = await fetch('/api/forums', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pollId: poll.id,
          title: `Discussion: ${poll.title}`,
          migrateComments: true
        }),
      });

      if (response.ok) {
        setHasForum(true);
        toast.success('Forum created successfully!');
        router.push(`/forums/${poll.secureHash}`);
      } else {
        toast.error('Failed to create forum');
      }
    } catch (error) {
      console.error('Error creating forum:', error);
      toast.error('Failed to create forum');
    }
  };
  const onHeatMap = () => {
    window.location.href = `/heat-map?pollNumber=${pollNumber}`;
  };

  const handleShare = async (platform: string) => {
    try {
      const pollUrl = `${window.location.origin}/polls/${poll.secureHash || poll.id}`;
      const shareText = `Check out this poll: "${poll.title}"\n\n${poll.description || ''}\n\nVote here: ${pollUrl}`;

      if (navigator.share) {
        await navigator.share({
          title: poll.title,
          text: shareText,
          url: pollUrl
        });
      } else {
        // Fallback for browsers that don't support Web Share API
        await navigator.clipboard.writeText(shareText);
        toast.success('Poll link copied to clipboard!');
      }
    } catch (error) {
      console.error('Error sharing poll:', error);
      toast.error('Failed to share poll');
    }
  };

  const handleDateChange = (date: Date) => {
    setCurrentDate(date);
    fetchHistoricalData(date);
  };

  const handleTimeRangeChange = useCallback((start: Date, end: Date) => {
    setStartDate(start);
    setEndDate(end);
    // Only fetch historical data if user has permission
    if (userLevel >= 2) {
      fetchHistoricalData(currentDate);
    }
  }, [currentDate, userLevel]);

  // Add fullscreen change event listener
  useEffect(() => {
    const handleFullscreenChange = () => {
      const wasFullscreen = isFullscreen;
      // Check for vendor-prefixed fullscreen properties
      const isNowFullscreen = !!(
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement ||
        (document as any).mozFullScreenElement ||
        (document as any).msFullscreenElement
      );
      setIsFullscreen(isNowFullscreen);
      
      // If we just exited fullscreen (either via ESC or close button), reset and refresh
      if (wasFullscreen && !isNowFullscreen) {
        setIsRefreshing(true);
        // Add a delay before refreshing to ensure fullscreen is fully exited
        setTimeout(() => {
          window.location.reload();
        }, 300);
      }
    };

    // Add listeners for all vendor prefixes
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);
    
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
    };
  }, [isFullscreen]);

  // Add keyboard shortcut for exiting fullscreen
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        document.exitFullscreen();
        // The fullscreenchange event will handle the reset and refresh
      }
    };

    if (isFullscreen) {
      document.addEventListener('keydown', handleKeyPress);
    }
    return () => {
      document.removeEventListener('keydown', handleKeyPress);
    };
  }, [isFullscreen]);

  const handleToggleFullscreen = () => {
    setIsFullscreenOverlayOpen(!isFullscreenOverlayOpen);
  };

  return (
    <div 
      ref={componentRef}
      className={cn(
        "bg-[#1A1A1A] rounded-lg shadow-lg overflow-hidden",
        isFullscreen && "fixed inset-0 z-50 bg-[#1A1A1A]"
      )}
    >
      {isRefreshing && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[60] flex items-center justify-center">
          <div className="bg-[#1A1A1A] p-6 rounded-lg flex items-center gap-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
            <span className="text-white">Resetting layout...</span>
          </div>
        </div>
      )}
      {/* Poll Header */}
      <div className={cn(
        "bg-[#1A1A1A] border border-[#333333] rounded-lg p-6 w-full",
        isFullscreen && "border-b-0"
      )}>
        <div className="space-y-2">
          <div className={cn(
            "flex justify-between items-start",
            isFullscreen && "ml-[4%] mt-8"
          )}>
            <h1 className={cn(
              "font-bold text-white",
              isFullscreen ? "text-4xl" : "text-2xl"
            )}>{poll.title}</h1>
            {isFullscreen && (
              <button
                onClick={handleToggleFullscreen}
                className="p-3 text-gray-400 hover:text-white transition-colors bg-black/50 rounded-full hover:bg-black/70"
                title="Exit fullscreen"
              >
                <X size={24} />
              </button>
            )}
          </div>
          <div className="flex justify-between items-center">
            {!isFullscreen && <p className="text-[#CCCCCC]">{poll.description}</p>}
            {!isFullscreen && (
              <span className="text-sm text-[#999999]" suppressHydrationWarning>
                {formatDistanceToNow(new Date(poll.createdAt), { addSuffix: true })}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Chart Section */}
      <div className={cn(
        "bg-[#1A1A1A] border border-[#333333] rounded-lg p-6 w-full",
        isFullscreen && "flex-1 flex flex-col border-t-0"
      )}>
        <div className={cn(
          "space-y-4",
          isFullscreen && "flex-1 flex flex-col items-center justify-center"
        )}>
          {/* Fullscreen Close Button - Bottom Right */}
          {isFullscreen && (
            <button
              onClick={handleToggleFullscreen}
              className="fixed bottom-6 right-6 p-3 text-gray-400 hover:text-white transition-colors bg-black/50 rounded-full hover:bg-black/70 z-10"
              title="Exit fullscreen"
            >
              <X size={24} />
            </button>
          )}
          <div className={cn(
            "w-full",
            isFullscreen ? "flex-1 min-h-[calc(100vh-300px)] max-w-[120%] mx-auto" : "h-[280px]"
          )} ref={chartRef}>
            <BarChart 
              data={chartData} 
              totalVotes={poll.totalVotes} 
              isFullscreen={isFullscreen} 
            />
          </div>

          {/* Poll Creator Info and Vote Count - Only show in non-fullscreen mode */}
          {!isFullscreen && (
            <div className="flex items-center justify-between text-sm mb-4">
              <div className="flex items-center space-x-4">
                <div className="flex items-center">
                  <User size={16} className="text-white" />
                  <span className="font-bold text-white">
                    {poll.isAnonymous ? 'Anonymous' : poll.user?.username}
                  </span>
                </div>
                <div className="flex items-center space-x-1">
                  <TrendingUp size={16} className="text-gray-400" />
                  <span className="text-gray-400">{poll.totalVotes}</span>
                </div>
                {poll.imageUrl && (
                  <button 
                    onClick={() => handleMediaClick('image', poll.imageUrl)}
                    className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-gray-800/50"
                    title="View image"
                  >
                    <Image size={20} />
                  </button>
                )}
                {poll.youtubeUrl && (
                  <button 
                    onClick={() => handleMediaClick('video', poll.youtubeUrl)}
                    className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-gray-800/50"
                    title="View video"
                  >
                    <Video size={20} />
                </button>
                )}
                <button
                  onClick={() => setShowQRCode(true)}
                  className="text-white hover:text-white transition-colors"
                  title="Share QR code"
                >
                  <QrCode size={18} />
                </button>
                <button
                  onClick={() => handleShare('general')}
                  className="text-white hover:text-white transition-colors"
                  title="Share poll"
                >
                  <Share2 size={18} />
                </button>
              </div>

              {/* Center Like/Dislike */}
              <div className="flex items-center -space-x-1">
                {/* Debug info - remove in production */}
                {process.env.NODE_ENV === 'development' && (
                  <div className="text-xs text-gray-500 mr-2">
                    {userReaction || 'none'}
                  </div>
                )}
                
                {/* Dislike Button */}
                <button
                  onClick={() => handleReaction('DISLIKE')}
                  disabled={!isLoggedIn || isReactionLoading}
                  className={`p-2 rounded-full transition-all duration-200 ${
                    !isLoggedIn || isReactionLoading
                      ? 'text-gray-500 cursor-not-allowed opacity-50' 
                      : userReaction === 'DISLIKE'
                        ? 'text-red-500 hover:text-red-400'
                        : userReaction === 'LIKE'
                          ? 'text-gray-400 cursor-not-allowed'
                          : 'text-white hover:text-gray-300'
                  }`}
                  title={
                    !isLoggedIn 
                      ? "Sign in to react" 
                      : isReactionLoading 
                        ? "Updating..." 
                        : userReaction === 'DISLIKE'
                          ? "Click to not dislike"
                          : userReaction === 'LIKE'
                            ? "Remove like first"
                            : "Dislike"
                  }
                >
                  <ThumbsDown 
                    size={18} 
                    fill={userReaction === 'DISLIKE' ? 'currentColor' : 'none'} 
                  />
                </button>
                
                {/* Like Button */}
                <button
                  onClick={() => handleReaction('LIKE')}
                  disabled={!isLoggedIn || isReactionLoading}
                  className={`p-2 rounded-full transition-all duration-200 ${
                    !isLoggedIn || isReactionLoading
                      ? 'text-gray-500 cursor-not-allowed opacity-50' 
                      : userReaction === 'LIKE'
                        ? 'text-white hover:text-gray-200'
                        : userReaction === 'DISLIKE'
                          ? 'text-gray-400 cursor-not-allowed'
                          : 'text-white hover:text-gray-300'
                  }`}
                  title={
                    !isLoggedIn 
                      ? "Sign in to react" 
                      : isReactionLoading 
                        ? "Updating..." 
                        : userReaction === 'LIKE'
                          ? "Click to unlike"
                          : userReaction === 'DISLIKE'
                            ? "Remove dislike first"
                            : "Like"
                  }
                >
                  <ThumbsUp 
                    size={18} 
                    fill={userReaction === 'LIKE' ? 'currentColor' : 'none'} 
                  />
                </button>
              </div>

              {/* Right Action Bar */}
              <div className="flex items-center space-x-2">
                <BookmarkButton pollNumber={poll.secureHash} />
                {!isPollCreator && (
                  <button
                    onClick={handleNotificationToggle}
                    className={`p-2 transition-colors ${
                      !isLoggedIn 
                        ? 'text-gray-400 cursor-not-allowed' 
                        : isNotified
                          ? 'text-white hover:text-gray-200'
                          : 'text-gray-400 hover:text-white'
                    }`}
                    title={!isLoggedIn 
                      ? "Sign in to enable notifications" 
                      : poll.isAnonymous 
                        ? "Get notified when new anonymous polls are created"
                        : "Get notified when this poll owner creates another poll"
                    }
                    disabled={!isLoggedIn}
                  >
                    <Bell size={18} fill={isNotified ? 'currentColor' : 'none'} />
                  </button>
                )}
                <button
                  onClick={handleAdvancedAnalytics}
                  className="p-2 text-gray-400 hover:text-white transition-colors"
                  title="Advanced analytics"
                >
                  <Filter size={18} />
                </button>
                <button
                  onClick={handleHeatMap}
                  className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  title="View heat map"
                >
                  <MapIcon size={18} />
                </button>
                <button
                  onClick={handleForumClick}
                  className={`p-2 transition-colors ${
                    hasForum
                      ? 'text-white hover:text-gray-300'
                      : 'text-gray-400 cursor-help'
                  }`}
                  title={hasForum 
                    ? poll.commentCount >= 1000 && !hasForum 
                      ? "Create forum discussion"
                      : "Join the discussion"
                    : `The Discussion Forum will be available when comments exceed 1000 (currently ${poll.commentCount})`
                  }
                >
                  <MessageSquare size={18} />
                  {/* Debug info - remove in production */}
                  {process.env.NODE_ENV === 'development' && (
                    <span className="text-sm ml-1 bg-green-500 text-white px-2 py-1 rounded font-bold">
                      🚨 UPDATED! {hasForum ? '✅' : '❌'} {poll.commentCount} | hasForum: {hasForum.toString()} | Can Create: {poll.commentCount >= 1000 ? 'Yes' : 'No'}
                    </span>
                  )}
                  {/* Manual test button - remove in production */}
                  {process.env.NODE_ENV === 'development' && (
                    <button
                      onClick={() => {
                        // Force check forum
                        fetch(`/api/forums/poll/${poll.secureHash}`)
                          .then(res => res.json())
                          .then(data => {
                            setHasForum(!!data.exists);
                          });
                      }}
                      className="ml-2 text-xs bg-blue-500 text-white px-1 py-0.5 rounded"
                      title="Manual forum check"
                    >
                      🔧
                    </button>
                  )}
                </button>
                <button
                  onClick={handleReportPoll}
                  className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  title="Report poll"
                >
                  <Flag size={18} fill="currentColor" />
                </button>
                <button
                  onClick={handleToggleFullscreen}
                  className="p-2 text-gray-400 hover:text-white transition-colors"
                  title="Toggle fullscreen"
                >
                  <Maximize2 size={18} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Time Slider */}
      <div className={cn(
        "bg-[#1A1A1A] border border-[#333333] rounded-lg p-6 w-full",
        isFullscreen && "border-t-0 -mt-[20px] mb-[200px]"
      )}>
        <div className={cn(
          "w-full",
          isFullscreen && "w-1/3 mx-auto"
        )}>
          <TimeBar
            pollNumber={pollNumber}
            startDate={startDate}
            endDate={endDate}
            currentDate={currentDate}
            onDateChange={handleDateChange}
            userLevel={userLevelMap[userLevel] || 1}
            isLoggedIn={isLoggedIn}
            isPollCreator={isPollCreator}
            isShared={isShared}
            isFullscreen={isFullscreen}
            poll={poll}
          />
        </div>
      </div>

      {/* Comments Section */}
      <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6 w-full">
        <div className="mb-4 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">
            {poll.commentCount} {t('comments.title')}
          </h2>
          {hasForum ? (
            isLoggedIn ? (
              <ForumLink
                href={`/forums/${poll.secureHash}`}
                className="inline-flex items-center px-3 py-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                title="Join the forum discussion"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Go to Forum
              </ForumLink>
            ) : (
              <button
                onClick={() => signIn(undefined, { callbackUrl: `/forums/${poll.secureHash}` })}
                className="inline-flex items-center px-3 py-1 bg-gray-600 text-gray-400 rounded-full hover:bg-gray-700 transition-colors"
                title="Sign in to access the forum"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Sign in to Access Forum
              </button>
            )
          ) : (
            <span 
              className="inline-flex items-center px-3 py-1 bg-gray-600 text-gray-400 rounded-full cursor-help"
              title={`The Discussion Forum will be available when comments exceed 1000 (currently ${poll.commentCount})`}
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              Forum
            </span>
          )}
          {!isLoggedIn && (
            <button
              onClick={() => signIn()}
              className="text-sm text-[#4A90E2] hover:text-[#357ABD]"
            >
              Sign in to comment
            </button>
          )}
        </div>

        {isLoggedIn && (
          <div className="mb-6">
            <div className="relative">
            <textarea
              value={newComment}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value.length <= MAX_COMMENT_LENGTH) {
                    setNewComment(value);
                  }
                }}
                onKeyPress={handleKeyPress}
              placeholder="Add a comment..."
              className="w-full p-3 bg-[#2A2A2A] text-white border border-[#333333] rounded-lg focus:outline-none focus:border-[#4A90E2]"
              rows={3}
            />
              <button
                onClick={(e) => toggleEmojiPicker(e, 'new')}
                className="absolute right-3 top-3 text-gray-400 hover:text-white transition-colors"
                title="Add emoji"
              >
                <Smile size={20} />
              </button>
            </div>
            <div className="flex justify-between items-center mt-2">
              <span className="text-sm text-[#999999]">
                {newComment.length}/{MAX_COMMENT_LENGTH} characters
              </span>
            <button
              onClick={handleAddComment}
                disabled={!newComment.trim() || newComment.length > MAX_COMMENT_LENGTH}
                className="px-4 py-2 bg-[#4A90E2] text-white rounded-lg hover:bg-[#357ABD] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Post Comment
            </button>
            </div>
          </div>
        )}

        {/* Emoji Picker */}
        {showEmojiPicker && (
          <div 
            ref={emojiPickerRef}
            className="fixed z-50 bg-[#2A2A2A] border border-[#333333] rounded-lg shadow-lg p-2"
            style={{
              left: emojiPickerPosition.x,
              top: emojiPickerPosition.y
            }}
          >
            <div className="grid grid-cols-5 gap-2">
              {EMOJI_SET.map(({ emoji, label }) => (
                <button
                  key={emoji}
                  onClick={() => handleEmojiClick(emoji)}
                  className="p-2 hover:bg-[#3A3A3A] rounded-lg transition-colors"
                  title={label}
                >
                  <span className="text-xl">{emoji}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment.id} className="bg-[#2A2A2A] p-4 rounded-lg">
              <div className="flex justify-between items-start">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                      <span className="text-sm font-medium text-gray-600">
                        {comment.user?.username?.charAt(0).toUpperCase() || 'A'}
                  </span>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <p className="text-sm font-medium text-white">
                          {comment.user?.username || 'Anonymous User'}
                        </p>
                        <span className="text-xs text-gray-500">
                    {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                  </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {isLoggedIn && !isReplyToReply && (
                    <button
                      onClick={() => setReplyingTo(comment.id)}
                      className="text-sm text-[#4A90E2] hover:text-[#357ABD] flex items-center gap-1"
                    >
                      <MessageSquare className="w-4 h-4" />
                      Reply
                    </button>
                  )}
                  {isLoggedIn && comment.user?.id && currentUserId === comment.user.id && canEditComment(comment.createdAt) && (
                    <>
                      {editingCommentId === comment.id ? (
                        <button
                          onClick={cancelEditing}
                          className="text-gray-400 hover:text-gray-300"
                        >
                          Cancel
                        </button>
                      ) : (
                        <button
                          onClick={() => startEditing(comment)}
                          className="text-[#4A90E2] hover:text-[#357ABD]"
                        >
                          Edit
                        </button>
                      )}
                      {editingCommentId !== comment.id && (
                        <button
                          onClick={() => handleDeleteComment(comment.id)}
                          className="text-red-500 hover:text-red-600"
                        >
                          Delete
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
              <div className="relative min-h-[60px]">
                {editingCommentId === comment.id ? (
                  <div className="mt-2">
                    <div className="relative">
                      <textarea
                        value={editContent}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value.length <= MAX_COMMENT_LENGTH) {
                            setEditContent(value);
                          }
                        }}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleEditComment(comment.id, editContent);
                          }
                        }}
                        placeholder="Edit your comment..."
                        className="w-full p-3 bg-[#3A3A3A] text-white border border-[#333333] rounded-lg focus:outline-none focus:border-[#4A90E2]"
                        rows={3}
                      />
                      <button
                        onClick={(e) => toggleEmojiPicker(e, 'edit')}
                        className="absolute right-3 top-3 text-gray-400 hover:text-white transition-colors"
                        title="Add emoji"
                      >
                        <Smile size={20} />
                      </button>
                    </div>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-sm text-[#999999]">
                        {editContent.length}/{MAX_COMMENT_LENGTH} characters
                      </span>
                      <div className="flex justify-end space-x-2">
                        <button
                          onClick={cancelEditing}
                          className="px-3 py-1 text-sm text-gray-400 hover:text-gray-300"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleEditComment(comment.id, editContent)}
                          disabled={!editContent.trim() || editContent === comment.content || editContent.length > MAX_COMMENT_LENGTH}
                          className="px-3 py-1 text-sm bg-[#4A90E2] text-white rounded-lg hover:bg-[#357ABD] disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-[#CCCCCC]">{comment.content}</p>
                )}
                {comment._count && comment._count.replies > 0 && (
                  <button
                    onClick={() => toggleReplies(comment.id)}
                    className="absolute bottom-0 right-0 flex items-center gap-1 text-blue-400 hover:text-blue-200 hover:bg-blue-400/10 transition-all duration-200 px-3 py-1.5 rounded-md"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>{comment._count.replies}</span>
                    <ChevronDown 
                      className={`w-4 h-4 transition-transform duration-200 ${
                        expandedReplies.has(comment.id) ? 'transform rotate-180' : ''
                      }`}
                    />
                  </button>
                )}
              </div>
              {replyingTo === comment.id && (
                <div className="mt-2">
                  <div className="relative">
                    <textarea
                      value={replyContent}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value.length <= MAX_COMMENT_LENGTH) {
                          setReplyContent(value);
                        }
                      }}
                      onKeyPress={(e) => handleKeyPress(e, comment.id)}
                      placeholder="Write your reply..."
                      className="w-full p-3 bg-[#3A3A3A] text-white border border-[#333333] rounded-lg focus:outline-none focus:border-[#4A90E2]"
                      rows={3}
                    />
                    <button
                      onClick={(e) => toggleEmojiPicker(e, 'reply')}
                      className="absolute right-3 top-3 text-gray-400 hover:text-white transition-colors"
                      title="Add emoji"
                    >
                      <Smile size={20} />
                    </button>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-sm text-[#999999]">
                      {replyContent.length}/{MAX_COMMENT_LENGTH} characters
                    </span>
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => {
                          setReplyingTo(null);
                          setReplyContent('');
                        }}
                        className="px-3 py-1 text-sm text-gray-400 hover:text-gray-300"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleReplySubmit(comment.id)}
                        disabled={!replyContent.trim() || replyContent.length > MAX_COMMENT_LENGTH}
                        className="px-3 py-1 text-sm bg-[#4A90E2] text-white rounded-lg hover:bg-[#357ABD] disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Send
                      </button>
                    </div>
                  </div>
                </div>
              )}
              {expandedReplies.has(comment.id) && comment.replies && comment.replies.length > 0 && (
                <div className="mt-4 ml-8 space-y-4 border-l-2 border-[#333333] pl-4">
                  {comment.replies.map((reply) => (
                    <div key={reply.id} className="bg-[#333333] p-3 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-white">
                            {reply.user?.username || 'Anonymous User'}
                          </span>
                          <span className="text-sm text-[#999999]" suppressHydrationWarning>
                            {formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true })}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          {isLoggedIn && reply.user?.id && currentUserId === reply.user.id && canEditComment(reply.createdAt) && (
                            <>
                              {editingCommentId === reply.id ? (
                                <button
                                  onClick={cancelEditing}
                                  className="text-gray-400 hover:text-gray-300"
                                >
                                  Cancel
                                </button>
                              ) : (
                                <button
                                  onClick={() => startEditing(reply)}
                                  className="text-[#4A90E2] hover:text-[#357ABD]"
                                >
                                  Edit
                                </button>
                              )}
                              {editingCommentId !== reply.id && (
                                <button
                                  onClick={() => handleDeleteComment(reply.id)}
                                  className="text-red-500 hover:text-red-600"
                                >
                                  Delete
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                      <div className="relative min-h-[60px]">
                        {editingCommentId === reply.id ? (
                          <div className="mt-2">
                            <div className="relative">
                              <textarea
                                value={editContent}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  if (value.length <= MAX_COMMENT_LENGTH) {
                                    setEditContent(value);
                                  }
                                }}
                                onKeyPress={(e) => {
                                  if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleEditComment(reply.id, editContent);
                                  }
                                }}
                                placeholder="Edit your reply..."
                                className="w-full p-3 bg-[#3A3A3A] text-white border border-[#333333] rounded-lg focus:outline-none focus:border-[#4A90E2]"
                                rows={3}
                              />
                              <button
                                onClick={(e) => toggleEmojiPicker(e, 'edit')}
                                className="absolute right-3 top-3 text-gray-400 hover:text-white transition-colors"
                                title="Add emoji"
                              >
                                <Smile size={20} />
                              </button>
                            </div>
                            <div className="flex justify-between items-center mt-2">
                              <span className="text-sm text-[#999999]">
                                {editContent.length}/{MAX_COMMENT_LENGTH} characters
                              </span>
                              <div className="flex justify-end space-x-2">
                                <button
                                  onClick={cancelEditing}
                                  className="px-3 py-1 text-sm text-gray-400 hover:text-gray-300"
                                >
                                  Cancel
                                </button>
                                <button
                                  onClick={() => handleEditComment(reply.id, editContent)}
                                  disabled={!editContent.trim() || editContent === reply.content || editContent.length > MAX_COMMENT_LENGTH}
                                  className="px-3 py-1 text-sm bg-[#4A90E2] text-white rounded-lg hover:bg-[#357ABD] disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  Save
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <p className="text-[#CCCCCC]">{reply.content}</p>
                        )}
                      </div>
                      {/* Nested replies section */}
                      {reply.replies && reply.replies.length > 0 && (
                        <div className="mt-4 ml-8 space-y-4 border-l-2 border-[#333333] pl-4">
                          {reply.replies.map((nestedReply) => (
                            <div key={nestedReply.id} className="bg-[#3A3A3A] p-3 rounded-lg">
                              <div className="flex justify-between items-start">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium text-white">
                                    {nestedReply.user?.username || 'Anonymous User'}
                                  </span>
                                  <span className="text-sm text-[#999999]" suppressHydrationWarning>
                                    {formatDistanceToNow(new Date(nestedReply.createdAt), { addSuffix: true })}
                                  </span>
                                </div>
                                <div className="flex items-center space-x-2">
                                  {isLoggedIn && nestedReply.user?.id && currentUserId === nestedReply.user.id && canEditComment(nestedReply.createdAt) && (
                                    <>
                                      {editingCommentId === nestedReply.id ? (
                                        <button
                                          onClick={cancelEditing}
                                          className="text-gray-400 hover:text-gray-300"
                                        >
                                          Cancel
                                        </button>
                                      ) : (
                                        <button
                                          onClick={() => startEditing(nestedReply)}
                                          className="text-[#4A90E2] hover:text-[#357ABD]"
                                        >
                                          Edit
                                        </button>
                                      )}
                                      {editingCommentId !== nestedReply.id && (
                                        <button
                                          onClick={() => handleDeleteComment(nestedReply.id)}
                                          className="text-red-500 hover:text-red-600"
                                        >
                                          Delete
                                        </button>
                                      )}
                                    </>
                                  )}
                                </div>
                              </div>
                              <div className="relative min-h-[60px]">
                                {editingCommentId === nestedReply.id ? (
                                  <div className="mt-2">
                                    <div className="relative">
                                      <textarea
                                        value={editContent}
                                        onChange={(e) => {
                                          const value = e.target.value;
                                          if (value.length <= MAX_COMMENT_LENGTH) {
                                            setEditContent(value);
                                          }
                                        }}
                                        onKeyPress={(e) => {
                                          if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            handleEditComment(nestedReply.id, editContent);
                                          }
                                        }}
                                        placeholder="Edit your reply..."
                                        className="w-full p-3 bg-[#3A3A3A] text-white border border-[#333333] rounded-lg focus:outline-none focus:border-[#4A90E2]"
                                        rows={3}
                                      />
                                      <button
                                        onClick={(e) => toggleEmojiPicker(e, 'edit')}
                                        className="absolute right-3 top-3 text-gray-400 hover:text-white transition-colors"
                                        title="Add emoji"
                                      >
                                        <Smile size={20} />
                                      </button>
                                    </div>
                                    <div className="flex justify-between items-center mt-2">
                                      <span className="text-sm text-[#999999]">
                                        {editContent.length}/{MAX_COMMENT_LENGTH} characters
                                      </span>
                                      <div className="flex justify-end space-x-2">
                                        <button
                                          onClick={cancelEditing}
                                          className="px-3 py-1 text-sm text-gray-400 hover:text-gray-300"
                                        >
                                          Cancel
                                        </button>
                                        <button
                                          onClick={() => handleEditComment(nestedReply.id, editContent)}
                                          disabled={!editContent.trim() || editContent === nestedReply.content || editContent.length > MAX_COMMENT_LENGTH}
                                          className="px-3 py-1 text-sm bg-[#4A90E2] text-white rounded-lg hover:bg-[#357ABD] disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                          Save
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                ) : (
                                  <p className="text-[#CCCCCC]">{nestedReply.content}</p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {pagination.hasMore && (
          <button
            onClick={handleLoadMore}
            className="mt-4 px-6 py-3 bg-[#23293a] text-gray-100 font-semibold rounded-lg hover:bg-blue-800 hover:text-white border border-blue-800 transition-all duration-200 hover:shadow-md"
          >
            {t('comments.loadMore')}
          </button>
        )}

        {/* User Polls Section */}
        {showUserPolls && selectedUserId && (
          <div className="mt-6">
            <PollNavigation key={selectedUserId} currentPollId={poll.id} userId={selectedUserId} />
          </div>
        )}
      </div>

      {/* Media Overlay */}
      {showOverlay && overlayContent && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-90 z-[9999] flex items-center justify-center p-4 transition-all duration-300 ease-in-out"
          onClick={closeOverlay}
          style={{ zIndex: 9999 }}
        >
          <div 
            className="bg-blue-900 rounded-lg p-4 w-[90vw] max-w-[800px] h-[80vh] max-h-[600px] overflow-hidden flex flex-col border-4 border-red-500"
            onClick={e => e.stopPropagation()}
            style={{ 
              width: '90vw',
              maxWidth: '800px',
              height: '80vh',
              maxHeight: '600px'
            }}
          >
            {/* Debug info - remove in production */}
            {process.env.NODE_ENV === 'development' && (
              <div className="text-lg text-white bg-yellow-500 px-4 py-2 rounded mb-2 font-bold">
                🚨 MODAL UPDATED! Type: {overlayContent.type} | Size: 800x600 | BLUE BACKGROUND
              </div>
            )}
            
            {/* Header with close button */}
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-white font-semibold">
                {overlayContent.type === 'image' ? 'Poll Image' : 'Poll Video'}
              </h3>
              <button
                onClick={closeOverlay}
                className="text-white hover:text-gray-300 transition-colors p-2 bg-black/70 rounded-full hover:bg-black/90"
                aria-label="Close overlay"
              >
                <X size={20} />
              </button>
            </div>
            
            {/* Content area */}
            <div className="flex-1 flex items-center justify-center overflow-hidden">
              {overlayContent.type === 'image' ? (
                <img
                  src={overlayContent.url}
                  alt="Poll image"
                  className="max-w-full max-h-full object-contain rounded"
                  style={{ 
                    maxWidth: '100%',
                    maxHeight: '100%',
                    objectFit: 'contain'
                  }}
                />
              ) : (
                <iframe
                  src={overlayContent.url}
                  className="w-full h-full rounded"
                  style={{ 
                    width: '100%',
                    height: '100%',
                    aspectRatio: '16/9'
                  }}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title="YouTube video player"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {showQRCode && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#1A1A1A] p-6 rounded-lg max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-white">Share Poll</h3>
            <button
              onClick={() => setShowQRCode(false)}
                className="text-gray-400 hover:text-white"
            >
                <X size={20} />
            </button>
            </div>
            <div className="flex flex-col items-center gap-4">
              <div className="w-[200px] h-[200px]" ref={setQrCodeRef}>
                <QRCodeComponent pollNumber={pollNumber} />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleShareQRCode}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Share
                </button>
                <button
                  onClick={downloadQRCode}
                  className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                >
                  Download
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showForumGuidance && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
          onClick={() => setShowForumGuidance(false)}
        >
          <div 
            className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6 max-w-md w-full"
            onClick={e => e.stopPropagation()}
          >
            <h3 className="text-xl font-bold text-white mb-4">Share This Discussion</h3>
            <p className="text-[#CCCCCC] mb-6">
              This discussion has gained significant interest! Share it with your network to get more perspectives and insights.
            </p>
            <div className="flex flex-col gap-3 mb-6">
              <button
                onClick={() => handleShare('twitter')}
                className="flex items-center gap-2 px-4 py-2 bg-[#1DA1F2] text-white rounded-lg hover:bg-[#1a8cd8]"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                </svg>
                Share on Twitter
              </button>
              <button
                onClick={() => handleShare('facebook')}
                className="flex items-center gap-2 px-4 py-2 bg-[#4267B2] text-white rounded-lg hover:bg-[#365899]"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                Share on Facebook
              </button>
              <button
                onClick={() => handleShare('linkedin')}
                className="flex items-center gap-2 px-4 py-2 bg-[#0077B5] text-white rounded-lg hover:bg-[#006399]"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.062-2.063 2.062 0 1.14 1.02 2.064 2.064 2.064zm1.335 13.714h-2.669V9h2.669v11.714zM22.46 0H1.54C.561 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
                Share on LinkedIn
              </button>
            </div>
            <div className="flex justify-end gap-4">
              <button
                onClick={() => setShowForumGuidance(false)}
                className="px-4 py-2 text-gray-400 hover:text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <FullScreenOverlay
        isOpen={isFullscreenOverlayOpen}
        onClose={() => setIsFullscreenOverlayOpen(false)}
        poll={poll}
        chartData={chartData}
        userLevel={userLevelMap[userLevel] || 1}
        isLoggedIn={isLoggedIn}
        baselineMaxVotes={fullscreenBaselineRef.current}
      />
    </div>
  );
};

export default PollDisplay; 