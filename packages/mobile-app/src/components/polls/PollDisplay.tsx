import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Linking, Share } from 'react-native';
import ChartWrapper from '../charts/ChartWrapper';
import { Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatDistanceToNow } from 'date-fns';
import type { Poll, Comment } from '@/types/poll';
import { getPoll, getComments, addComment, getReplies, vote } from '@/api/polls';
import Comments from './Comments';
import { MediaOverlay } from './MediaOverlay';
import { usePhoneVerification } from '@/hooks/usePhoneVerification';
import { useLocationServices } from '@/hooks/useLocationServices';
import PhoneVerificationPrompt from '../PhoneVerificationPrompt';
import QRCodeDisplay from '../QRCodeDisplay';
import { useNavigation } from '@react-navigation/native';
import { getBaselineChartScale } from '@trudat/shared';

interface PollDisplayProps {
  poll: Poll;
  onVote: (optionId: string) => void;
  onClose: () => void;
}

const colors = {
  text: '#9BB3BF',
};

export default function PollDisplay({ poll, onVote, onClose }: PollDisplayProps) {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showPhoneVerification, setShowPhoneVerification] = useState(false);
  const [showQRCode, setShowQRCode] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const { isPhoneVerified, isLoading: isPhoneVerificationLoading } = usePhoneVerification();
  const { isLocationEnabled, isLoading: isLocationLoading } = useLocationServices();
  const navigation = useNavigation<any>();

  const handleVote = async (optionId: string) => {
    if (!isPhoneVerified) {
      setSelectedOption(optionId);
      setShowPhoneVerification(true);
      return;
    }

    if (!isLocationEnabled) {
      Alert.alert(
        'Location Services Required',
        'Please enable location services to vote on polls.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() }
        ]
      );
      return;
    }

    onVote(optionId);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out this poll: ${poll.title}`,
      });
    } catch (error) {
      console.error('Error sharing poll:', error);
    }
  };

  const handleShowQR = () => {
    setShowQRCode(true);
  };

  const handleScanQR = () => {
    setShowScanner(true);
  };

  const handleQRScan = (data: string) => {
    setShowScanner(false);
    // Extract poll number from the deep link URL
    const match = data.match(/trudat:\/\/poll\/([^?]+)/);
    if (match) {
      const pollNumber = match[1];
      navigation.navigate('Poll', { pollNumber });
    }
  };

  if (isPhoneVerificationLoading || isLocationLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background.primary }]}>
        <Text style={{ color: colors.text.primary }}>Loading...</Text>
      </View>
    );
  }

  const chartData = {
    labels: poll.options.map(option => option.text),
    datasets: [
      {
        data: poll.options.map(option => option._count?.votes || 0),
      },
    ],
  };

  // Get consistent baseline scale for all charts of this poll
  const chartScale = getBaselineChartScale(poll);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{poll.title}</Text>
        <Text style={styles.description}>{poll.description}</Text>
      </View>

      <View style={styles.chartContainer}>
        <ChartWrapper
          data={chartData}
          width={Dimensions.get('window').width - 32}
          height={220}
          yAxisLabel=""
          chartConfig={{
            backgroundColor: '#1e1e1e',
            backgroundGradientFrom: '#1e1e1e',
            backgroundGradientTo: '#1e1e1e',
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(74, 144, 226, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
            style: {
              borderRadius: 16,
            },
            barPercentage: 0.5,
            // Use improved chart scale
            yAxisMax: chartScale,
          }}
          style={styles.chart}
          showValues={true}
          showTooltips={true}
          animation={true}
        />
      </View>

      <View style={styles.optionsContainer}>
        {poll.options.map((option) => (
          <TouchableOpacity
            key={option.id}
            style={[
              styles.option,
              !isPhoneVerified || !isLocationEnabled ? styles.optionDisabled : null
            ]}
            onPress={() => handleVote(option.id)}
            disabled={!isPhoneVerified || !isLocationEnabled}
          >
            <Text style={styles.optionText}>{option.text}</Text>
            {!isPhoneVerified && (
              <Text style={styles.requirementText}>Phone verification required</Text>
            )}
            {!isLocationEnabled && (
              <Text style={styles.requirementText}>Location services required</Text>
            )}
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.mediaContainer}>
        {poll.imageUrl && (
          <TouchableOpacity
            style={styles.mediaIcon}
            onPress={() => Linking.openURL(poll.imageUrl!)}
          >
            <ImageIcon size={24} color="#9BB3BF" />
          </TouchableOpacity>
        )}
        {poll.youtubeUrl && (
          <TouchableOpacity
            style={styles.mediaIcon}
            onPress={() => Linking.openURL(poll.youtubeUrl!)}
          >
            <Ionicons name="videocam" size={24} color="#9BB3BF" />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={styles.mediaIcon}
          onPress={handleShowQR}
        >
          <Ionicons name="help-circle" size={24} color="#9BB3BF" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.mediaIcon}
          onPress={handleShare}
        >
          <Ionicons name="share-social" size={24} color="#9BB3BF" />
        </TouchableOpacity>
      </View>

      <PhoneVerificationPrompt
        visible={showPhoneVerification}
        onClose={() => setShowPhoneVerification(false)}
      />

      <QRCodeDisplay
        visible={showQRCode}
        onClose={() => setShowQRCode(false)}
        pollNumber={poll.id}
        pollTitle={poll.title}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: '#9BB3BF',
    marginBottom: 16,
  },
  chartContainer: {
    padding: 16,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  optionsContainer: {
    padding: 16,
  },
  option: {
    backgroundColor: '#2A2A2A',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  optionDisabled: {
    opacity: 0.5,
  },
  optionText: {
    fontSize: 16,
    color: '#fff',
  },
  requirementText: {
    fontSize: 12,
    color: '#FF6B6B',
    marginTop: 4,
  },
  mediaContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    padding: 16,
    gap: 16,
  },
  mediaIcon: {
    padding: 8,
  },
}); 