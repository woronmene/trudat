"use client";

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  Share2, 
  QrCode, 
  Image as ImageIcon, 
  Filter, 
  MessageSquare, 
  Flag, 
  Maximize2, 
  X
} from 'lucide-react';
import { 
  SimpleVideo as Video,
  SimpleMap as MapIcon,
  SimpleThumbsUp as ThumbsUp,
  SimpleThumbsDown as ThumbsDown,
  SimpleBell as Bell
} from '@/components/ui/SimpleIcons';
import BookmarkButton from './BookmarkButton';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import MediaModal from '@/components/polls/MediaModal';
import { QRCodeSVG } from 'qrcode.react';
import EnhancedShareModal from './EnhancedShareModal';
import { canAccessBasicAnalytics, canAccessAdvancedAnalytics } from '@/lib/analytics-access';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';

type UserLevelType = 'bronze' | 'silver' | 'gold' | 'platinum' | 1 | 2 | 3 | 4;

interface PollActionsProps {
  poll: {
    id: string;
    imageUrl?: string | null;
    youtubeUrl?: string | null;
    isAnonymous: boolean;
    totalComments: number;
    secureHash: string;
    title: string;
    description?: string | null;
    userId?: string;
    user?: {
      id: string;
      username: string;
    };
    totalVotes?: number;
    createdAt?: string;
  };
  isLoggedIn: boolean;
  isNotified?: boolean;
  hasForum: boolean;
  pollNumber: string;
  userLevel?: UserLevelType;
  isLiked: boolean;
  isDisliked: boolean;
  currentUserId?: string;
  onReactionUpdate?: (type: string, likeCount: number, dislikeCount: number) => void;
  onNotificationToggle?: (enabled: boolean) => void;
  chartData?: any;
  userLevelNumber?: number;
}

