'use client';

import React, { useState, useEffect } from 'react';
import { 
  Share2, 
  X, 
  Copy, 
  ExternalLink,
  Mail,
  CheckCircle
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useSession } from 'next-auth/react';
import { signIn } from 'next-auth/react';

interface EnhancedShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  pollNumber: string;
  pollTitle: string;
  pollDescription?: string;
  totalVotes: number;
  totalComments: number;
  imageUrl?: string;
  youtubeUrl?: string;
}

interface ShareData {
  shareTexts: {
    twitter: string;
    facebook: string;
    instagram: string;
    tiktok: string;
    linkedin: string;
    whatsapp: string;
    email: string;
  };
  shareUrls: {
    twitter: string;
    facebook: string;
    instagram: string;
    tiktok: string;
    linkedin: string;
    whatsapp: string;
    telegram: string;
    email: string;
    copy: string;
  };
  richPreview: {
    title: string;
    description: string;
    image: string;
    url: string;
  };
}

// SVG Icons for social media platforms
const SocialIcons = {
  twitter: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
    </svg>
  ),
  facebook: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
    </svg>
  ),
  instagram: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 6.62 5.367 11.987 11.988 11.987 6.62 0 11.987-5.367 11.987-11.987C24.014 5.367 18.637.001 12.017.001zM8.449 16.988c-1.297 0-2.448-.49-3.323-1.297C4.198 14.895 3.708 13.744 3.708 12.447s.49-2.448 1.297-3.323c.875-.807 2.026-1.297 3.323-1.297s2.448.49 3.323 1.297c.807.875 1.297 2.026 1.297 3.323s-.49 2.448-1.297 3.323c-.875.807-2.026 1.297-3.323 1.297zm7.718-1.297c-.875.807-2.026 1.297-3.323 1.297s-2.448-.49-3.323-1.297c-.807-.875-1.297-2.026-1.297-3.323s.49-2.448 1.297-3.323c.875-.807 2.026-1.297 3.323-1.297s2.448.49 3.323 1.297c.807.875 1.297 2.026 1.297 3.323s-.49 2.448-1.297 3.323z"/>
    </svg>
  ),
  tiktok: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
    </svg>
  ),
  linkedin: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
    </svg>
  ),
  whatsapp: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
    </svg>
  ),
  telegram: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
    </svg>
  ),
  email: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-.904.732-1.636 1.636-1.636h.018L12 10.5l10.346-6.679h.018c.904 0 1.636.732 1.636 1.636z"/>
    </svg>
  )
};

const platformConfig = {
  twitter: {
    name: 'Twitter',
    icon: SocialIcons.twitter,
    color: 'bg-blue-400 hover:bg-blue-500',
    bgColor: 'bg-blue-400',
    hoverColor: 'hover:bg-blue-500',
    description: 'Share on Twitter'
  },
  facebook: {
    name: 'Facebook',
    icon: SocialIcons.facebook,
    color: 'bg-blue-600 hover:bg-blue-700',
    bgColor: 'bg-blue-600',
    hoverColor: 'hover:bg-blue-700',
    description: 'Share on Facebook'
  },
  instagram: {
    name: 'Instagram',
    icon: SocialIcons.instagram,
    color: 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600',
    bgColor: 'bg-gradient-to-r from-purple-500 to-pink-500',
    hoverColor: 'hover:from-purple-600 hover:to-pink-600',
    description: 'Share on Instagram'
  },
  tiktok: {
    name: 'TikTok',
    icon: SocialIcons.tiktok,
    color: 'bg-black hover:bg-gray-800',
    bgColor: 'bg-black',
    hoverColor: 'hover:bg-gray-800',
    description: 'Share on TikTok'
  },
  linkedin: {
    name: 'LinkedIn',
    icon: SocialIcons.linkedin,
    color: 'bg-blue-700 hover:bg-blue-800',
    bgColor: 'bg-blue-700',
    hoverColor: 'hover:bg-blue-800',
    description: 'Share on LinkedIn'
  },
  whatsapp: {
    name: 'WhatsApp',
    icon: SocialIcons.whatsapp,
    color: 'bg-green-500 hover:bg-green-600',
    bgColor: 'bg-green-500',
    hoverColor: 'hover:bg-green-600',
    description: 'Share on WhatsApp'
  },
  telegram: {
    name: 'Telegram',
    icon: SocialIcons.telegram,
    color: 'bg-blue-500 hover:bg-blue-600',
    bgColor: 'bg-blue-500',
    hoverColor: 'hover:bg-blue-600',
    description: 'Share on Telegram'
  },
  email: {
    name: 'Email',
    icon: SocialIcons.email,
    color: 'bg-gray-600 hover:bg-gray-700',
    bgColor: 'bg-gray-600',
    hoverColor: 'hover:bg-gray-700',
    description: 'Share via Email'
  }
};

