import React from 'react';
import { View, StyleSheet } from 'react-native';
import { StarIcon } from 'react-native-heroicons/outline';

interface QualityScoreStarsProps {
  score: number;
  size?: number;
  color?: string;
}

export const QualityScoreStars: React.FC<QualityScoreStarsProps> = ({
  score,
  size = 20,
  color = '#FFD700',
}) => {
  const stars = [];
  const fullStars = Math.floor(score);
  const hasHalfStar = score % 1 >= 0.5;

  // Add full stars
  for (let i = 0; i < fullStars; i++) {
    stars.push(
      <StarIcon
        key={`full-${i}`}
        size={size}
        color={color}
        style={styles.star}
      />
    );
  }

  // Add half star if needed
  if (hasHalfStar) {
    stars.push(
      <View key="half" style={styles.halfStarContainer}>
        <StarIcon
          size={size}
          color={color}
          style={[styles.star, styles.halfStar]}
        />
      </View>
    );
  }

  // Add empty stars
  const emptyStars = 5 - Math.ceil(score);
  for (let i = 0; i < emptyStars; i++) {
    stars.push(
      <StarIcon
        key={`empty-${i}`}
        size={size}
        color="#E5E5E5"
        style={styles.star}
      />
    );
  }

  return <View style={styles.container}>{stars}</View>;
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  star: {
    marginRight: 2,
  },
  halfStarContainer: {
    position: 'relative',
    width: 20,
    height: 20,
    overflow: 'hidden',
  },
  halfStar: {
    position: 'absolute',
    left: -10,
  },
}); 