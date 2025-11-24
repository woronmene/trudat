import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Poll } from '../types/poll';
import { QualityScoreStars } from './QualityScoreStars';

interface PollCardProps {
  poll: Poll;
  onPress: (poll: Poll) => void;
}

export const PollCard: React.FC<PollCardProps> = ({ poll, onPress }) => {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(poll)}
      activeOpacity={0.7}
    >
      {poll.imageUrl && (
        <Image
          source={{ uri: poll.imageUrl }}
          style={styles.image}
          resizeMode="cover"
        />
      )}
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {poll.title}
        </Text>
        <Text style={styles.description} numberOfLines={2}>
          {poll.description}
        </Text>
        {poll.qualityScore !== undefined && (
          <View style={styles.qualityScore}>
            <QualityScoreStars score={poll.qualityScore} size={16} />
            <Text style={styles.scoreText}>{poll.qualityScore.toFixed(1)}</Text>
            {poll.qualityScore > 0 && <Text style={styles.dotSeparator}>•</Text>}
          </View>
        )}
        <View style={styles.stats}>
          <Text style={styles.statText}>
            {poll._count?.votes || 0}
          </Text>
          <Text style={styles.statText}>
            {poll._count?.comments || 0}
          </Text>
        </View>
        {poll.categories && poll.categories.length > 0 && (
          <View style={styles.categories}>
            {poll.categories.map((category) => (
              <View key={category.id} style={styles.category}>
                <Text style={styles.categoryText}>{category.name}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background.primary,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#333333',
  },
  image: {
    width: '100%',
    height: 200,
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#9BB3BF',
    marginBottom: 8,
  },
  qualityScore: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  scoreText: {
    marginLeft: 4,
    fontSize: 14,
    color: '#9BB3BF',
  },
  dotSeparator: {
    marginHorizontal: 4,
    color: '#9BB3BF',
  },
  stats: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  statText: {
    fontSize: 14,
    color: '#9BB3BF',
    marginRight: 16,
  },
  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  category: {
    backgroundColor: '#2A2A2A',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 8,
    marginBottom: 4,
  },
  categoryText: {
    fontSize: 12,
    color: '#9BB3BF',
  },
}); 