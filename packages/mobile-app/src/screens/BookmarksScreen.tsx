import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, RefreshControl, TouchableOpacity } from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useSession } from '@/hooks/useSession';
import { useBookmarks, BookmarkedForum } from '@/hooks/useBookmarks';
import PollCard from '../components/PollCard';
import { Poll } from '@/types/poll';
import { useNavigation } from '@react-navigation/native';
import { MessageSquare, ExternalLink } from 'lucide-react';
import { useTranslation } from '@/contexts/MobileTranslationContext';

type TabType = 'polls' | 'forums';

export default function BookmarksScreen() {  const { colors } = useTheme();
  const { t } = useTranslation();

  const { colors } = useTheme();
  const { data: session } = useSession();
  const { getBookmarks, loading, error } = useBookmarks();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabType>('polls');
  const [bookmarkedPolls, setBookmarkedPolls] = useState<Poll[]>([]);
  const [bookmarkedForums, setBookmarkedForums] = useState<BookmarkedForum[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();

  const fetchBookmarks = async () => {
    const data = await getBookmarks();
    setBookmarkedPolls(data.polls);
    setBookmarkedForums(data.forums);
    setRefreshing(false);
  };

  useEffect(() => {
    if (session) {
      fetchBookmarks();
    }
  }, [session]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchBookmarks();
  };

  const handlePollPress = (poll: Poll) => {
    navigation.navigate('PollDetails', { pollId: poll.id });
  };

  const handleForumPress = (forum: BookmarkedForum) => {
    navigation.navigate('PollForum', { 
      pollNumber: forum.forum.poll.secureHash,
      pollTitle: forum.forum.poll.title
    });
  };

  const renderForumCard = ({ item }: { item: BookmarkedForum }) => (
    <TouchableOpacity
      style={[styles.forumCard, { backgroundColor: colors.background.secondary }]}
      onPress={() => handleForumPress(item)}
    >
      <View style={styles.forumHeader}>
        <MessageSquare size={20} color={colors.brand.primary} />
        <Text style={[styles.forumType, { color: colors.text.secondary }]}>
          {t('bookmarks.discussionForum')}
        </Text>
      </View>
      
      <Text style={[styles.forumTitle, { color: colors.text.primary }]}>
        {item.forum.title}
      </Text>
      
      {item.forum.description && (
        <Text style={[styles.forumDescription, { color: colors.text.secondary }]} numberOfLines={2}>
          {item.forum.description}
        </Text>
      )}
      
      <View style={styles.forumMeta}>
        <Text style={[styles.forumMetaText, { color: colors.text.secondary }]}>
          {t('bookmarks.originalPoll')}: {item.forum.poll.title}
        </Text>
        <Text style={[styles.forumMetaText, { color: colors.text.secondary }]}>
          {t('bookmarks.created')}: {new Date(item.forum.createdAt).toLocaleDateString()}
        </Text>
      </View>
      
      <View style={[styles.forumAction, { backgroundColor: colors.brand.primary }]}>
        <Text style={[styles.forumActionText, { color: colors.text.onPrimary }]}>
          {t('bookmarks.viewDiscussion')}
        </Text>
        <ExternalLink size={16} color={colors.text.onPrimary} />
      </View>
    </TouchableOpacity>
  );

  if (!session) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <Text style={[styles.message, { color: colors.text.secondary }]}>
          {t('bookmarks.pleaseSignIn')}
        </Text>
      </View>
    );
  }

  if (loading && !refreshing) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <Text style={[styles.message, { color: colors.text.error }]}>
          {error}
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
      {/* Tab Navigation */}
      <View style={[styles.tabContainer, { backgroundColor: colors.background.secondary }]}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'polls' && { backgroundColor: colors.brand.primary }
          ]}
          onPress={() => setActiveTab('polls')}
        >
                      <Text style={[
              styles.tabText,
              { color: activeTab === 'polls' ? colors.text.onPrimary : colors.text.secondary }
            ]}>
              {t('bookmarks.polls')} ({bookmarkedPolls.length})
            </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'forums' && { backgroundColor: colors.brand.primary }
          ]}
          onPress={() => setActiveTab('forums')}
        >
                      <Text style={[
              styles.tabText,
              { color: activeTab === 'forums' ? colors.text.onPrimary : colors.text.secondary }
            ]}>
              {t('bookmarks.forums')} ({bookmarkedForums.length})
            </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {activeTab === 'polls' ? (
        bookmarkedPolls.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={[styles.message, { color: colors.text.secondary }]}>
              {t('bookmarks.noPollsYet')}
            </Text>
          </View>
        ) : (
          <FlatList
            data={bookmarkedPolls}
            renderItem={({ item }) => (
              <PollCard
                poll={item}
                onPress={() => handlePollPress(item)}
              />
            )}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[colors.brand.primary]}
                tintColor={colors.brand.primary}
              />
            }
          />
        )
      ) : (
        bookmarkedForums.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={[styles.message, { color: colors.text.secondary }]}>
              {t('bookmarks.noForumsYet')}
            </Text>
          </View>
        ) : (
          <FlatList
            data={bookmarkedForums}
            renderItem={renderForumCard}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[colors.brand.primary]}
                tintColor={colors.brand.primary}
              />
            }
          />
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabContainer: {
    flexDirection: 'row',
    margin: 16,
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
  },
  list: {
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 24,
  },
  forumCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  forumHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  forumType: {
    fontSize: 12,
    marginLeft: 8,
  },
  forumTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  forumDescription: {
    fontSize: 14,
    marginBottom: 12,
    lineHeight: 20,
  },
  forumMeta: {
    marginBottom: 12,
  },
  forumMetaText: {
    fontSize: 12,
    marginBottom: 4,
  },
  forumAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  forumActionText: {
    fontSize: 14,
    fontWeight: '500',
    marginRight: 8,
  },
}); 