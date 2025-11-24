import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  Modal, 
  StyleSheet, 
  Alert, 
  Share,
  Linking,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useSession } from '@/hooks/useSession';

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
  };
  shareUrls: {
    twitter: string;
    facebook: string;
    instagram: string;
    tiktok: string;
    linkedin: string;
    whatsapp: string;
    telegram: string;
    copy: string;
  };
  richPreview: {
    title: string;
    description: string;
    image: string;
    url: string;
  };
}

const SOCIAL_PLATFORMS = {
  twitter: {
    name: 'Twitter',
    icon: '🐦',
    color: '#1DA1F2',
    description: 'Share with your Twitter followers'
  },
  facebook: {
    name: 'Facebook',
    icon: '📘',
    color: '#4267B2',
    description: 'Share with your Facebook friends'
  },
  instagram: {
    name: 'Instagram',
    icon: '📷',
    color: '#E4405F',
    description: 'Share in your Instagram story'
  },
  tiktok: {
    name: 'TikTok',
    icon: '🎵',
    color: '#000000',
    description: 'Share with your TikTok audience'
  },
  linkedin: {
    name: 'LinkedIn',
    icon: '💼',
    color: '#0077B5',
    description: 'Share with your professional network'
  },
  whatsapp: {
    name: 'WhatsApp',
    icon: '💬',
    color: '#25D366',
    description: 'Share with your WhatsApp contacts'
  },
  telegram: {
    name: 'Telegram',
    icon: '📱',
    color: '#0088CC',
    description: 'Share with your Telegram contacts'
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
  const { colors } = useTheme();
  const { session } = useSession();
  const [shareData, setShareData] = useState<ShareData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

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

      if (platform === 'copy') {
        await Share.share({
          message: shareData.shareUrls.copy,
        });
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        return;
      }

      const shareUrl = shareData.shareUrls[platform as keyof typeof shareData.shareUrls];
      
      if (platform === 'whatsapp') {
        await Linking.openURL(shareUrl);
      } else if (platform === 'telegram') {
        await Linking.openURL(shareUrl);
      } else {
        // For other platforms, use native share
        await Share.share({
          title: pollTitle,
          message: shareData.shareTexts[platform as keyof typeof shareData.shareTexts] || pollTitle,
          url: shareUrl,
        });
      }

      // Track the share if user is logged in
      if (session?.user) {
        await fetch('/api/analytics/share', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pollNumber,
            platform,
            userId: session.user.id
          })
        });
      }

      Alert.alert('Success', `Shared on ${SOCIAL_PLATFORMS[platform as keyof typeof SOCIAL_PLATFORMS]?.name || platform}!`);
      onClose();
    } catch (error) {
      console.error('Error sharing:', error);
      Alert.alert('Error', 'Failed to share poll');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = (provider: string) => {
    // For mobile, we'll use deep linking to the web app for social login
    const loginUrl = `${process.env.EXPO_PUBLIC_WEB_URL}/auth/signin?provider=${provider}&callbackUrl=${encodeURIComponent(`/polls/${pollNumber}?showShare=true`)}`;
    Linking.openURL(loginUrl);
  };

  if (!isOpen) return null;

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: colors.ui.border }]}>
            <Text style={[styles.title, { color: colors.text.primary }]}>Share Poll</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={colors.text.primary} />
            </TouchableOpacity>
          </View>

          {/* Poll Preview */}
          <View style={[styles.preview, { backgroundColor: colors.background.secondary }]}>
            <Text style={[styles.pollTitle, { color: colors.text.primary }]}>{pollTitle}</Text>
            {pollDescription && (
              <Text style={[styles.pollDescription, { color: colors.text.secondary }]}>
                {pollDescription}
              </Text>
            )}
            <View style={styles.stats}>
              <Text style={[styles.statText, { color: colors.text.secondary }]}>
                🗳️ {totalVotes} votes
              </Text>
              <Text style={[styles.statText, { color: colors.text.secondary }]}>
                💬 {totalComments} comments
              </Text>
            </View>
          </View>

          {/* Share Options */}
          <View style={styles.shareOptions}>
            {Object.entries(SOCIAL_PLATFORMS).map(([platform, config]) => (
              <TouchableOpacity
                key={platform}
                onPress={() => handleShare(platform)}
                disabled={isLoading}
                style={[
                  styles.shareButton,
                  { backgroundColor: config.color },
                  isLoading && styles.disabledButton
                ]}
              >
                <Text style={styles.platformIcon}>{config.icon}</Text>
                <View style={styles.platformInfo}>
                  <Text style={[styles.platformName, { color: 'white' }]}>
                    {config.name}
                  </Text>
                  <Text style={[styles.platformDescription, { color: 'rgba(255,255,255,0.9)' }]}>
                    {config.description}
                  </Text>
                </View>
                <Ionicons name="open-outline" size={16} color="white" />
              </TouchableOpacity>
            ))}

            {/* Copy Link Button */}
            <TouchableOpacity
              onPress={() => handleShare('copy')}
              disabled={isLoading}
              style={[
                styles.shareButton,
                { backgroundColor: colors.background.secondary },
                isLoading && styles.disabledButton
              ]}
            >
              <Text style={styles.platformIcon}>📋</Text>
              <View style={styles.platformInfo}>
                <Text style={[styles.platformName, { color: colors.text.primary }]}>
                  Copy Link
                </Text>
                <Text style={[styles.platformDescription, { color: colors.text.secondary }]}>
                  Copy poll URL to clipboard
                </Text>
              </View>
              {copied ? (
                <Ionicons name="checkmark-circle" size={16} color={colors.status.success} />
              ) : (
                <Ionicons name="copy-outline" size={16} color={colors.text.primary} />
              )}
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={[styles.footer, { backgroundColor: colors.background.secondary }]}>
            <Text style={[styles.footerText, { color: colors.text.secondary }]}>
              Sharing empowers your poll
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    width: '100%',
    maxWidth: 400,
    maxHeight: '90%',
    borderRadius: 12,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 4,
  },
  preview: {
    padding: 20,
  },
  pollTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  pollDescription: {
    fontSize: 14,
    marginBottom: 12,
  },
  stats: {
    flexDirection: 'row',
    gap: 16,
  },
  statText: {
    fontSize: 12,
  },
  shareOptions: {
    padding: 20,
    gap: 12,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    gap: 12,
  },
  disabledButton: {
    opacity: 0.5,
  },
  platformIcon: {
    fontSize: 20,
  },
  platformInfo: {
    flex: 1,
  },
  platformName: {
    fontSize: 16,
    fontWeight: '600',
  },
  platformDescription: {
    fontSize: 12,
    marginTop: 2,
  },
  footer: {
    padding: 16,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    textAlign: 'center',
  },
}); 