import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useSession } from '@/hooks/useSession';
import { useRoute, useNavigation } from '@react-navigation/native';
import HeatMap from '@/components/polls/HeatMap';
import { canAccessBasicAnalytics } from '@/utils/analytics-access';

export default function HeatMapScreen() {  const { colors } = useTheme();
  const { t } = useTranslation();

  const { colors } = useTheme();
  const { data: session } = useSession();
  const route = useRoute();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [poll, setPoll] = useState<any>(null);
  const [accessDenied, setAccessDenied] = useState(false);
  const [heatMapData, setHeatMapData] = useState<any>(null);
  const pollNumber = route.params?.pollNumber;

  useEffect(() => {
    checkAccessAndFetchData();
  }, [pollNumber]);

  const checkAccessAndFetchData = async () => {
    try {
      setLoading(true);
      
      // First, fetch the poll data to check ownership
      const pollResponse = await fetch(`/api/polls/${pollNumber}`);
      if (!pollResponse.ok) {
        throw new Error('Failed to fetch poll data');
      }
      const pollData = await pollResponse.json();
      setPoll(pollData);

      // Check access control
      const userLevel = session?.user?.userLevel || 'bronze';
      const isPollCreator = session?.user?.id === pollData.user?.id;
      const isAnonymousPoll = pollData.isAnonymous;

      const hasAccess = canAccessBasicAnalytics(userLevel, isPollCreator, isAnonymousPoll);

      if (!hasAccess) {
        setAccessDenied(true);
        setLoading(false);
        return;
      }

      // If access is granted, fetch heatmap data
      await fetchHeatMapData();
    } catch (error) {
      console.error('Error checking access:', error);
      setAccessDenied(true);
    } finally {
      setLoading(false);
    }
  };

  const fetchHeatMapData = async () => {
    try {
      const response = await fetch(`/api/polls/${pollNumber}/heatmap`);
      if (!response.ok) {
        throw new Error('Failed to fetch heatmap data');
      }
      const data = await response.json();
      setHeatMapData(data);
    } catch (error) {
      console.error('Error fetching heatmap data:', error);
      Alert.alert('Error', 'Failed to load heatmap data');
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </View>
    );
  }

  if (accessDenied) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <Text style={[styles.errorText, { color: colors.text.primary }]}>
          Access Denied
        </Text>
        <Text style={[styles.errorSubtext, { color: colors.text.secondary }]}>
          HeatMap access requires Silver subscription or higher for your own polls, or Platinum for anonymous polls.
        </Text>
      </View>
    );
  }

  if (!heatMapData) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <Text style={[styles.errorText, { color: colors.text.primary }]}>
          No heatmap data available
        </Text>
      </View>
    );
  }

  const userLevel = session?.user?.userLevel || 'bronze';
  const isPollCreator = session?.user?.id === poll?.user?.id;
  const isAnonymousPoll = poll?.isAnonymous;

  return (
    <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <HeatMap
        votes={heatMapData.votes || []}
        locations={heatMapData.locations || []}
        startDate={new Date(poll?.createdAt || Date.now())}
        endDate={new Date()}
        onLocationSelect={(location) => {
          // Handle location selection
          console.log('Selected location:', location);
        }}
        pollNumber={pollNumber}
        userLevel={userLevel}
        isLoggedIn={!!session}
        isPollCreator={isPollCreator}
        onTimeRangeChange={(start, end) => {
          // Handle time range changes
          console.log('Time range changed:', start, end);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  errorSubtext: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
});