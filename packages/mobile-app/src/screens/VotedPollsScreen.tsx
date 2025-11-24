import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import { useSession } from '@/hooks/useSession';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types/navigation';
import { Ionicons } from '@expo/vector-icons';
import { getApiBaseUrl } from '@/utils/api-config';

type VotedPollsScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'VotedPolls'>;

export const VotedPollsScreen: React.FC = () => {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { data: session } = useSession();
  const navigation = useNavigation<VotedPollsScreenNavigationProp>();
  const [votedPolls, setVotedPolls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVotedPolls();
  }, []);

  const fetchVotedPolls = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${getApiBaseUrl()}/polls/voted`);
      if (response.ok) {
        const data = await response.json();
        setVotedPolls(data);
      }
    } catch (error) {
      console.error('Error fetching voted polls:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePollPress = (poll: any) => {
    navigation.navigate('Poll', { id: poll.id });
  };

  const handleRemoveVote = async (pollId: string) => {
    Alert.alert(
      t('remove_vote'),
      t('remove_vote_message'),
      [
        { text: t('cancel'), style: 'cancel' },
        { text: t('remove'), style: 'destructive', onPress: async () => {
          try {
            const response = await fetch(`${getApiBaseUrl()}/polls/${pollId}/vote`, {
              method: 'DELETE',
            });
            if (response.ok) {
              setVotedPolls(prev => prev.filter(poll => poll.id !== pollId));
            }
          } catch (error) {
            console.error('Error removing vote:', error);
          }
        }}
      ]
    );
  };

  const renderPollItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[styles.pollItem, { backgroundColor: colors.background.secondary }]}
      onPress={() => handlePollPress(item)}
    >
      <View style={styles.pollContent}>
        <Text style={[styles.pollTitle, { color: colors.text.primary }]} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={[styles.pollMeta, { color: colors.text.secondary }]}>
          {t('voted_on')} {new Date(item.votedAt).toLocaleDateString()}
        </Text>
        <Text style={[styles.pollStats, { color: colors.text.secondary }]}>
          {item.totalVotes} {t('votes')} • {item.totalComments} {t('comments')}
        </Text>
      </View>
      
      <TouchableOpacity
        style={styles.removeButton}
        onPress={() => handleRemoveVote(item.id)}
      >
        <Ionicons name="trash" size={20} color={colors.text.secondary} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <View style={[styles.loadingContainer, { backgroundColor: colors.background.primary }]}>
          <Text style={[styles.loadingText, { color: colors.text.primary }]}>{t('loading')}</Text>
        </View>
      </View>
    );
  }

  if (votedPolls.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <View style={styles.emptyContainer}>
          <Ionicons name="alert-circle" size={48} color={colors.text.secondary} />
          <Text style={[styles.emptyTitle, { color: colors.text.primary }]}>
            {t('no_voted_polls')}
          </Text>
          <Text style={[styles.emptyText, { color: colors.text.secondary }]}>
            {t('no_voted_polls_message')}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <FlatList
        data={votedPolls}
        renderItem={renderPollItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  listContainer: {
    padding: 16,
  },
  pollItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  pollContent: {
    flex: 1,
  },
  pollTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  pollMeta: {
    fontSize: 14,
    marginBottom: 4,
  },
  pollStats: {
    fontSize: 14,
  },
  removeButton: {
    padding: 8,
  },
});

export default VotedPollsScreen; 