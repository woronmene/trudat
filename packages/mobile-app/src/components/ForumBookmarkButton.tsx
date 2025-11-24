import React, { useState, useEffect } from 'react';
import { TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Bookmark } from 'lucide-react';
import { useSession } from '@/hooks/useSession';
import { useBookmarks } from '@/hooks/useBookmarks';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useTranslation } from '@/contexts/MobileTranslationContext';

interface ForumBookmarkButtonProps {
  forumId: string;
  size?: number;
}

export default function ForumBookmarkButton({ forumId, size = 20 }: ForumBookmarkButtonProps) {
  const { colors } = useTheme();
  const { data: session } = useSession();
  const { t } = useTranslation();
  const { checkForumBookmarkStatus, toggleForumBookmark } = useBookmarks();
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const checkStatus = async () => {
      if (!session) {
        setIsBookmarked(false);
        return;
      }
      
      try {
        const status = await checkForumBookmarkStatus(forumId);
        setIsBookmarked(status);
      } catch (error) {
        console.error('Error checking forum bookmark status:', error);
      }
    };

    checkStatus();
  }, [forumId, session, checkForumBookmarkStatus]);

  const handleBookmark = async () => {
    if (!session) {
              Alert.alert(
          t('bookmarks.signInToBookmark'),
          t('bookmarks.pleaseSignIn'),
          [
            { text: t('common.cancel'), style: 'cancel' },
            { 
              text: t('common.signIn'), 
              onPress: () => {
                // Navigate to login screen
                // The session will be handled by the existing authentication flow
              }
            }
          ]
        );
      return;
    }

    setIsLoading(true);
    try {
      await toggleForumBookmark(forumId);
      setIsBookmarked(!isBookmarked);
    } catch (error) {
      console.error('Error toggling forum bookmark:', error);
      Alert.alert(t('common.error'), t('bookmarks.failedToUpdate'));
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <TouchableOpacity disabled style={{ padding: 8 }}>
        <ActivityIndicator size={size} color={colors.brand.primary} />
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={handleBookmark}
      style={{ padding: 8 }}
      disabled={!session}
    >
      <Bookmark
        size={size}
        color={isBookmarked ? colors.brand.primary : colors.text.secondary}
        fill={isBookmarked ? colors.brand.primary : 'none'}
      />
    </TouchableOpacity>
  );
} 