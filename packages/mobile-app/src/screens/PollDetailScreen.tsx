import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, StyleSheet, Image, RefreshControl, Share, Platform, Alert, Linking } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types/navigation';
import type { Poll } from '../types/poll';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useSession } from '@/hooks/useSession';
import { useLocation } from '@/hooks/useLocation';
import ChartWrapper from '../components/charts/ChartWrapper';
import { Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import Comments from '../components/polls/Comments';
import MediaViewer from '../components/MediaViewer';
import { TimeBar } from '../components/polls/TimeBar';
import { PollAnalytics } from '../components/polls/PollAnalytics';
import EnhancedShareModal from '../components/polls/EnhancedShareModal';
import * as Haptics from 'expo-haptics';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModal, BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { vote, getUniqueVotes } from '@/api/polls';
import { format, formatDistanceToNow } from 'date-fns';
import { TimeBarMarker } from '@/lib/timebar-utils';
import { getBaselineChartScale } from '@trudat/shared';
import { extractAnalyticsFromMarkers } from '@/lib/poll-utils';
import { canAccessBasicAnalytics, canAccessAdvancedAnalytics } from '@/utils/analytics-access';

type Props = NativeStackScreenProps<RootStackParamList, 'PollDetail'>;

export default function PollDetailScreen({ route, navigation }: Props) {  const { colors } = useTheme();
  const { t } = useTranslation();

  const { pollNumber } = route.params;
  const [poll, setPoll] = useState<Poll | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [voting, setVoting] = useState(false);
  const [showImageOverlay, setShowImageOverlay] = useState(false);
  const [showVideoOverlay, setShowVideoOverlay] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showTimeBar, setShowTimeBar] = useState(false);
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [uniqueVotesData, setUniqueVotesData] = useState<any>(null);
  const [timeBarLoading, setTimeBarLoading] = useState(false);
  const [showEnhancedShareModal, setShowEnhancedShareModal] = useState(false);
  const [timeBarMarkers, setTimeBarMarkers] = useState<TimeBarMarker[]>([]);
  
  const { colors } = useTheme();
  const { data: session } = useSession();
  const { coordinates, isLocationEnabled, isLoading: locationLoading } = useLocation();
  const insets = useSafeAreaInsets();
  const bottomSheetModalRef = useRef<BottomSheetModal>(null);
  const snapPoints = React.useMemo(() => ['25%'], []);

  useEffect(() => {
    fetchPoll();
  }, [pollNumber]);

  useEffect(() => {
    if (showTimeBar && poll) {
      fetchUniqueVotes(currentDate);
    }
  }, [showTimeBar, currentDate, poll]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchPoll();
    setRefreshing(false);
  }, []);

  const fetchPoll = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/polls/${pollNumber}`);
      const data = await response.json();
      setPoll(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUniqueVotes = async (date: Date) => {
    if (!poll) return;
    
    try {
      setTimeBarLoading(true);
      const data = await getUniqueVotes(pollNumber, date);
      setUniqueVotesData(data);
    } catch (err) {
      console.error('Error fetching unique votes:', err);
    } finally {
      setTimeBarLoading(false);
    }
  };

  const handleVote = async (optionId: string) => {
    if (!poll || voting) return;

    // Check if user is verified
    if (!session?.user?.isVerified) {
      Alert.alert('Verification Required', 'Please verify your phone number to vote.');
      return;
    }

    // Check if location is available
    if (!isLocationEnabled || !coordinates) {
      Alert.alert(
        'Location Required',
        'Please enable location services to vote on polls.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() }
        ]
      );
      return;
    }

    try {
      setVoting(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      
      const voteResponse = await vote(pollNumber, optionId, coordinates);

      if (!voteResponse.success) {
        if (voteResponse.requiresVerification) {
          Alert.alert(
            'Verification Required',
            'Both email and phone verification are required to vote.',
            [{ text: 'OK' }]
          );
          return;
        }
        
        if (voteResponse.requiresDemographics) {
          Alert.alert(
            'Profile Completion Required',
            'These fields are required to classify and validate your votes as may be required by some polls.',
            [
              { text: 'Cancel', style: 'cancel' },
              { 
                text: 'Complete Profile', 
                onPress: () => navigation.navigate('Profile') 
              }
            ]
          );
          return;
        }
        
        throw new Error('Failed to vote');
      }

      // Refresh poll data to get updated results
      await fetchPoll();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error('Error voting:', error);
      
      // Handle specific sequential voting errors
      if (error instanceof Error) {
        if (error.message.includes('already voted for this option')) {
          Alert.alert(
            'Already Voted',
            'You have already voted for this option. Please choose a different option to vote again.',
            [{ text: 'OK' }]
          );
        } else if (error.message.includes('Please wait')) {
          Alert.alert(
            'Vote Cooldown',
            error.message,
            [{ text: 'OK' }]
          );
        } else {
          Alert.alert(
            'Vote Error',
            error.message || 'Failed to vote. Please try again.',
            [{ text: 'OK' }]
          );
        }
      } else {
        Alert.alert(
          'Vote Error',
          'Failed to vote. Please try again.',
          [{ text: 'OK' }]
        );
      }
      
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setVoting(false);
    }
  };

  const handleShare = async () => {
    if (!poll) return;

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setShowEnhancedShareModal(true);
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handlePresentModal = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    bottomSheetModalRef.current?.present();
  };

  const handleDismissModal = () => {
    bottomSheetModalRef.current?.dismiss();
  };

  const handleReport = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      
      const response = await fetch('/api/content/report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'poll',
          contentId: poll?.secureHash || poll?.id,
          reason: 'Reported by user'
        }),
      });

      if (!response.ok) {
        let errorMessage = 'Failed to report poll';
        try {
          const errorData = await response.json();
          if (errorData?.error) {
            errorMessage = errorData.error;
          }
        } catch (e) {
          // Use default error message
        }
        throw new Error(errorMessage);
      }

      handleDismissModal();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Success', 'Poll reported successfully');
    } catch (error) {
      console.error('Error reporting poll:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(
        'Error',
        error instanceof Error ? error.message : 'Failed to report poll'
      );
    }
  };

  const handleTimeBarToggle = () => {
    setShowTimeBar(!showTimeBar);
    if (!showTimeBar) {
      setCurrentDate(new Date());
    }
  };

  // Handle TimeBar markers update
  const handleTimeBarMarkersUpdate = useCallback((markers: TimeBarMarker[]) => {
    setTimeBarMarkers(markers);
    
    // If we have markers and current date, try to use precalculated data immediately
    if (markers.length > 0 && currentDate) {
      const precalculatedData = extractAnalyticsFromMarkers(
        markers,
        currentDate,
        undefined,
        poll
      );
      
      if (precalculatedData) {
        setUniqueVotesData(precalculatedData);
        setTimeBarLoading(false);
        return;
      }
    }
  }, [currentDate, poll]);

  const handleDateChange = useCallback((date: Date, selectedMarkerIndex?: number) => {
    setCurrentDate(date);
    
    // If we have a specific marker index, handle "Poll Created" marker specially
    if (selectedMarkerIndex !== undefined && selectedMarkerIndex >= 0 && selectedMarkerIndex < timeBarMarkers.length) {
      const selectedMarker = timeBarMarkers[selectedMarkerIndex];
      
      // Check if this is a "Poll Created" marker (index 0 or eventType is poll_creation)
      const isPollCreated = selectedMarkerIndex === 0 || selectedMarker.eventType === 'poll_creation';
      
      if (isPollCreated) {
        // Create zero baseline data for "Poll Created" marker
        const pollCreatedData = {
          pollId: poll.id,
          pollNumber: poll.pollNumber,
          title: poll.title,
          targetDate: date.toISOString(),
          totalUniqueVotes: 0, // Zero baseline
          options: poll.options.map(option => ({
            id: option.id,
            text: option.text,
            color: option.color || '#4F46E5',
            votes: 0, // Always 0 for Poll Created - represents the zero baseline
            percentage: 0 // Always 0 for Poll Created - represents the zero baseline
          })),
          uniqueVotes: []
        };
        
        setUniqueVotesData(pollCreatedData);
        setTimeBarLoading(false);
        return;
      }
    }
    
    // If we have marker data, try to use it immediately
    if (poll && timeBarMarkers.length > 0) {
      const precalculatedData = extractAnalyticsFromMarkers(
        timeBarMarkers,
        date,
        selectedMarkerIndex,
        poll
      );
      
      if (precalculatedData) {
        // Use precalculated data immediately for instant response
        setUniqueVotesData(precalculatedData);
        setTimeBarLoading(false);
        return;
      }
    }
    
    // Fallback to API call
    fetchUniqueVotes(date);
  }, [poll, timeBarMarkers, fetchUniqueVotes]);

  const getStatusColor = (status: string, colors: any) => {
    switch (status) {
      case 'active':
        return colors.success;
      case 'ended':
        return colors.error;
      case 'draft':
        return colors.warning;
      default:
        return colors.text.secondary;
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background.primary }]}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </View>
    );
  }

  if (error || !poll) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: colors.background.primary }]}>
        <Text style={[styles.errorText, { color: colors.text.secondary }]}>{error || 'Poll not found'}</Text>
      </View>
    );
  }

  const screenWidth = Dimensions.get('window').width;
  
  // Use unique votes data if available, otherwise use current poll data
  const displayData = uniqueVotesData || poll;
  
  // Get consistent baseline scale for all charts of this poll
  const chartScale = poll ? getBaselineChartScale(poll) : 100;
  
  const chartData = {
    labels: displayData.options.map((option: any) => option.text),
    datasets: [{
      data: displayData.options.map((option: any) => option.votes || option._count?.votes || 0)
    }]
  };

  const isLoggedIn = !!session?.user;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <BottomSheetModalProvider>
        <ScrollView 
          style={[styles.container, { backgroundColor: colors.background.primary }]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.brand.primary}
            />
          }
        >
          <View style={[styles.content, { paddingBottom: insets.bottom }]}>
            <View style={styles.header}>
              <Text style={[styles.title, { color: colors.text.primary }]}>{poll.title}</Text>
              <TouchableOpacity
                style={styles.moreButton}
                onPress={handlePresentModal}
              >
                <Ionicons name="more" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>

            <View style={styles.statusContainer}>
              <View style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(poll.status, colors) }
              ]}>
                <Text style={[styles.statusText, { color: colors.text.primary }]}>
                  {poll.status.charAt(0).toUpperCase() + poll.status.slice(1)}
                </Text>
              </View>
              {poll.endDate && (
                <View style={styles.endDateContainer}>
                  <Ionicons name="time" size={16} color={colors.text.secondary} />
                  <Text style={[styles.endDateText, { color: colors.text.secondary }]}>
                    Ends {new Date(poll.endDate).toLocaleDateString()}
                  </Text>
                </View>
              )}
            </View>

            {poll.description && (
              <Text style={[styles.description, { color: colors.text.secondary }]}>{poll.description}</Text>
            )}

            <View style={styles.stats}>
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Ionicons name="bar-chart" size={16} color={colors.text.secondary} />
                  <Text style={[styles.statText, { color: colors.text.secondary }]}>
                    {displayData.totalUniqueVotes || poll.totalVotes} votes
                  </Text>
                </View>
                <View style={styles.statItem}>
                  <Ionicons name="people" size={16} color={colors.text.secondary} />
                  <Text style={[styles.statText, { color: colors.text.secondary }]}>
                    {poll.uniqueVoters ?? displayData.totalUniqueVotes ?? poll.totalVotes} unique
                  </Text>
                </View>
                <View style={styles.statItem}>
                  <Ionicons name="chatbubble" size={16} color={colors.text.secondary} />
                  <Text style={[styles.statText, { color: colors.text.secondary }]}>
                    {poll.totalComments} comments
                  </Text>
                </View>
              </View>
              {showTimeBar && uniqueVotesData && (
                <Text style={[styles.statText, { color: colors.text.secondary, marginTop: 4 }]}>
                  • {format(new Date(uniqueVotesData.targetDate), 'MMM d, yyyy')}
                </Text>
              )}
            </View>

            {poll.status === 'ended' && (
              <View style={[styles.endedBanner, { backgroundColor: colors.text.secondary }]}>
                <Ionicons name="alert" size={20} color={colors.text.primary} />
                <Text style={[styles.endedText, { color: colors.text.primary }]}>
                  This poll has ended
                </Text>
              </View>
            )}

            {/* Time Bar */}
            {showTimeBar && (
              <View style={styles.timeBarContainer}>
                <TimeBar
                  pollNumber={pollNumber}
                  startDate={new Date(poll.createdAt)}
                  endDate={new Date()}
                  currentDate={currentDate}
                  onDateChange={handleDateChange}
                  userLevel={session?.user?.userLevel || 'BRONZE'}
                  isLoggedIn={!!session?.user}
                  isPollCreator={session?.user?.id === poll.user?.id}
                  isShared={false}
                  onMarkersUpdate={handleTimeBarMarkersUpdate}
                  isLocationFiltered={poll?.locationFilter?.isActive || false}
                  poll={poll} // Pass poll object for TODAY marker optimization
                />
              </View>
            )}

            <View style={styles.chartContainer}>
              {timeBarLoading ? (
                <View style={styles.chartLoading}>
                  <ActivityIndicator size="large" color={colors.brand.primary} />
                  <Text style={[styles.chartLoadingText, { color: colors.text.secondary }]}>
                    Loading historical data...
                  </Text>
                </View>
              ) : (
                <ChartWrapper
                  data={chartData}
                  width={screenWidth - 32}
                  height={220}
                  yAxisLabel=""
                  chartConfig={{
                    backgroundColor: colors.background.secondary,
                    backgroundGradientFrom: colors.background.secondary,
                    backgroundGradientTo: colors.background.secondary,
                    decimalPlaces: 0,
                    color: (opacity = 1) => colors.brand.primary,
                    labelColor: (opacity = 1) => colors.text.primary,
                    style: {
                      borderRadius: 16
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
              )}
            </View>

            <View style={styles.optionsContainer}>
              {displayData.options.map((option: any) => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.optionButton,
                    { backgroundColor: colors.background.secondary }
                  ]}
                  onPress={() => handleVote(option.id)}
                  disabled={poll.status === 'ended' || voting || showTimeBar}
                >
                  <View style={styles.optionContent}>
                    <Text style={[styles.optionText, { color: colors.text.primary }]}>{option.text}</Text>
                    <Text style={[styles.optionPercentage, { color: colors.text.secondary }]}>
                      {(option.percentage || 0).toFixed(1)}%
                    </Text>
                  </View>
                  <View style={[styles.progressBar, { backgroundColor: colors.ui.border }]}>
                    <View 
                      style={[
                        styles.progressFill,
                        { 
                          width: `${option.percentage || 0}%`,
                          backgroundColor: colors.brand.primary
                        }
                      ]} 
                    />
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.mediaContainer}>
              {poll.imageUrl && (
                <TouchableOpacity
                  style={styles.mediaButton}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setShowImageOverlay(true);
                  }}
                >
                  <Image
                    source={{ uri: poll.imageUrl }}
                    style={styles.mediaThumbnail}
                    resizeMode="cover"
                  />
                </TouchableOpacity>
              )}
              {poll.youtubeUrl && (
                <TouchableOpacity
                  style={styles.mediaButton}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setShowVideoOverlay(true);
                  }}
                >
                  <Text style={[styles.mediaText, { color: colors.text.primary }]}>Watch Video</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.actionsContainer}>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: colors.brand.primary }]}
                onPress={handleShare}
              >
                <Ionicons name="share" size={20} color={colors.text.primary} />
                <Text style={[styles.actionButtonText, { color: colors.text.primary }]}>Share</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: showTimeBar ? colors.text.secondary : colors.brand.primary }]}
                onPress={handleTimeBarToggle}
              >
                <Ionicons name={showTimeBar ? "time-outline" : "time"} size={20} color={colors.text.primary} />
                <Text style={[styles.actionButtonText, { color: colors.text.primary }]}>
                  {showTimeBar ? 'Hide History' : 'Show History'}
                </Text>
              </TouchableOpacity>

              {/* Analytics Button - Only show if user has access */}
              {isLoggedIn && (() => {
                const userLevel = session?.user?.userLevel || 'bronze';
                const isPollCreator = poll?.user?.id === session?.user?.id;
                const isAnonymousPoll = poll?.isAnonymous;
                const hasAdvancedAccess = canAccessAdvancedAnalytics(userLevel, isPollCreator, isAnonymousPoll);
                
                if (hasAdvancedAccess) {
                  return (
                    <TouchableOpacity
                      style={[styles.actionButton, { backgroundColor: colors.brand.primary }]}
                      onPress={() => navigation.navigate('PollAnalytics', { pollNumber })}
                    >
                      <Ionicons name="analytics" size={20} color={colors.text.primary} />
                      <Text style={[styles.actionButtonText, { color: colors.text.primary }]}>Analytics</Text>
                    </TouchableOpacity>
                  );
                }
                return null;
              })()}

              {/* HeatMap Button - Only show if user has access */}
              {isLoggedIn && (() => {
                const userLevel = session?.user?.userLevel || 'bronze';
                const isPollCreator = poll?.user?.id === session?.user?.id;
                const isAnonymousPoll = poll?.isAnonymous;
                const hasBasicAccess = canAccessBasicAnalytics(userLevel, isPollCreator, isAnonymousPoll);
                
                if (hasBasicAccess) {
                  return (
                    <TouchableOpacity
                      style={[styles.actionButton, { backgroundColor: colors.brand.primary }]}
                      onPress={() => navigation.navigate('HeatMap', { pollNumber })}
                    >
                      <Ionicons name="map" size={20} color={colors.text.primary} />
                      <Text style={[styles.actionButtonText, { color: colors.text.primary }]}>HeatMap</Text>
                    </TouchableOpacity>
                  );
                }
                return null;
              })()}

              {/* Advanced Analytics Button - Only show if user has access */}
              {isLoggedIn && (() => {
                const userLevel = session?.user?.userLevel || 'bronze';
                const isPollCreator = poll?.user?.id === session?.user?.id;
                const isAnonymousPoll = poll?.isAnonymous;
                const hasAdvancedAccess = canAccessAdvancedAnalytics(userLevel, isPollCreator, isAnonymousPoll);
                
                if (hasAdvancedAccess) {
                  return (
                    <TouchableOpacity
                      style={[styles.actionButton, { backgroundColor: colors.brand.primary }]}
                      onPress={() => navigation.navigate('PollAnalytics', { pollNumber })}
                    >
                      <Ionicons name="analytics" size={20} color={colors.text.primary} />
                      <Text style={[styles.actionButtonText, { color: colors.text.primary }]}>Advanced Analytics</Text>
                    </TouchableOpacity>
                  );
                }
                return null;
              })()}
            </View>

            {/* Poll Analytics Section */}
            {isLoggedIn && (() => {
              const userLevel = session?.user?.userLevel || 'bronze';
              const isPollCreator = poll?.user?.id === session?.user?.id;
              const isAnonymousPoll = poll?.isAnonymous;
              
              const hasBasicAccess = canAccessBasicAnalytics(userLevel, isPollCreator, isAnonymousPoll);
              const hasAdvancedAccess = canAccessAdvancedAnalytics(userLevel, isPollCreator, isAnonymousPoll);
              
              // Only show analytics if user has access
              if (hasBasicAccess || hasAdvancedAccess) {
                return (
                  <PollAnalytics
                    pollNumber={pollNumber}
                    poll={poll}
                    userLevel={session?.user?.userLevel || 1}
                    isLoggedIn={isLoggedIn}
                    isPollCreator={isPollCreator}
                    isShared={false}
                    isFullscreen={false}
                    timeBarMarkers={timeBarMarkers}
                    isLocationFiltered={poll?.locationFilter?.isActive || false}
                  />
                );
              }
              
              return null;
            })()}
            
            <Comments 
              pollNumber={pollNumber}
              hasForum={poll.hasForum}
              forumCreatedAt={poll.forumCreatedAt}
              isReadOnly={poll.hasForum}
            />


            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center space-x-2">
                <Ionicons name="person" size={16} className="text-white" />
                <span className="font-bold text-white">
                  {poll.isAnonymous ? 'Anonymous' : poll.user?.username}
                </span>
                <div className="flex items-center space-x-1" title="Total Votes">
                  <Ionicons name="bar-chart" size={16} className="text-gray-400" />
                  <span className="text-gray-400">{poll.totalVotes}</span>
                </div>
                <span className="text-gray-400">•</span>
                <div className="flex items-center space-x-1" title="Unique Voters">
                  <Ionicons name="people" size={16} className="text-gray-400" />
                  <span className="text-gray-400">{poll.uniqueVoters || poll.totalVotes}</span>
                </div>
                {typeof poll.qualityScore === 'number' && poll.qualityScore > 0 && (
                  <>
                    <span className="text-gray-400">•</span>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <svg
                          key={star}
                          className="w-4 h-4"
                          style={{
                            fill: star <= Math.round(poll.qualityScore) ? '#fff' : 'none',
                            stroke: '#fff',
                            strokeWidth: 1.5,
                            opacity: 0.5,
                          }}
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.967a1 1 0 00.95.69h4.175c.969 0 1.371 1.24.588 1.81l-3.38 2.455a1 1 0 00-.364 1.118l1.287 3.966c.3.922-.755 1.688-1.54 1.118l-3.38-2.454a1 1 0 00-1.175 0l-3.38 2.454c-.784.57-1.838-.196-1.54-1.118l1.287-3.966a1 1 0 00-.364-1.118L2.05 9.394c-.783-.57-.38-1.81.588-1.81h4.175a1 1 0 00.95-.69l1.286-3.967z" />
                        </svg>
                      ))}
                    </div>
                  </>
                )}
              </div>
              <span className="text-sm text-gray-400">
                {formatDistanceToNow(new Date(poll.createdAt), { addSuffix: true })}
              </span>
            </div>
          </View>
        </ScrollView>

        <BottomSheetModal
          ref={bottomSheetModalRef}
          index={0}
          snapPoints={snapPoints}
          backgroundStyle={{ backgroundColor: colors.background.secondary }}
          handleIndicatorStyle={{ backgroundColor: colors.ui.border }}
        >
          <View style={styles.bottomSheetContent}>
            <TouchableOpacity
              style={[styles.bottomSheetItem, { borderBottomColor: colors.ui.border }]}
              onPress={handleReport}
            >
              <Ionicons name="flag" size={24} color={colors.text.primary} />
              <Text style={[styles.bottomSheetItemText, { color: colors.text.primary }]}>
                Report Poll
              </Text>
            </TouchableOpacity>
          </View>
        </BottomSheetModal>

        {showImageOverlay && poll.imageUrl && (
          <MediaViewer
            imageUrl={poll.imageUrl}
            onClose={() => setShowImageOverlay(false)}
          />
        )}

        {showVideoOverlay && poll.youtubeUrl && (
          <MediaViewer
            videoUrl={poll.youtubeUrl}
            mediaType="video"
            onClose={() => setShowVideoOverlay(false)}
          />
        )}

        {/* Enhanced Share Modal */}
        <EnhancedShareModal
          isOpen={showEnhancedShareModal}
          onClose={() => setShowEnhancedShareModal(false)}
          pollNumber={pollNumber}
          pollTitle={poll?.title || ''}
          pollDescription={poll?.description || undefined}
          totalVotes={poll?.totalVotes || 0}
          totalComments={poll?.totalComments || 0}
          imageUrl={poll?.imageUrl || undefined}
          youtubeUrl={poll?.youtubeUrl || undefined}
        />
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 16,
  },
  moreButton: {
    padding: 8,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 12,
  },
  statusText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  endDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  endDateText: {
    fontSize: 14,
    marginLeft: 4,
  },
  description: {
    fontSize: 16,
    marginBottom: 16,
  },
  stats: {
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  statText: {
    fontSize: 14,
  },
  endedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  endedText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  timeBarContainer: {
    marginBottom: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
  },
  chartContainer: {
    marginBottom: 24,
    borderRadius: 16,
    overflow: 'hidden',
  },
  chartLoading: {
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartLoadingText: {
    marginTop: 8,
    fontSize: 14,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  optionsContainer: {
    marginBottom: 24,
  },
  optionButton: {
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
  },
  optionContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  optionText: {
    fontSize: 16,
    flex: 1,
  },
  optionPercentage: {
    fontSize: 14,
    marginLeft: 8,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  mediaContainer: {
    marginBottom: 24,
  },
  mediaButton: {
    marginBottom: 8,
  },
  mediaThumbnail: {
    width: '100%',
    height: 200,
    borderRadius: 8,
  },
  mediaText: {
    fontSize: 16,
    textAlign: 'center',
    padding: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  bottomSheetContent: {
    padding: 16,
  },
  bottomSheetItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  bottomSheetItemText: {
    fontSize: 16,
    marginLeft: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
  },
}); 