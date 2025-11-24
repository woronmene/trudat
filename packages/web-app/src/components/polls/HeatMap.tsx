'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Box, Alert, Typography, Stack, Chip, Tooltip, CircularProgress } from '@mui/material';
import InfoIcon from '@mui/icons-material/Info';
import TimeBar from './TimeBar-TB1'; // Using TB1 - Immutable Base Version
import { MapContainer, TileLayer, Circle, Marker, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { format } from 'date-fns';
import {
  Location,
  Vote,
  LocationCluster,
  VoteDensity,
  TemporalAnalysis,
  HeatMapProps
} from '@/types/heatmap';
import { useTranslation } from '@/contexts/TranslationContext';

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
  poll,
}) => {
  const { t } = useTranslation();
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [clusters, setClusters] = useState<LocationCluster[]>([]);
  const [voteDensity, setVoteDensity] = useState<VoteDensity[]>([]);
  const [temporalAnalysis, setTemporalAnalysis] = useState<TemporalAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [usage, setUsage] = useState({
    callsRemaining: 100,
    lastReset: new Date(),
  });

  // Filter switching state
  const [currentFilter, setCurrentFilter] = useState<string>('glo_bal'); // Primary filter (defaultFilter)
  const [availableFilters, setAvailableFilters] = useState<string[]>([]); // Secondary filters
  const [isFilterLoading, setIsFilterLoading] = useState(false);

  // Calculate clusters based on vote density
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
        return distance <= 0.01; // 1km radius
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

  // Calculate vote density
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

  // Update current filter when poll data is loaded
  useEffect(() => {
    if (poll?.defaultFilter) {
      setCurrentFilter(poll.defaultFilter);
      const allFilters = Object.keys(poll.markers || {});
      const secondaryFilters = allFilters.filter(filter => filter !== poll.defaultFilter);
      setAvailableFilters(secondaryFilters);
    }
  }, [poll]);

  // Switch to a different filter
  const handleFilterSwitch = (filterName: string) => {
    setCurrentFilter(filterName);
  };

  // Calculate temporal analysis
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

    // Calculate trend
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
      setIsFilterLoading(true);
      try {
        const filteredVotes = votes.filter(
          (vote) => vote.timestamp >= startDate && vote.timestamp <= endDate
        );

        const newClusters = calculateClusters(filteredVotes);
        const newDensity = calculateVoteDensity(filteredVotes, { start: startDate, end: endDate } as any);
        const newTemporalAnalysis = calculateTemporalAnalysis(filteredVotes);

        setClusters(newClusters);
        setVoteDensity(newDensity);
        setTemporalAnalysis(newTemporalAnalysis);
      } catch (error) {
        console.error('Error updating heatmap data:', error);
      } finally {
        setLoading(false);
        setIsFilterLoading(false);
      }
    };

    updateData();
  }, [votes, startDate, endDate, currentFilter, calculateClusters, calculateVoteDensity, calculateTemporalAnalysis]);

  const handleLocationSelect = (location: Location) => {
    setSelectedLocation(location);
    onLocationSelect?.(location);
  };

  const hasRemainingCalls = () => usage.callsRemaining > 0;

  return (
    <Box>
      {/* Usage Alert */}
      <Alert 
        severity={usage.callsRemaining < 10 ? "warning" : "info"}
        sx={{ mb: 2 }}
      >
        {usage.callsRemaining} API calls remaining today (resets in {Math.ceil((24 - (new Date().getTime() - usage.lastReset.getTime()) / (60 * 60 * 1000)))} hours)
      </Alert>

      {/* Time Bar Section */}
      <Box sx={{ mb: 2 }}>
        {poll ? (
          <TimeBar
            pollNumber={pollNumber}
            startDate={startDate}
            endDate={endDate}
            currentDate={endDate}
            onDateChange={(date) => {
              onTimeRangeChange(startDate, date);
            }}
            userLevel={userLevel}
            isLoggedIn={isLoggedIn}
            isPollCreator={isPollCreator}
            isShared={false}
            isFullscreen={false}
            poll={poll}
            currentFilter={currentFilter} // Pass current filter to TB1
          />
        ) : (
          <div className="p-4 bg-gray-100 rounded-lg">
            <p className="text-gray-600">{t('polls.timeline.na')}</p>
          </div>
        )}
      </Box>

      {/* Filter Switching UI */}
      {availableFilters.length > 0 && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle1" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            {t('polls.filters.available')}
            <Tooltip title={t('polls.filters.tooltip')}>
              <InfoIcon fontSize="small" color="action" />
            </Tooltip>
          </Typography>
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip 
              label={`Current: ${currentFilter}`} 
              color="primary" 
              variant="outlined"
              size="small"
            />
            {availableFilters.map((filter) => (
              <Chip
                key={filter}
                label={filter}
                onClick={() => handleFilterSwitch(filter)}
                color="default"
                variant="outlined"
                disabled={isFilterLoading}
                sx={{ 
                  cursor: 'pointer',
                  '&:hover': {
                    backgroundColor: 'primary.light',
                    color: 'primary.contrastText'
                  }
                }}
              />
            ))}
            {isFilterLoading && (
              <CircularProgress size={20} />
            )}
          </Stack>
        </Box>
      )}

      {/* Location Selection Section */}
      <Box sx={{ mb: 2 }}>
        <Typography variant="subtitle1" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          {t('polls.selectLocation')}
          <Tooltip title={t('polls.selectLocation.tooltip')}>
            <InfoIcon fontSize="small" color="action" />
          </Tooltip>
        </Typography>
        <Stack direction="row" spacing={1}>
          {locations.length > 0 ? locations.map((location) => (
            <Chip
              key={String(location.name)}
              label={location.name}
              onClick={() => handleLocationSelect(location)}
              color={selectedLocation?.name === location.name ? 'primary' : 'default'}
              variant={selectedLocation?.name === location.name ? 'filled' : 'outlined'}
              disabled={!hasRemainingCalls()}
            />
          )) : null}
        </Stack>
      </Box>

      {/* Map Section */}
      <Box sx={{ height: 400, position: 'relative' }}>
        {loading && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(255, 255, 255, 0.7)',
              zIndex: 1000,
            }}
          >
            <CircularProgress />
          </Box>
        )}
        <MapContainer
          center={selectedLocation ? [selectedLocation.lat, selectedLocation.lng] : [0, 0]}
          zoom={selectedLocation ? 13 : 2}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          
          {/* Render clusters */}
          {clusters.map((cluster, index) => (
            <Circle
              key={`cluster-${index}`}
              center={[cluster.center.lat, cluster.center.lng]}
              radius={cluster.radius * 1000}
              pathOptions={{
                fillColor: getColorForWeight(cluster.weight),
                fillOpacity: 0.6,
                color: 'transparent',
              }}
            />
          ))}

          {/* Render individual votes */}
          {votes.map((vote) => (
            <Circle
              key={vote.id}
              center={[vote.location.lat, vote.location.lng]}
              radius={50}
              pathOptions={{
                fillColor: '#FF0000',
                fillOpacity: 0.4,
                color: 'transparent',
              }}
            />
          ))}
        </MapContainer>
      </Box>

      {/* Temporal Analysis Section */}
      {temporalAnalysis && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle1" gutterBottom>
            {t('polls.temporal.title')}
          </Typography>
          <Stack direction="row" spacing={2}>
            <Box>
              <Typography variant="body2" color="text.secondary">
                {t('polls.temporal.peakHours')}
              </Typography>
              <Typography variant="body1">
                {Object.entries(temporalAnalysis.timeOfDay)
                  .sort(([, a], [, b]) => b - a)
                  .slice(0, 3)
                  .map(([hour, count]) => `${hour}:00 (${count})`)
                  .join(', ')}
              </Typography>
            </Box>
            <Box>
              <Typography variant="body2" color="text.secondary">
                {t('polls.temporal.trend')}
              </Typography>
              <Typography variant="body1">
                {temporalAnalysis.trends.increasing ? t('polls.temporal.trend.increasing') : t('polls.temporal.trend.decreasing')} ({temporalAnalysis.trends.rate.toFixed(2)} {t('polls.temporal.trend.rateSuffix')})
              </Typography>
            </Box>
          </Stack>
        </Box>
      )}
    </Box>
  );
};

// Helper functions
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371; // Earth's radius in km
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