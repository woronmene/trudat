import React, { useEffect, useState, useLayoutEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Feather as Icon } from '@expo/vector-icons';
import { useSession } from '../hooks/useSession';
import { useTheme } from '../contexts/ThemeContext';
import { useTranslation } from '../lib/i18n/useTranslation';
import RotatingBanner from '../components/ads/RotatingBanner';
import { API_URL } from '../config';

type RootStackParamList = {
  Home: undefined;
  Poll: { id: string };
  ForumList: undefined;
  ForumPost: { id: string };
  Scanner: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

interface Poll {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  user: {
    name: string;
  };
}

interface ForumPost {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  user: {
    name: string;
  };
}

export default function HomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { data: session } = useSession();
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [polls, setPolls] = useState<Poll[]>([]);
  const [forumPosts, setForumPosts] = useState<ForumPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Set up header with QR scanner button
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => navigation.navigate('Scanner')}
        >
          <Icon name="camera" size={24} color={colors.brand.primary} />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  const fetchData = async () => {
    try {
      const [pollsResponse, forumPostsResponse] = await Promise.all([
        fetch(`${API_URL}/api/polls`),
        fetch(`${API_URL}/api/forums`),
      ]);

      const pollsData = await pollsResponse.json();
      const forumPostsData = await forumPostsResponse.json();

      setPolls(pollsData);
      setForumPosts(forumPostsData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background.primary }]}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <FlatList
        data={[...polls, ...forumPosts].sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListHeaderComponent={
          <View>
            <RotatingBanner />
          </View>
        }
        renderItem={({ item }) => {
          const isPoll = 'description' in item;
          return (
            <TouchableOpacity
              style={[styles.item, { backgroundColor: colors.background.card }]}
              onPress={() => {
                if (isPoll) {
                  navigation.navigate('Poll', { id: item.id });
                } else {
                  navigation.navigate('ForumPost', { id: item.id });
                }
              }}
            >
              <View style={styles.itemHeader}>
                <Text style={[styles.itemTitle, { color: colors.text.primary }]}>{item.title}</Text>
                <Text style={[styles.itemIcon, { color: colors.text.tertiary }]}>
                  {isPoll ? '📊' : '💬'}
                </Text>
              </View>
              <Text style={[styles.itemContent, { color: colors.text.secondary }]}>
                {isPoll ? item.description : item.content}
              </Text>
              <View style={styles.itemFooter}>
                <Text style={[styles.itemMeta, { color: colors.text.tertiary }]}>
                  Posted by {item.user.name} •{' '}
                  {new Date(item.createdAt).toLocaleDateString()}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, { color: colors.text.secondary }]}>No content available</Text>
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
  item: {
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  itemContent: {
    fontSize: 14,
    marginBottom: 8,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemMeta: {
    fontSize: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
  itemIcon: {
    fontSize: 20,
  },
  headerButton: {
    padding: 8,
  },
}); 