export default function EnhancedShareModal({
  isOpen,
  onClose,
  pollNumber,
  pollTitle,
  pollDescription,
  totalVotes,
  totalComments,
  imageUrl,
  youtubeUrl
}: EnhancedShareModalProps) {
  const { data: session } = useSession();
  const [shareData, setShareData] = useState<ShareData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showSocialLogin, setShowSocialLogin] = useState(false);

  useEffect(() => {
    if (isOpen && pollNumber) {
      fetchShareData();
    }
  }, [isOpen, pollNumber]);

  const fetchShareData = async () => {
    try {
      const response = await fetch(`/api/public/polls/${pollNumber}/share`);
      if (response.ok) {
        const data = await response.json();
        setShareData(data);
      }
    } catch (error) {
      console.error('Error fetching share data:', error);
    }
  };

  const handleShare = async (platform: string) => {
    if (!shareData) return;

    try {
      setIsLoading(true);

      // If user is not logged in, show social login options
      if (!session?.user) {
        setShowSocialLogin(true);
        return;
      }

      const shareUrl = shareData.shareUrls[platform as keyof typeof shareData.shareUrls];
      
      if (platform === 'copy') {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        toast.success('Link copied to clipboard!');
        setTimeout(() => setCopied(false), 2000);
        return;
      }

      if (platform === 'email') {
        const subject = encodeURIComponent(`Check out this poll: ${pollTitle}`);
        const body = encodeURIComponent(`${shareData.shareTexts.email}\n\n${shareUrl}`);
        window.open(`mailto:?subject=${subject}&body=${body}`, '_blank');
      } else {
        // Open share URL in new window
        window.open(shareUrl, '_blank', 'width=600,height=400');
      }

      // Track the share
      await fetch('/api/analytics/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pollNumber,
          platform,
          userId: session.user.id
        })
      });

      toast.success(`Shared on ${platformConfig[platform as keyof typeof platformConfig]?.name || platform}!`);
      onClose();
    } catch (error) {
      console.error('Error sharing:', error);
      toast.error('Failed to share poll');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = (provider: string) => {
    signIn(provider, { 
      callbackUrl: `/polls/${pollNumber}?showShare=true`,
      redirect: true 
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-lg w-full max-w-sm relative">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <h3 className="text-lg font-semibold text-white">Share Poll</h3>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Poll Preview */}
        <div className="p-4 border-b border-gray-700 bg-gray-800">
          <h4 className="font-medium text-white mb-1 text-sm">{pollTitle}</h4>
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span>🗳️ {totalVotes} votes</span>
            <span>💬 {totalComments} comments</span>
          </div>
        </div>

        {/* Share Options */}
        <div className="p-4">
          {showSocialLogin ? (
            <div className="space-y-3">
              <div className="text-center">
                <h4 className="font-medium text-white mb-2 text-sm">Quick Sign In to Share</h4>
                <p className="text-xs text-gray-400 mb-4">
                  Sign in to share this poll!
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleSocialLogin('google')}
                  className="flex items-center justify-center gap-2 p-2 border border-gray-600 rounded-lg hover:bg-gray-800 transition-colors text-white text-sm"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Google
                </button>
                
                <button
                  onClick={() => handleSocialLogin('facebook')}
                  className="flex items-center justify-center gap-2 p-2 border border-gray-600 rounded-lg hover:bg-gray-800 transition-colors text-white text-sm"
                >
                  <svg className="w-4 h-4" fill="#1877F2" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                  Facebook
                </button>
                
                <button
                  onClick={() => setShowSocialLogin(false)}
                  className="flex items-center justify-center gap-2 p-2 border border-gray-600 rounded-lg hover:bg-gray-800 transition-colors text-white text-sm col-span-2"
                >
                  <X size={14} />
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Social Media Icons Grid */}
              <div className="grid grid-cols-4 gap-3">
                {Object.entries(platformConfig).map(([platform, config]) => (
                  <button
                    key={platform}
                    onClick={() => handleShare(platform)}
                    disabled={isLoading}
                    className={`group relative p-3 rounded-lg transition-all ${config.bgColor} ${config.hoverColor} disabled:opacity-50 hover:scale-105 text-white`}
                    title={config.description}
                  >
                    {config.icon()}
                    <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                      {config.name}
                    </div>
                  </button>
                ))}
              </div>

              {/* Copy Link Button */}
              <button
                onClick={() => handleShare('copy')}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 p-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-all disabled:opacity-50 text-white"
                title="Copy poll URL to clipboard"
              >
                {copied ? (
                  <>
                    <CheckCircle size={16} className="text-green-400" />
                    <span className="text-sm">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    <span className="text-sm">Copy Link</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-gray-700 bg-gray-800">
          <p className="text-xs text-gray-400 text-center">
            Sharing empowers your poll
          </p>
        </div>
      </div>
    </div>
  );
} 