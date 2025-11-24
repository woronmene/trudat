import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { searchPolls } from '../api/polls';
import { type Poll } from '../types/poll';
import { useAds } from '@/hooks/useAds';
import { AdDisplay } from '@/components/ads/AdDisplay';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import { useTheme } from '@/contexts/MobileThemeContext';
import RotatingBanner from '@/components/ads/RotatingBanner';

export default function SearchScreen() {  const { colors } = useTheme();
  const { t } = useTranslation();

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalResults, setTotalResults] = useState(0);
  const navigation = useNavigation();
  const { ads, loading: adsLoading } = useAds();
  const { t } = useTranslation();
  const { colors } = useTheme();

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
      setPage(1); // Reset page when search query changes
    }, 800); // Increased to 800ms to match web app

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch search results
  useEffect(() => {
    const fetchResults = async () => {
      if (!debouncedQuery.trim()) {
        setPolls([]);
        setTotalResults(0);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const results = await searchPolls(debouncedQuery, page);
        
        if (page === 1) {
          setPolls(results.polls);
        } else {
          setPolls(prev => [...prev, ...results.polls]);
        }
        
        setTotalResults(results.total);
        setHasMore(results.polls.length === 12); // Assuming 12 is our page size
      } catch (err) {
        setError('Failed to fetch search results');
        console.error('Search error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [debouncedQuery, page]);

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      setPage(prev => prev + 1);
    }
  };

  const renderItem = ({ item, index }: { item: Poll; index: number }) => {
    // Show ad after every 5 items
    if (index > 0 && index % 5 === 0 && ads.length > 0) {
      const adIndex = Math.floor(index / 5) % ads.length;
      return (
        <View>
          <AdDisplay ad={ads[adIndex]} />
          <TouchableOpacity
            style={[styles.pollItem, { backgroundColor: colors.background.card }]}
            onPress={() => navigation.navigate('Poll', { pollNumber: item.userPollNumber })}
          >
            <Text style={[styles.pollTitle, { color: colors.text.primary }]}>{item.title}</Text>
            {item.description && (
              <Text style={[styles.pollDescription, { color: colors.text.secondary }]} numberOfLines={2}>
                {item.description}
              </Text>
            )}
            <View style={styles.pollStats}>
              <Text style={[styles.statText, { color: colors.text.tertiary }]}>
                {item.totalVotes} votes • {item.totalComments} comments
              </Text>
              {!item.isAnonymous && item.user?.username && (
                <Text style={[styles.userName, { color: colors.text.tertiary }]}>{item.user.username}</Text>
              )}
            </View>
          </TouchableOpacity>
        </View>
      );
    }
    return (
      <TouchableOpacity
        style={[styles.pollItem, { backgroundColor: colors.background.card }]}
        onPress={() => navigation.navigate('Poll', { pollNumber: item.userPollNumber })}
      >
        <Text style={[styles.pollTitle, { color: colors.text.primary }]}>{item.title}</Text>
        {item.description && (
          <Text style={[styles.pollDescription, { color: colors.text.secondary }]} numberOfLines={2}>
            {item.description}
          </Text>
        )}
        <View style={styles.pollStats}>
          <Text style={[styles.statText, { color: colors.text.tertiary }]}>
            {item.totalVotes} votes • {item.totalComments} comments
          </Text>
          {!item.isAnonymous && item.user?.username && (
            <Text style={[styles.userName, { color: colors.text.tertiary }]}>{item.user.username}</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <View style={[styles.searchContainer, { backgroundColor: colors.background.secondary }]}>
        <TextInput
          style={[styles.searchInput, { backgroundColor: colors.background.input, color: colors.text.primary }]}
          placeholder={t('search.placeholder')}
          placeholderTextColor={colors.text.tertiary}
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
        />
      </View>

      {/* Rotating banner at top of search results */}
      <RotatingBanner />

      {loading && page === 1 ? (
        <ActivityIndicator size="large" color={colors.brand.primary} style={styles.loader} />
      ) : error ? (
        <Text style={[styles.errorText, { color: colors.status.error }]}>{error}</Text>
      ) : polls.length === 0 && debouncedQuery ? (
        <Text style={[styles.noResults, { color: colors.text.secondary }]}>{t('search.noResults')}</Text>
      ) : (
        <FlatList
          data={polls}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            loading && page > 1 ? (
              <ActivityIndicator size="small" color={colors.brand.primary} style={styles.footerLoader} />
            ) : null
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    padding: 16,
  },
  searchInput: {
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
  },
  pollItem: {
    margin: 8,
    padding: 16,
    borderRadius: 8,
  },
  pollTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  pollDescription: {
    fontSize: 14,
    marginBottom: 12,
  },
  pollStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statText: {
    fontSize: 14,
  },
  userName: {
    fontSize: 14,
  },
  loader: {
    marginTop: 24,
  },
  footerLoader: {
    marginVertical: 16,
  },
  errorText: {
    textAlign: 'center',
    marginTop: 24,
    fontSize: 16,
  },
  noResults: {
    textAlign: 'center',
    marginTop: 24,
    fontSize: 16,
  },
}); 