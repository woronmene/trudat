import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { UserLevel } from '@prisma/client';

interface UserPollsDisplayProps {
  userId: string;
  userLevel?: UserLevel;
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  pollItem: {
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  pollTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  pollDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  pollStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statText: {
    fontSize: 12,
    color: '#999',
  },
});

export default function UserPollsDisplay({ userId, userLevel = 'bronze' }: UserPollsDisplayProps) {
  const navigation = useNavigation();
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPolls = async () => {
      try {
        const response = await fetch(`/api/users/${userId}/polls`);
        const data = await response.json();
        setPolls(data);
      } catch (error) {
        console.error('Error fetching polls:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPolls();
  }, [userId]);

  const handlePollPress = (pollNumber: number) => {
    navigation.navigate('PollDetail', { pollNumber });
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading polls...</Text>
      </View>
    );
  }

  if (polls.length === 0) {
    return (
      <View style={styles.container}>
        <Text>No polls found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {polls.map((poll) => (
        <TouchableOpacity
          key={poll.id}
          style={styles.pollItem}
          onPress={() => handlePollPress(poll.pollNumber)}
        >
          <Text style={styles.pollTitle}>{poll.title}</Text>
          <Text style={styles.pollDescription}>{poll.description}</Text>
          <View style={styles.pollStats}>
            <Text style={styles.statText}>{poll.votes}</Text>
            <Text style={styles.statText}>{poll.comments}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
} 