import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, ActivityIndicator, TouchableOpacity } from 'react-native';
import { MapView, Circle, Marker } from 'react-native-maps';
import { format } from 'date-fns';
import { useTheme } from '@/contexts/MobileThemeContext';
import { TimeBar } from './TimeBar';
import { Location, Vote, LocationCluster, VoteDensity, TemporalAnalysis, HeatMapProps } from '@/types/heatmap';
import { Chip } from '@/components/ui/chip';
import { Alert as UiAlert } from '@/components/ui/alert';
import { Ionicons } from '@expo/vector-icons';
import { extractAnalyticsFromMarkers, TimeBarMarker } from '@/lib/timebar-utils';
import { MAPBOX_CONFIG, validateMapboxConfig, convertRadiusForMobile, getOptimalZoomForMobile } from '@/lib/mapbox-config';

const HeatMap: React.FC<HeatMapProps> = ({
  votes,
  locations,
  startDate,
  endDate,
  onLocationSelect,
  pollNumber,
  userLevel,
  isLoggedIn,
  isPollCreator,
  onTimeRangeChange,
}) => {
  const { colors } = useTheme();
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [clusters, setClusters] = useState<LocationCluster[]>([]);
  const [voteDensity, setVoteDensity] = useState<VoteDensity[]>([]);
  const [temporalAnalysis, setTemporalAnalysis] = useState<TemporalAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [usage, setUsage] = useState({
    callsRemaining: 100,
    lastReset: new Date(),
  });
  const [timeBarMarkers, setTimeBarMarkers] = useState<TimeBarMarker[]>([]);
  const [pollData, setPollData] = useState<any>(null);
  const [pointSizeMultiplier, setPointSizeMultiplier] = useState(4.0); // Default size multiplier (optimal for mobile)
  const [useMapbox, setUseMapbox] = useState(true);
  const dataFetchedRef = useRef(false);

  // Validate Mapbox configuration
  useEffect(() => {
    const isMapboxValid = validateMapboxConfig();
    setUseMapbox(isMapboxValid);
    
    if (!isMapboxValid) {
      console.warn('Mapbox not configured for mobile, using default maps');
    }
  }, []);

  // Fetch poll data for analytics extraction - only once
  useEffect(() => {
    if (!dataFetchedRef.current && pollNumber) {
      dataFetchedRef.current = true;
      
      const fetchPollData = async () => {
        if (!pollNumber) return;
        
        try {
          const response = await fetch(`/api/polls/${pollNumber}`);
          if (response.ok) {
            const data = await response.json();
            setPollData(data);
          }
        } catch (error) {
          console.error('Error fetching poll data:', error);
        }
      };

      fetchPollData();
    }
  }, [pollNumber]);

  // Reset fetch flag when pollNumber changes
  useEffect(() => {
    dataFetchedRef.current = false;
  }, [pollNumber]);

  // Handle TimeBar markers update
  const handleTimeBarMarkersUpdate = useCallback((markers: TimeBarMarker[]) => {
    setTimeBarMarkers(markers);
  }, []);

  // Handle TimeBar date changes with precalculated data
  const handleTimeBarDateChange = useCallback((date: Date) => {
    // If we have marker data and poll data, try to use precalculated analytics
    if (pollData && timeBarMarkers.length > 0) {
      const precalculatedData = extractAnalyticsFromMarkers(
        timeBarMarkers,
        date,
        undefined,
        pollData
      );
      
      if (precalculatedData) {
        // Use precalculated data immediately for instant response
        // Update any relevant state based on the analytics data
        console.log('Using precalculated analytics data:', precalculatedData);
        return;
      }
    }
    
    // Fallback to original behavior
    onTimeRangeChange(startDate, date);
  }, [pollData, timeBarMarkers, startDate, onTimeRangeChange]);

  // Reuse the same calculation functions from web version
  const calculateClusters = useCallback((votes: Vote[]) => {
    const clusters: LocationCluster[] = [];
    const processedVotes = new Set<string>();

    votes.forEach((vote) => {
      if (processedVotes.has(vote.id)) return;

      const nearbyVotes = votes.filter((v) => {
        const distance = calculateDistance(
          vote.location.lat,
          vote.location.lng,
          v.location.lat,
          v.location.lng
        );
        return distance <= 0.01;
      });

      if (nearbyVotes.length > 1) {
        const center = calculateClusterCenter(nearbyVotes);
        clusters.push({
          center,
          radius: 0.01,
          weight: nearbyVotes.length,
          votes: nearbyVotes,
        });
        nearbyVotes.forEach((v) => processedVotes.add(v.id));
      }
    });

    return clusters;
  }, []);

  const calculateVoteDensity = useCallback((votes: Vote[], timeRange: { start: Date; end: Date }) => {
    const density: VoteDensity[] = [];
    const locationVotes = new Map<string, Vote[]>();

    votes.forEach((vote) => {
      const key = `${vote.location.lat},${vote.location.lng}`;
      if (!locationVotes.has(key)) {
        locationVotes.set(key, []);
      }
      locationVotes.get(key)?.push(vote);
    });

    locationVotes.forEach((votes, key) => {
      const [lat, lng] = key.split(',').map(Number);
      density.push({
        location: { lat, lng, name: '' },
        density: votes.length,
        timeRange,
      });
    });

    return density;
  }, []);

  const calculateTemporalAnalysis = useCallback((votes: Vote[]) => {
    const timeOfDay: Record<string, number> = {};
    const dayOfWeek: Record<string, number> = {};
    let increasing = false;
    let rate = 0;

    votes.forEach((vote) => {
      const hour = format(vote.timestamp, 'HH');
      const day = format(vote.timestamp, 'EEEE');

      timeOfDay[hour] = (timeOfDay[hour] || 0) + 1;
      dayOfWeek[day] = (dayOfWeek[day] || 0) + 1;
    });

    const sortedVotes = [...votes].sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    if (sortedVotes.length > 1) {
      const firstHalf = sortedVotes.slice(0, Math.floor(sortedVotes.length / 2));
      const secondHalf = sortedVotes.slice(Math.floor(sortedVotes.length / 2));
      const firstAvg = firstHalf.length / (firstHalf[firstHalf.length - 1].timestamp.getTime() - firstHalf[0].timestamp.getTime());
      const secondAvg = secondHalf.length / (secondHalf[secondHalf.length - 1].timestamp.getTime() - secondHalf[0].timestamp.getTime());
      increasing = secondAvg > firstAvg;
      rate = Math.abs(secondAvg - firstAvg);
    }

    return {
      timeOfDay,
      dayOfWeek,
      trends: { increasing, rate },
    };
  }, []);

  useEffect(() => {
    const updateData = async () => {
      setLoading(true);
      try {
        const filteredVotes = votes.filter(
          (vote) => vote.timestamp >= startDate && vote.timestamp <= endDate
        );

        const newClusters = calculateClusters(filteredVotes);
        const newDensity = calculateVoteDensity(filteredVotes, { startDate, endDate });
        const newTemporalAnalysis = calculateTemporalAnalysis(filteredVotes);

        setClusters(newClusters);
        setVoteDensity(newDensity);
        setTemporalAnalysis(newTemporalAnalysis);
      } catch (error) {
        console.error('Error updating heatmap data:', error);
      } finally {
        setLoading(false);
      }
    };

    updateData();
  }, [votes, startDate, endDate, calculateClusters, calculateVoteDensity, calculateTemporalAnalysis]);

  const handleLocationSelect = (location: Location) => {
    setSelectedLocation(location);
    onLocationSelect?.(location);
  };

  const hasRemainingCalls = () => usage.callsRemaining > 0;

  // Point size control functions
  const increasePointSize = () => {
    setPointSizeMultiplier(prev => Math.min(7.0, prev + 0.2));
  };

  const decreasePointSize = () => {
    setPointSizeMultiplier(prev => Math.max(1.0, prev - 0.2));
  };

  // Calculate point size display
  const getPointSizeDisplay = () => {
    if (pointSizeMultiplier === 4.0) return '';
    if (pointSizeMultiplier < 4.0) return `-${(4.0 - pointSizeMultiplier).toFixed(1)}`;
    return `+${(pointSizeMultiplier - 4.0).toFixed(1)}`;
  };

  return (
    <View style={styles.container}>
      {/* Usage Alert */}
      <UiAlert
        type={usage.callsRemaining < 10 ? "warning" : "info"}
        style={styles.alert}
      >
        {usage.callsRemaining} API calls remaining today (resets in {Math.ceil((24 - (new Date().getTime() - usage.lastReset.getTime()) / (60 * 60 * 1000)))} hours)
      </UiAlert>

      {/* Time Bar Section */}
      <View style={styles.timeBarContainer}>
        <TimeBar
          pollNumber={pollNumber}
          startDate={startDate}
          endDate={endDate}
          currentDate={endDate}
          onDateChange={(date) => {
            handleTimeBarDateChange(date);
          }}
          userLevel={userLevel}
          isLoggedIn={isLoggedIn}
          isPollCreator={isPollCreator}
          isShared={false}
          onMarkersUpdate={handleTimeBarMarkersUpdate}
          // Note: HeatMap doesn't have access to poll object, so it will use API fallback
        />
      </View>

      {/* Location Selection Section */}
      <View style={styles.locationContainer}>
        <View style={styles.locationHeader}>
          <Text style={[styles.locationTitle, { color: colors.text.primary }]}>
            Location Analysis
          </Text>
          <Ionicons name="help-circle" size={16} color={colors.text.primary} />
        </View>
        <View style={styles.locationInfo}>
          <Text style={[styles.locationInfoText, { color: colors.text.secondary }]}>
            Select a location to view its analysis
          </Text>
        </View>
        <View style={styles.locationChips}>
          {locations.map((location) => (
            <Chip
              key={String(location.name)}
              label={location.name}
              onPress={() => handleLocationSelect(location)}
              selected={selectedLocation?.name === location.name}
              disabled={!hasRemainingCalls()}
            />
          ))}
        </View>
      </View>

      {/* Map Section */}
      <View style={styles.mapContainer}>
        {loading && (
          <View style={[styles.loadingOverlay, { backgroundColor: colors.background.overlay + 'B3' }]}>
            <ActivityIndicator size="large" color={colors.brand.primary} />
          </View>
        )}
        
        {/* Point Size Controls - Bottom right */}
        <View style={[styles.pointSizeControls, { backgroundColor: colors.background.card + 'E6', shadowColor: colors.ui.shadow }]}>
          <TouchableOpacity
            style={[styles.pointSizeButton, { borderBottomColor: colors.ui.border }]}
            onPress={increasePointSize}
            activeOpacity={0.7}
          >
            <Ionicons name="add" size={16} color={colors.text.primary} />
          </TouchableOpacity>
          
          <View style={[styles.pointSizeDisplay, { backgroundColor: colors.background.secondary }]}>
            <Text style={[styles.pointSizeText, { color: colors.text.secondary }]}>
              {getPointSizeDisplay()}
            </Text>
          </View>
          
          <TouchableOpacity
            style={[styles.pointSizeButton, { borderBottomColor: colors.ui.border }]}
            onPress={decreasePointSize}
            activeOpacity={0.7}
          >
            <Ionicons name="remove" size={16} color={colors.text.primary} />
          </TouchableOpacity>
        </View>
        
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: selectedLocation?.lat || 0,
            longitude: selectedLocation?.lng || 0,
            latitudeDelta: selectedLocation ? 0.01 : 0.1,
            longitudeDelta: selectedLocation ? 0.01 : 0.1,
          }}
        >
          {/* Render clusters */}
          {clusters.map((cluster, index) => (
            <Circle
              key={`cluster-${index}-${pointSizeMultiplier}`}
              center={{
                latitude: cluster.center.lat,
                longitude: cluster.center.lng,
              }}








              radius={convertRadiusForMobile(cluster.radius * 1000 * pointSizeMultiplier)}
              fillColor={getColorForWeight(cluster.weight)}
              strokeColor="transparent"
              fillOpacity={MAPBOX_CONFIG.heatmap.defaultOpacity}
            />
          ))}

          {/* Render individual votes */}
          {votes.map((vote) => (
            <Circle
              key={`${vote.id}-${pointSizeMultiplier}`}
              center={{
                latitude: vote.location.lat,
                longitude: vote.location.lng,
              }}
              radius={convertRadiusForMobile(MAPBOX_CONFIG.circleMarkers.defaultRadius * pointSizeMultiplier)}
              fillColor="#FF0000"
              strokeColor="transparent"
              
              opacity={MAPBOX_CONFIG.circleMarkers.defaultOpacity}
            />
          ))}
        </MapView>
      </View>

      {/* Temporal Analysis Section */}
      {temporalAnalysis && (
        <View style={styles.analysisContainer}>
          <Text style={[styles.analysisTitle, { color: colors.text.primary }]}>
            Temporal Analysis
          </Text>
          <View style={styles.analysisContent}>
            <View style={styles.analysisItem}>
              <Text style={[styles.analysisLabel, { color: colors.text.secondary }]}>
                Peak Hours
              </Text>
              <Text style={[styles.analysisValue, { color: colors.text.primary }]}>
                {Object.entries(temporalAnalysis.timeOfDay)
                  .sort(([, a], [, b]) => b - a)
                  .slice(0, 3)
                  .map(([hour, count]) => `${hour}:00 (${count})`)
                  .join(', ')}
              </Text>
            </View>
            <View style={styles.analysisItem}>
              <Text style={[styles.analysisLabel, { color: colors.text.secondary }]}>
                Trend
              </Text>
              <Text style={[styles.analysisValue, { color: colors.text.primary }]}>
                {temporalAnalysis.trends.increasing ? 'Increasing' : 'Decreasing'} ({temporalAnalysis.trends.rate.toFixed(2)} votes/hour)
              </Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  alert: {
    marginBottom: 16,
  },
  timeBarContainer: {
    marginBottom: 16,
  },
  locationContainer: {
    marginBottom: 16,
  },
  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  locationInfo: {
    marginBottom: 8,
  },
  locationInfoText: {
    fontSize: 14,
  },
  locationChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  mapContainer: {
    height: 300,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 16,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  pointSizeControls: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    borderRadius: 8,
    padding: 4,
    zIndex: 1000,
    flexDirection: 'column',
    alignItems: 'center',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  pointSizeButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 1,
  },
  pointSizeDisplay: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 32,
    alignItems: 'center',
  },
  pointSizeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  analysisContainer: {
    marginTop: 16,
  },
  analysisTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  analysisContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  analysisItem: {
    flex: 1,
  },
  analysisLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  analysisValue: {
    fontSize: 14,
  },
});

// Helper functions (same as web version)
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const toRad = (value: number) => (value * Math.PI) / 180;

const calculateClusterCenter = (votes: Vote[]) => {
  const sumLat = votes.reduce((sum, vote) => sum + vote.location.lat, 0);
  const sumLng = votes.reduce((sum, vote) => sum + vote.location.lng, 0);
  return {
    lat: sumLat / votes.length,
    lng: sumLng / votes.length,
  };
};

const getColorForWeight = (weight: number) => {
  if (weight > 50) return '#FF0000';
  if (weight > 20) return '#FF4500';
  if (weight > 10) return '#FFA500';
  if (weight > 5) return '#FFD700';
  return '#FFFF00';
};

export default HeatMap; 