import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSession } from '../hooks/useSession';
import { formatDistanceToNow } from 'date-fns';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import { API_BASE_URL } from '../config';
import { useTheme } from '@/contexts/MobileThemeContext';


type RootStackParamList = {
  Forums: undefined;
  ForumPost: { id: string };
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'ForumList'>;

interface ForumPost {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    image?: string;
  };
  _count: {
    replies: number;
  };
}

export default function ForumScreen() {  const { colors } = useTheme();
  const { t } = useTranslation();

  const navigation = useNavigation<NavigationProp>();
  const { data: session } = useSession();
  const { colors } = useTheme();
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<ForumPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { t } = useTranslation();

  const fetchPosts = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/forums/active`);
      const data = await response.json();
      setPosts(data.forums || []);
      setFilteredPosts(data.forums || []);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredPosts(posts);
    } else {
      const filtered = posts.filter(
        (post) =>
          post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          post.content.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredPosts(filtered);
    }
  }, [searchQuery, posts]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPosts();
  };

  const renderPost = ({ item }: { item: ForumPost }) => (
    <TouchableOpacity
      style={[styles.postCard, { backgroundColor: colors.background.card }]}
      onPress={() => navigation.navigate('ForumPost', { id: item.id })}
    >
      <View style={styles.postHeader}>
        <View style={styles.userInfo}>
          {item.user.image ? (
            <Image source={{ uri: item.user.image }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatarPlaceholder, { backgroundColor: colors.background.tertiary }]}>
              <Text style={[styles.avatarText, { color: colors.text.tertiary }]}>
                {item.user.name.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
          <Text style={[styles.userName, { color: colors.text.primary }]}>{item.user.name}</Text>
        </View>
        <Text style={[styles.timestamp, { color: colors.text.tertiary }]}>
          {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
        </Text>
      </View>

      <Text style={[styles.postTitle, { color: colors.text.primary }]}>{item.title}</Text>
      <Text style={[styles.postContent, { color: colors.text.secondary }]} numberOfLines={3}>
        {item.content}
      </Text>

      <View style={styles.postFooter}>
        <View style={styles.repliesCount}>
          <Text style={styles.repliesIcon}>💬</Text>
          <Text style={[styles.repliesText, { color: colors.text.tertiary }]}>
            {item._count.replies} {item._count.replies === 1 ? t('forum.reply') : t('forum.replies')}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background.primary }]}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background.primary }] }>
      <View style={[styles.searchContainer, { backgroundColor: colors.background.card, borderBottomColor: colors.ui.border }]}>
        <TextInput
          style={[styles.searchInput, { backgroundColor: colors.background.input, color: colors.text.primary }]}
          placeholder={t('forum.search.placeholder')}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor={colors.text.tertiary}
        />
      </View>

      <FlatList
        data={filteredPosts}
        renderItem={renderPost}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, { color: colors.text.secondary }]}>
              {searchQuery
                ? t('forum.empty.noDiscussionsFound')
                : t('forum.empty.noDiscussionsAvailable')}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    padding: 16,
    borderBottomWidth: 1,
  },
  searchInput: {
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  listContainer: {
    padding: 16,
  },
  postCard: {
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
  },
  avatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  userName: {
    fontSize: 14,
    fontWeight: '600',
  },
  timestamp: {
    fontSize: 12,
  },
  postTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  postContent: {
    fontSize: 14,
    marginBottom: 12,
  },
  postFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  repliesCount: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  repliesText: {
    marginLeft: 4,
    fontSize: 14,
  },
  repliesIcon: {
    fontSize: 16,
    marginRight: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
  },
}); 