export const PollActions = ({
  poll,
  isLoggedIn,
  isNotified = false,
  hasForum,
  pollNumber,
  userLevel = 'bronze',
  isLiked,
  isDisliked,
  currentUserId,
  onReactionUpdate,
  onNotificationToggle,
  chartData,
  userLevelNumber
}: PollActionsProps) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const [showMediaModal, setShowMediaModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showFullscreenModal, setShowFullscreenModal] = useState(false);
  const [showEnhancedShareModal, setShowEnhancedShareModal] = useState(false);
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [mediaUrl, setMediaUrl] = useState('');

  // Convert userLevel to proper string format if it's a number
  const normalizedUserLevel = (() => {
    if (typeof userLevel === 'number') {
      switch (userLevel) {
        case 1: return 'bronze';
        case 2: return 'silver';
        case 3: return 'gold';
        case 4: return 'platinum';
        default: return 'bronze';
      }
    }
    // Ensure it's a string and lowercase
    return typeof userLevel === 'string' ? userLevel.toLowerCase() : 'bronze';
  })();

  // Fetch creator-level notification status
  useEffect(() => {
    async function fetchCreatorNotificationStatus() {
      const pollCreatorId = poll.userId || poll.user?.id;
      if (!isLoggedIn || !pollCreatorId) return;
      try {
        const res = await fetch(`/api/creators/${pollCreatorId}/subscription-status`);
        if (res.ok) {
          const data = await res.json();
          onNotificationToggle?.(!!data.isSubscribed);
        }
      } catch (e) {
        onNotificationToggle?.(false);
      }
    }
    fetchCreatorNotificationStatus();
  }, [isLoggedIn, poll.userId, poll.user?.id]);

  // Check if user can access analytics (own poll, admin, or platinum user for anonymous polls)
  const isPollCreator = currentUserId && (poll.userId || poll.user?.id) && currentUserId === (poll.userId || poll.user?.id);
  const isAnonymousPoll = poll.isAnonymous;
  const isPlatinumUser = normalizedUserLevel === 'platinum';
  
  // Use the imported analytics access functions
  const hasBasicAnalyticsAccess = canAccessBasicAnalytics(normalizedUserLevel, isPollCreator, isAnonymousPoll);
  const hasAdvancedAnalyticsAccess = canAccessAdvancedAnalytics(normalizedUserLevel, isPollCreator, isAnonymousPoll);
  
  // Buttons are enabled only if user has access to this specific poll
  const isAnalyticsEnabled = hasAdvancedAnalyticsAccess;
  const isHeatMapEnabled = hasBasicAnalyticsAccess;
  const isForumEnabled = hasForum;

  const handleMediaClick = (type: 'image' | 'video') => {
    if (type === 'image' && poll.imageUrl) {
      setMediaType('image');
      setMediaUrl(poll.imageUrl);
      setShowMediaModal(true);
    } else if (type === 'video' && poll.youtubeUrl) {
      setMediaType('video');
      setMediaUrl(poll.youtubeUrl);
      setShowMediaModal(true);
    }
  };

  const handleQRCodeClick = () => {
    setShowQRModal(true);
  };

  const handleShare = async (platform: string) => {
    const pollUrl = `${window.location.origin}/polls/${poll.secureHash}`;
    const shareText = `Check out this poll: "${poll.title}"\n\n${poll.description || 'Join the discussion!'}\n\n${pollUrl}`;

    try {
      switch (platform) {
        case 'twitter':
          window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`, '_blank');
          break;
        case 'facebook':
          window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pollUrl)}`, '_blank');
          break;
        case 'linkedin':
          window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(pollUrl)}`, '_blank');
          break;
        case 'copy':
          await navigator.clipboard.writeText(pollUrl);
          toast.success('Link copied to clipboard!');
          break;
        default:
          if (navigator.share) {
            await navigator.share({
              title: poll.title,
              text: shareText,
              url: pollUrl,
            });
          } else {
            await navigator.clipboard.writeText(pollUrl);
            toast.success('Link copied to clipboard!');
          }
      }
      setShowShareModal(false);
    } catch (error) {
      console.error('Error sharing:', error);
      toast.error('Failed to share poll');
    }
  };

  const handleNotificationToggle = async () => {
    const pollCreatorId = poll.userId || poll.user?.id;
    if (!isLoggedIn || !pollCreatorId) return;
    try {
      const response = await fetch(`/api/creators/${pollCreatorId}/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: !isNotified }),
      });
      if (!response.ok) throw new Error('Failed to toggle notification');
      onNotificationToggle?.(!isNotified);
      toast.success(!isNotified ? 'Notifications enabled' : 'Notifications disabled');
    } catch (error) {
      toast.error('Failed to toggle notifications');
    }
  };

  const handleAdvancedAnalytics = () => {
    if (!hasAdvancedAnalyticsAccess) {
      if (!isLoggedIn) {
        toast.error('Sign in to access analytics');
        return;
      }
      if (!isPollCreator && !(isAnonymousPoll && isPlatinumUser)) {
        if (isAnonymousPoll) {
          toast.error('Gold members cannot access analytics for anonymous polls. Upgrade to Platinum for this feature');
        } else {
          toast.error('Analytics are only available to poll creators');
        }
        return;
      }
      if (!['silver', 'gold', 'platinum'].includes(normalizedUserLevel)) {
        toast.error(`Upgrade to ${normalizedUserLevel === 'bronze' ? 'Silver' : normalizedUserLevel === 'silver' ? 'Gold' : 'Platinum'} for analytics`);
        return;
      }
      return;
    }
    
    router.push(`/analytics?pollNumber=${pollNumber}`);
  };

  const handleHeatMap = () => {
    if (!isLoggedIn) {
      toast.error('Sign in to access heat map');
      return;
    }
    
    if (!isHeatMapEnabled) {
      if (!isPollCreator && !(isAnonymousPoll && isPlatinumUser)) {
        if (isAnonymousPoll) {
          toast.error('Heat map for anonymous polls are only available to Platinum users');
        } else {
          toast.error('Heat map are only available to poll creators and administrators');
        }
        return;
      }
      if (!['gold', 'platinum'].includes(normalizedUserLevel)) {
        toast.error(`Upgrade to ${normalizedUserLevel === 'bronze' || normalizedUserLevel === 'silver' ? 'Gold' : 'Platinum'} for heat map`);
        return;
      }
      return;
    }
    
    router.push(`/heat-map?pollNumber=${pollNumber}`);
  };

  const handleForumClick = () => {
    if (!hasForum) return;
    router.push(`/forums/${poll.secureHash}`);
  };

  const handleReportPoll = async () => {
    if (!isLoggedIn) {
      router.push('/login');
      return;
    }

    try {
      const response = await fetch('/api/content/report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          type: 'poll',
          contentId: poll.secureHash || poll.id,
          reason: 'Reported by user'
        }),
      });

      if (!response.ok) {
        let msg = 'Failed to report poll';
        try {
          const err = await response.json();
          if (err?.error) msg = err.error;
        } catch {}
        if (msg.toLowerCase().includes('already reported')) {
          toast.success('You have already reported this content');
        } else {
          toast.error(msg);
        }
        return;
      }

      toast.success('Poll reported successfully');
    } catch (error) {
      console.error('Error reporting poll:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to report poll');
    }
  };

  const handleFullscreen = () => {
    // Use MediaModal for full-screen instead of browser fullscreen API
    setShowFullscreenModal(true);
  };

  const getIconColorValue = (isActive: boolean, type?: 'like' | 'dislike') => {
    if (!isActive) return colors.text.tertiary;
    if (type === 'dislike') return '#ef4444';
    return colors.text.primary;
  };

  const handleLike = async () => {
    if (!isLoggedIn) {
      toast.error('Sign in to like polls');
      return;
    }

    try {
      const response = await fetch(`/api/public/polls/${pollNumber}/reactions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type: 'LIKE' }),
      });

      if (!response.ok) {
        throw new Error('Failed to like poll');
      }

      const data = await response.json();
      toast.success(isLiked ? 'Like removed' : 'Poll liked');
      
      // Update the parent component state
      if (onReactionUpdate) {
        onReactionUpdate('LIKE', data.likeCount, data.dislikeCount);
      }
    } catch (error) {
      console.error('Error liking poll:', error);
      toast.error('Failed to like poll');
    }
  };

  const handleDislike = async () => {
    if (!isLoggedIn) {
      toast.error('Sign in to dislike polls');
      return;
    }

    try {
      const response = await fetch(`/api/public/polls/${pollNumber}/reactions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type: 'DISLIKE' }),
      });

      if (!response.ok) {
        throw new Error('Failed to dislike poll');
      }

      const data = await response.json();
      toast.success(isDisliked ? 'Dislike removed' : 'Poll disliked');
      
      // Update the parent component state
      if (onReactionUpdate) {
        onReactionUpdate('DISLIKE', data.likeCount, data.dislikeCount);
      }
    } catch (error) {
      console.error('Error disliking poll:', error);
      toast.error('Failed to dislike poll');
    }
  };

  const handleDownloadQRCode = async () => {
    try {
      // Create a canvas element
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        toast.error('Failed to create canvas');
        return;
      }

      // Set canvas size
      canvas.width = 400;
      canvas.height = 400;

      // Create QR code data URL
      const playStoreUrl = process.env.NEXT_PUBLIC_GOOGLE_PLAY_STORE_URL || 'https://play.google.com/store/apps/details?id=com.trudat.app';
      const qrCodeValue = `trudat://poll/${pollNumber}?fallback=${encodeURIComponent(`${window.location.origin}/public-polls/${pollNumber}`)}&android=${encodeURIComponent(playStoreUrl)}`;
      
      // Use qrcode library to generate data URL
      const QRCode = require('qrcode');
      const qrDataURL = await QRCode.toDataURL(qrCodeValue, {
        width: 300,
        margin: 1,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });

      // Create image from data URL
      const img = new Image();
      img.onload = () => {
        // Draw white background
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, 400, 400);
        
        // Center the QR code
        ctx.drawImage(img, 50, 50, 300, 300);
        
        // Add poll title below QR code
        ctx.fillStyle = '#000000';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        const title = poll.title.length > 30 ? poll.title.substring(0, 30) + '...' : poll.title;
        ctx.fillText(title, 200, 380);
        
        // Convert to blob and download
        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `trudat-qr-${pollNumber}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            toast.success('QR code downloaded successfully!');
          }
        }, 'image/png');
      };
      
      img.src = qrDataURL;
    } catch (error) {
      console.error('Error downloading QR code:', error);
      toast.error('Failed to download QR code');
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowQRModal(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div 
      className="p-3 sm:p-4 rounded-lg backdrop-blur-sm"
      style={{ 
        backgroundColor: colors.background.secondary,
        borderColor: colors.ui.border,
        borderWidth: '1px'
      }}
    >
      <div className="flex items-center justify-center flex-wrap gap-2 sm:gap-3 md:gap-4">
        {/* View Image - Always visible, enabled only if image exists */}
        <button
          onClick={() => poll.imageUrl && poll.imageUrl.trim() !== '' ? handleMediaClick('image') : null}
          className="p-1.5 sm:p-2 transition-colors"
          title={poll.imageUrl && poll.imageUrl.trim() !== '' ? t('actionBar.tooltip.viewImage') : t('actionBar.tooltip.noImage')}
          disabled={!poll.imageUrl || poll.imageUrl.trim() === ''}
        >
          <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: getIconColorValue(!!(poll.imageUrl && poll.imageUrl.trim() !== '')) }} />
        </button>

        {/* View Video - Always visible, enabled only if video exists */}
        <button
          onClick={() => poll.youtubeUrl && poll.youtubeUrl.trim() !== '' ? handleMediaClick('video') : null}
          className="p-1.5 sm:p-2 transition-colors"
          title={poll.youtubeUrl && poll.youtubeUrl.trim() !== '' ? t('actionBar.tooltip.viewVideo') : t('actionBar.tooltip.noVideo')}
          disabled={!poll.youtubeUrl || poll.youtubeUrl.trim() === ''}
        >
          <Video size={20} style={{ color: getIconColorValue(!!(poll.youtubeUrl && poll.youtubeUrl.trim() !== '')) }} />
        </button>

        {/* Share QR Code - Always visible and enabled */}
        <button
          onClick={handleQRCodeClick}
          className="p-1.5 sm:p-2 transition-colors"
          title={t('actionBar.tooltip.qrCode')}
        >
          <QrCode className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: getIconColorValue(true) }} />
        </button>

        {/* Share Poll - Always visible and enabled */}
        <button
          onClick={() => setShowEnhancedShareModal(true)}
          className="p-1.5 sm:p-2 transition-colors"
          title={t('actionBar.tooltip.share')}
        >
          <Share2 className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: getIconColorValue(true) }} />
        </button>

        {/* Bookmark Poll - Always visible, state depends on login and bookmark status */}
        <BookmarkButton pollNumber={poll.secureHash} />

        {/* Like Poll - Always visible, enabled only if logged in */}
        <button
          onClick={handleLike}
          className="p-1.5 sm:p-2 transition-colors"
          title={isLoggedIn ? (isLiked ? t('actionBar.tooltip.removeLike') : t('actionBar.tooltip.like')) : t('actionBar.tooltip.signInToLike')}
          disabled={!isLoggedIn}
        >
          <ThumbsUp size={20} style={{ color: getIconColorValue(!!isLoggedIn && !!isLiked, 'like') }} />
        </button>

        {/* Dislike Poll - Always visible, enabled only if logged in */}
        <button
          onClick={handleDislike}
          className="p-1.5 sm:p-2 transition-colors"
          title={isLoggedIn ? (isDisliked ? t('actionBar.tooltip.removeDislike') : t('actionBar.tooltip.dislike')) : t('actionBar.tooltip.signInToDislike')}
          disabled={!isLoggedIn}
        >
          <ThumbsDown size={20} style={{ color: getIconColorValue(!!isLoggedIn && !!isDisliked, 'dislike') }} />
        </button>

        {/* Enable Notifications - Hidden if user is poll creator, otherwise enabled only if logged in */}
        {!isPollCreator && (
          <button
            onClick={handleNotificationToggle}
            className="p-1.5 sm:p-2 transition-colors"
            title={isLoggedIn 
              ? (isNotified ? t('actionBar.tooltip.disableNotifications') : t('actionBar.tooltip.enableNotifications'))
              : t('actionBar.tooltip.signInToNotify')
            }
            disabled={!isLoggedIn}
          >
            <Bell size={20} style={{ color: getIconColorValue(!!isLoggedIn && !!isNotified) }} />
          </button>
        )}

        {/* Heat Map - Always visible, enabled based on user level */}
        <button
          onClick={handleHeatMap}
          className="p-1.5 sm:p-2 transition-colors"
          title={
            isHeatMapEnabled 
              ? t('polls.viewHeatmap')
              : (isAnonymousPoll && !hasBasicAnalyticsAccess)
                ? 'Upgrade to Platinum'
                : 'Not Available'
          }
          disabled={!isHeatMapEnabled}
        >
          <MapIcon size={20} style={{ color: getIconColorValue(!!isHeatMapEnabled) }} />
        </button>

        {/* Advanced Analytics - Always visible, enabled based on user level and ownership */}
        <button
          onClick={handleAdvancedAnalytics}
          className="p-1.5 sm:p-2 transition-colors"
          title={
            isAnalyticsEnabled
              ? t('polls.analyticsAvailable')
              : !isLoggedIn
                ? 'Sign in to access analytics'
                : !isPollCreator && !(isAnonymousPoll && isPlatinumUser)
                  ? isAnonymousPoll
                    ? 'Gold members cannot access analytics for anonymous polls. Upgrade to Platinum for this feature'
                    : 'Analytics are only available to poll creators'
                  : !['silver', 'gold', 'platinum'].includes(normalizedUserLevel)
                    ? `Upgrade to ${normalizedUserLevel === 'bronze' ? 'Silver' : normalizedUserLevel === 'silver' ? 'Gold' : 'Platinum'} for analytics`
                    : 'Analytics not available'
          }
          disabled={!isAnalyticsEnabled}
        >
          <Filter className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: getIconColorValue(!!isAnalyticsEnabled) }} />
        </button>

        {/* Forum/Discuss - Always visible, enabled only if forum exists */}
        <button
          onClick={handleForumClick}
          className="p-1.5 sm:p-2 transition-colors"
                      title={isForumEnabled ? t('actionBar.tooltip.openForum') : t('actionBar.tooltip.forumAvailable')}
          disabled={!isForumEnabled}
        >
          <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: getIconColorValue(!!isForumEnabled) }} />
        </button>

        {/* Report Poll - Always visible, enabled only if logged in */}
        <button
          onClick={handleReportPoll}
          className="p-1.5 sm:p-2 transition-colors"
                      title={isLoggedIn ? t('actionBar.tooltip.report') : t('actionBar.tooltip.signInToReport')}
          disabled={!isLoggedIn}
        >
          <Flag className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: getIconColorValue(!!isLoggedIn) }} />
        </button>

        {/* Toggle Fullscreen - Always visible and enabled */}
        <button
          onClick={handleFullscreen}
          className="p-1.5 sm:p-2 transition-colors"
                      title={t('actionBar.tooltip.toggleFullScreen')}
        >
          <Maximize2 className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: getIconColorValue(true) }} />
        </button>
      </div>

      {/* Media Modal */}
      {showMediaModal && (
        <MediaModal
          isOpen={showMediaModal}
          onClose={() => setShowMediaModal(false)}
          mode="media"
          poll={{
            id: poll.id,
            title: poll.title,
            description: poll.description || '',
            imageUrl: poll.imageUrl || undefined,
            youtubeUrl: poll.youtubeUrl || undefined,
            options: [],
            totalVotes: poll.totalVotes || 0,
            createdAt: poll.createdAt || new Date().toISOString()
          }}
          initialActiveTab={mediaType}
        />
      )}

      {/* Full-Screen Modal */}
      {showFullscreenModal && (
        <MediaModal
          isOpen={showFullscreenModal}
          onClose={() => setShowFullscreenModal(false)}
          mode="poll"
          poll={{
            ...poll,
            createdAt: poll.createdAt || new Date().toISOString()
          }}
          chartData={chartData}
          userLevel={userLevelNumber || 1}
          isLoggedIn={isLoggedIn}
          pollNumber={pollNumber}
        />
      )}

      {/* QR Code Modal */}
      {showQRModal && (
        createPortal(
          <div 
            className="fixed inset-0 z-[9999] bg-black/50 flex items-center justify-center p-4"
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 9999
            }}
          >
            {/* QR Code Content Container */}
            <div className="bg-[#1A1A1A] rounded-lg w-[600px] max-w-[95vw] p-8 relative flex flex-col items-center">
              {/* Close Button */}
              <button
                onClick={() => setShowQRModal(false)}
                className="absolute top-4 right-4 z-10 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-white mb-2">Scan QR Code</h3>
                <p className="text-gray-400 text-base">
                  Scan with your mobile device to open this poll in the TruDat app
                </p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-lg flex flex-col items-center">
                <QRCodeSVG 
                  value={`trudat://poll/${pollNumber}?fallback=${encodeURIComponent(`${window.location.origin}/public-polls/${pollNumber}`)}&android=${encodeURIComponent(process.env.NEXT_PUBLIC_GOOGLE_PLAY_STORE_URL || 'https://play.google.com/store/apps/details?id=com.trudat.app')}`}
                  size={300}
                  level="H"
                  includeMargin={true}
                />
                <p className="text-sm mt-4 text-center font-medium max-w-[280px]" style={{ color: colors.text.secondary }}>
                  {poll.title}
                </p>
              </div>

              <div className="flex justify-center gap-3 mt-6">
                <button
                  onClick={() => handleShare('general')}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
                >
                  <Share2 size={16} />
                  Share Poll
                </button>
                <button
                  onClick={() => handleDownloadQRCode()}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium text-sm"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Download QR
                </button>
              </div>
            </div>
          </div>,
          document.body
        )
      )}

      {/* Enhanced Share Modal */}
      <EnhancedShareModal
        isOpen={showEnhancedShareModal}
        onClose={() => setShowEnhancedShareModal(false)}
        pollNumber={pollNumber}
        pollTitle={poll.title}
        pollDescription={poll.description || undefined}
        totalVotes={poll.totalVotes || 0}
        totalComments={poll.totalComments}
        imageUrl={poll.imageUrl || undefined}
        youtubeUrl={poll.youtubeUrl || undefined}
      />

      {showShareModal && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg w-full max-w-md p-6 relative">
            <button
              onClick={() => setShowShareModal(false)}
              className="absolute top-4 right-4 z-10 p-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700"
            >
              ✕
            </button>
            <div className="text-center">
              <h3 className="text-xl font-bold mb-4">Share Poll</h3>
              <div className="space-y-4">
                <button
                  onClick={() => handleShare('twitter')}
                  className="w-full p-3 bg-blue-400 text-white rounded-lg hover:bg-blue-500"
                >
                  Share on Twitter
                </button>
                <button
                  onClick={() => handleShare('facebook')}
                  className="w-full p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Share on Facebook
                </button>
                <button
                  onClick={() => handleShare('linkedin')}
                  className="w-full p-3 bg-blue-700 text-white rounded-lg hover:bg-blue-800"
                >
                  Share on LinkedIn
                </button>
                <button
                  onClick={() => handleShare('copy')}
                  className="w-full p-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                >
                  Copy Link
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}; 