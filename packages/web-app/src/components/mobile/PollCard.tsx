import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Star } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { Poll } from '@/types';
import { UserIcon } from '@/components/UserIcon';

interface PollCardProps {
  poll: Poll & {
    totalVotes?: number;
    uniqueVoterCount?: number;
    totalComments?: number;
    qualityScore: number;
    isAnonymous: boolean;
    user: {
      name: string;
      level: string;
    };
  };
  showActions?: boolean;
  onActivate?: (pollNumber: string) => void;
  onDeactivate?: (pollNumber: string) => void;
  onEdit?: (pollNumber: string) => void;
  onDelete?: (pollNumber: string) => void;
}

export default function MobilePollCard({
  poll,
  showActions = false,
  onActivate,
  onDeactivate,
  onEdit,
  onDelete,
}: PollCardProps) {
  const navigation = useNavigation();
  const [showStarRating, setShowStarRating] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch('/api/public/settings');
        const data = await response.json();
        setShowStarRating(data.showStarRating || false);
      } catch (error) {
        console.error('Error fetching settings:', error);
        setShowStarRating(false); // Default to false if API fails
      }
    };

    fetchSettings();
  }, []);

  const renderStars = () => {
    if (!showStarRating || !poll.qualityScore) return null;
    
    return (
      <View style={styles.starsContainer}>
        {[...Array(5)].map((_, index) => (
          <Star
            key={index}
            size={16}
            color={index < poll.qualityScore ? '#fbbf24' : '#9ca3af'}
            fill={index < poll.qualityScore ? '#fbbf24' : 'none'}
          />
        ))}
        {poll.qualityScore > 0 && <Text style={styles.dotSeparator}>•</Text>}
      </View>
    );
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => navigation.navigate('PollDetail', { pollNumber: poll.userPollNumber })}
    >
      <View style={styles.content}>
        <Text style={styles.title}>{poll.title}</Text>
        {renderStars()}
        {poll.description && (
          <Text style={styles.description} numberOfLines={2}>
            {poll.description}
          </Text>
        )}
        {/* Poll Creator Info */}
        {!poll.isAnonymous ? (
          <div className="flex items-center gap-2 mt-4">
            <UserIcon className="w-5 h-5 text-white" />
            <span className="font-bold text-white text-lg">{poll.user.name}</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 mt-4">
            <UserIcon className="w-5 h-5 text-white" />
            <span className="font-bold text-white text-lg">Anonymous</span>
          </div>
        )}
        <View style={styles.statsContainer}>
          <Text style={styles.stats}>
            {poll._count?.votes ?? 0} • {poll._count?.comments ?? 0}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1F1F1F',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
  },
  author: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
  },
  starsContainer: {
    flexDirection: 'row',
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    marginTop: 8,
  },
  stats: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  dotSeparator: {
    marginHorizontal: 4,
    color: '#9ca3af',
  },
}); 