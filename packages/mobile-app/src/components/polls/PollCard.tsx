import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { Poll } from '@/types/poll';
import { formatDistanceToNow } from 'date-fns';
import { Ionicons } from '@expo/vector-icons';

interface PollCardProps {
  poll: Poll;
  onPress?: () => void;
}

export default function PollCard({ poll, onPress }: PollCardProps) {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: colors.background.secondary }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {poll.mediaUrl && (
        <Image
          source={{ uri: poll.mediaUrl }}
          style={styles.media}
          resizeMode="cover"
        />
      )}
      
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text.primary }]} numberOfLines={2}>
          {poll.title}
        </Text>
        
        <Text style={[styles.description, { color: colors.text.secondary }]} numberOfLines={2}>
          {poll.description}
        </Text>

        <View style={styles.footer}>
          <View style={styles.meta}>
            <Ionicons name="time-outline" size={16} color={colors.text.secondary} />
            <Text style={[styles.metaText, { color: colors.text.secondary }]}>
              {formatDistanceToNow(new Date(poll.createdAt), { addSuffix: true })}
            </Text>
          </View>

          <View style={styles.stats}>
            <View style={styles.stat}>
              <Ionicons name="chatbubble-outline" size={16} color={colors.text.secondary} />
              <Text style={[styles.statText, { color: colors.text.secondary }]}>
                {poll.commentCount}
              </Text>
            </View>
            <View style={styles.stat}>
              <Ionicons name="heart-outline" size={16} color={colors.text.secondary} />
              <Text style={[styles.statText, { color: colors.text.secondary }]}>
                {poll.likeCount}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  media: {
    width: '100%',
    height: 200,
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    marginBottom: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    marginLeft: 4,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 16,
  },
  statText: {
    fontSize: 12,
    marginLeft: 4,
  },
}); 