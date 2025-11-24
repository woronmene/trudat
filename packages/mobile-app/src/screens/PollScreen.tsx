import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, StyleSheet, TouchableOpacity } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { fetchPoll, type Poll } from '../api/polls';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useSession } from '@/hooks/useSession';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '@/contexts/MobileTranslationContext';

export default function PollScreen() {  const { colors } = useTheme();
  const { t } = useTranslation();

  const route = useRoute();
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { data: session } = useSession();
  const [poll, setPoll] = useState<Poll | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadPoll = async () => {
      try {
        const { secureHash } = route.params as { secureHash: string };
        const pollData = await fetchPoll(secureHash);
        setPoll(pollData);
      } catch (err) {
        setError('Failed to load poll');
        console.error('Error loading poll:', err);
      } finally {
        setLoading(false);
      }
    };

    loadPoll();
  }, [route.params]);

  const handleViewAnalytics = () => {
    if (poll) {
      navigation.navigate('PollAnalytics', { pollId: poll.id });
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </View>
    );
  }

  if (error || !poll) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <Text style={[styles.errorText, { color: colors.error }]}>{error || 'Poll not found'}</Text>
      </View>
    );
  }

  const userLevel = session?.user?.userLevel?.toLowerCase() || 'silver';
  const canViewAnalytics = ['gold', 'platinum'].includes(userLevel);

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text.primary }]}>{poll.title}</Text>
        {poll.description && (
          <Text style={[styles.description, { color: colors.text.secondary }]}>{poll.description}</Text>
        )}
        
        <View style={styles.stats}>
          <Text style={[styles.statText, { color: colors.text.secondary }]}>
            {poll.totalVotes} votes • {poll.totalComments} comments
          </Text>
          {canViewAnalytics && (
            <TouchableOpacity
              style={[styles.analyticsButton, { backgroundColor: colors.brand.primary }]}
              onPress={handleViewAnalytics}
            >
              <Ionicons name="bar-chart" size={20} color={colors.text.inverse} />
              <Text style={[styles.analyticsButtonText, { color: colors.text.inverse }]}>
                View Analytics
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.options}>
          {poll.options.map((option) => (
            <View 
              key={option.id} 
              style={[styles.option, { backgroundColor: colors.background.secondary }]}
            >
              <Text style={[styles.optionText, { color: colors.text.primary }]}>{option.text}</Text>
              <Text style={[styles.voteCount, { color: colors.text.secondary }]}>{option.votes} votes</Text>
            </View>
          ))}
        </View>

        <View style={[styles.userInfo, { borderTopColor: colors.ui.border }]}>
          <Text style={[styles.userName, { color: colors.text.primary }]}>
            {poll.user.firstName} {poll.user.lastName}
          </Text>
          <Text style={[styles.userLevel, { color: colors.text.secondary }]}>{poll.user.userLevel}</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    marginBottom: 16,
  },
  stats: {
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statText: {
    fontSize: 14,
  },
  options: {
    marginBottom: 24,
  },
  option: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  optionText: {
    fontSize: 16,
    marginBottom: 4,
  },
  voteCount: {
    fontSize: 14,
  },
  userInfo: {
    borderTopWidth: 1,
    paddingTop: 16,
  },
  userName: {
    fontSize: 16,
    fontWeight: '500',
  },
  userLevel: {
    fontSize: 14,
    marginTop: 4,
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 24,
  },
  analyticsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 8,
  },
  analyticsButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
}); 