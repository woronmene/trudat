import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Circle, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useTranslation } from '@/contexts/TranslationContext';

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface SentimentLocation {
  lat: number;
  lng: number;
  intensity: number;
  uniqueVoters: number;
  totalVotes: number;
  dominantOption: string;
  dominantOptionId: string;
  dominantOptionColor: string;
  optionDistribution: Record<string, number>;
}

interface PollOption {
  id: string;
  text: string;
  color: string;
}

interface VoteHeatmapProps {
  pollNumber: string;
  selectedDate?: Date | null;
  onProgressUpdate?: (progress: {
    progress: number;
    hasMoreData: boolean;
    totalUniqueVoters: number;
    clusterSize: number;
    zoom: number;
    loading: boolean;
    loadingMore: boolean;
  }) => void;
  pollData?: any;
  filter?: string; // Add filter parameter for switching between location filters
  focusCoordinates?: [number, number] | null; // Add focus coordinates for filter focus
}

import { MAPBOX_CONFIG, getMapboxTileUrl, validateMapboxConfig, getFallbackTileUrl, getMapStyleForUseCase } from '@/lib/mapbox-config';

// Map type options with Mapbox integration and fallbacks
const MAP_TYPES = {
  plain: {
    name: 'Plain Map',
    url: getMapboxTileUrl(MAPBOX_CONFIG.styles.streets),
    attribution: MAPBOX_CONFIG.attribution,
    fallback: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
  },
  satellite: {
    name: 'Satellite',
    url: getMapboxTileUrl(MAPBOX_CONFIG.styles.satellite),
    attribution: MAPBOX_CONFIG.attribution,
    fallback: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
  },
  terrain: {
    name: 'Terrain',
    url: getMapboxTileUrl(MAPBOX_CONFIG.styles.outdoors),
    attribution: MAPBOX_CONFIG.attribution,
    fallback: 'https://tile.opentopomap.org/{z}/{x}/{y}.png'
  },
  light: {
    name: 'Light',
    url: getMapboxTileUrl(MAPBOX_CONFIG.styles.light),
    attribution: MAPBOX_CONFIG.attribution,
    fallback: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png'
  }
};

// Component to handle map events and updates
function MapController({ locations, pollOptions, selectedDate, pointSizeMultiplier }: { 
  locations: Location[]; 
  pollOptions: { option: string; color: string }[];
  selectedDate?: Date | null;
  pointSizeMultiplier: number;
}) {
  const map = useMap();
  const [zoom, setZoom] = useState(map.getZoom());
  const [mapBounds, setMapBounds] = useState(map.getBounds());
  
  // Debug: Log when MapController is created/remounted
  useEffect(() => {
    const handleZoom = () => setZoom(map.getZoom());
    const handleMove = () => setMapBounds(map.getBounds());
    
    map.on('zoom', handleZoom);
    map.on('move', handleMove);
    
    return () => {
      map.off('zoom', handleZoom);
      map.off('move', handleMove);
    };
  }, [map]);

  // Calculate max intensity for normalization
  const maxIntensity = useMemo(() => {
    return Math.max(...locations.map(loc => loc.intensity), 0.001);
  }, [locations]);

  // Filter locations based on selected date and zoom level
  const visibleLocations = useMemo(() => {
    if (locations.length === 0) return [];
    
    // Filter by date if selectedDate is provided
    let dateFiltered = locations;
    if (selectedDate) {
      // For now, show all locations since we don't have date data in the location objects
      // This will be enhanced when the API provides date information
      dateFiltered = locations;
    }
    
    // Much more lenient filtering
    const minIntensity = 0.001; // Very low threshold
    const maxPoints = 1000; // Allow more points
    const filtered = dateFiltered.filter(location => {
      // Check if location is within current map bounds
      const inBounds = mapBounds.contains([location.lat, location.lng]);
      
      // Filter by intensity - very lenient
      const meetsIntensity = location.intensity >= minIntensity;
      
      return inBounds && meetsIntensity;
    });
    
    // Sort by intensity and limit to maxPoints
    const sorted = filtered.sort((a, b) => b.intensity - a.intensity);
    const limited = sorted.slice(0, maxPoints);
    return limited;
  }, [locations, zoom, mapBounds, selectedDate, pointSizeMultiplier]);

  return (
    <>
      {visibleLocations.map((location, index) => {
        // Enhanced radius calculation using Mapbox configuration
        const baseRadius = Math.max(
          MAPBOX_CONFIG.heatmap.minRadius, 
          Math.min(MAPBOX_CONFIG.heatmap.maxRadius, location.intensity * 200)
        );
        const zoomFactor = Math.max(0.5, Math.min(3, zoom / 4));
        const radius = baseRadius * zoomFactor * pointSizeMultiplier;
        
        // Debug logging for first few circles
        if (index < 3) {
        }
        
        // Enhanced opacity calculation with better visibility
        const baseOpacity = Math.max(0.3, Math.min(0.9, location.intensity / maxIntensity));
        const centerOpacity = baseOpacity * 0.8; // More visible base opacity
        const edgeOpacity = centerOpacity * 0.6; // Better edge visibility
        
        const circleKey = `${location.lat}-${location.lng}-${index}`;
        
        return (
          <Circle
            key={`${circleKey}-${pointSizeMultiplier}`}
            center={[location.lat, location.lng]}
            radius={radius}
            pathOptions={{
              fillColor: location.dominantOptionColor,
              color: location.dominantOptionColor, // Use same color as fill for subtle border
              weight: 0, // No border weight to preserve color significance
              opacity: 0, // No border opacity
              fillOpacity: centerOpacity,
            }}
          />
        );
      })}
    </>
  );
}

export default function VoteHeatmap({ pollNumber, selectedDate, onProgressUpdate, pollData, filter, focusCoordinates }: VoteHeatmapProps) {
  const { t } = useTranslation();
  const [locations, setLocations] = useState<SentimentLocation[]>([]);
  const [options, setOptions] = useState<PollOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [hasMoreData, setHasMoreData] = useState(false);
  const [totalUniqueVoters, setTotalUniqueVoters] = useState(0);
  const [clusterSize, setClusterSize] = useState(0.1);
  const [center, setCenter] = useState<[number, number]>([20, 0]); // Default world center
  const [zoom, setZoom] = useState(2); // Default world zoom
  const [isMapReady, setIsMapReady] = useState(false); // Track if map is ready to display
  const [mapType, setMapType] = useState<'plain' | 'satellite' | 'terrain' | 'light'>('light'); // Default to light for heatmaps
  const [mapKey, setMapKey] = useState(0); // Force re-render when map type changes
  const [mapError, setMapError] = useState<string | null>(null);
  const [useFallback, setUseFallback] = useState(false);
  const [pointSizeMultiplier, setPointSizeMultiplier] = useState(2.0); // Default size multiplier (more visible)
  const [useMapbox, setUseMapbox] = useState(true); // Track if using Mapbox
  
  // Debug logging for point size changes
  useEffect(() => {
  }, [pointSizeMultiplier]);
  
  // Use ref to prevent multiple simultaneous loads
  const isLoadingRef = useRef(false);
  const hasLoadedRef = useRef(false);

  // Initialize map immediately and validate Mapbox
  useEffect(() => {
    setIsMapReady(true);
    const isMapboxValid = validateMapboxConfig();
    setUseMapbox(isMapboxValid);
    
    if (!isMapboxValid) {
      console.warn('Mapbox not configured, falling back to OpenStreetMap');
    }
  }, []);

  // Handle map tile loading errors
  const handleMapError = useCallback(() => {
    console.warn('Map tiles failed to load, trying fallback...');
    setMapError('Map tiles are loading slowly. Please wait...');
    
    // Try fallback after a short delay
    setTimeout(() => {
      if (!useFallback) {
        setUseFallback(true);
        setMapKey(prev => prev + 1); // Force map re-render with fallback
        setMapError('Switching to backup map server...');
        
        // Clear error after fallback loads
        setTimeout(() => {
          setMapError(null);
        }, 2000);
      } else {
        setMapError('Map service temporarily unavailable. Please try again later.');
      }
    }, 2000);
  }, [useFallback]);

  // Reset fallback when map type changes
  useEffect(() => {
    setUseFallback(false);
  }, [mapType]);

  // Fetch poll options and basic data immediately for legend display
  const fetchPollData = useCallback(async () => {
    if (!pollNumber || pollNumber === 'all') return;
    
    try {
      const response = await fetch(`/api/public/polls/${pollNumber}`);
      if (response.ok) {
        const pollData = await response.json();
        setOptions(pollData.options || []);
        setTotalUniqueVoters(pollData.uniqueVoters || pollData.totalVotes || 0);
      }
    } catch (error) {
      console.error('Error fetching poll data:', error);
    }
  }, [pollNumber]);

  // Fetch poll data immediately when component mounts
  useEffect(() => {
    fetchPollData();
  }, [fetchPollData]);

  // Reset loaded state when filter changes to force re-fetch
  useEffect(() => {
    hasLoadedRef.current = false;
    setLocations([]); // Clear existing locations
    setProgress(0);
    setHasMoreData(false);
    
    // Trigger immediate re-fetch for the current date/filter combination
    if (pollNumber && pollNumber !== 'all') {
      // Use setTimeout to ensure state updates complete before fetching
      setTimeout(() => {
        loadAllBatches();
      }, 100);
    }
  }, [filter, pollNumber]);

  // Automatic batch loading - loads all data progressively
  const loadAllBatches = useCallback(async () => {
    if (!pollNumber || pollNumber === 'all') return;
    
    // Prevent multiple simultaneous loads using ref
    if (isLoadingRef.current) {
      return;
    }
    
    // If we've already loaded data for this poll/date/filter combination, don't reload
    const dataKey = `${pollNumber}-${selectedDate?.toISOString() || 'all'}-${filter || 'glo_bal'}`;
    if (hasLoadedRef.current && locations.length > 0) {
      return;
    }
    
    try {
        isLoadingRef.current = true;
        setLoading(true);
      setError(null);
      setLocations([]); // Clear existing locations
      setProgress(0);
      

      
      let offset = 0;
      let allLocations: SentimentLocation[] = [];
      let hasMore = true;
      while (hasMore) {
      const params = new URLSearchParams({
        batchSize: '1000',
        offset: offset.toString(),
        fullLoad: 'false',
        zoom: zoom.toString(),
      });

      // Add filter parameter if provided
      if (filter && filter !== 'glo_bal') {
        params.append('filter', filter);
      }

      // If selectedDate is null (TimeBar at 100%), use today's date
      const dateToUse = selectedDate || new Date();
      params.append('date', dateToUse.toISOString());

      const response = await fetch(`/api/public/polls/${pollNumber}/heat-map?${params}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Heatmap API error:', response.status, errorText);
        
        // Handle specific error cases
        if (response.status === 500) {
          throw new Error('Heatmap data temporarily unavailable. Please try again later.');
        } else if (response.status === 404) {
          throw new Error('Heatmap data not found for this poll.');
        } else {
          throw new Error(`Failed to load heatmap data (${response.status})`);
        }
      }

      const data = await response.json();
      const locationData = data.heatMapData || [];
        // Add new locations to the collection (but don't update state yet)
        allLocations = [...allLocations, ...locationData];
        
        // Update progress
        const newProgress = Math.min(95, (allLocations.length / Math.max(1, data.totalUniqueVoters || 1000)) * 100);
        setProgress(newProgress);
        
        // Update metadata (but don't override poll options if already set)
        if (data.options && data.options.length > 0) {
          setOptions(data.options);
        }
        setHasMoreData(data.hasMoreData || false);
        setTotalUniqueVoters(data.totalUniqueVoters || 0);
        setClusterSize(data.clusterSize || 0.1);

        // Check if we have more data to load
        hasMore = data.hasMoreData && locationData.length > 0;
        offset += locationData.length;
        
        // Small delay to prevent overwhelming the server
        if (hasMore) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }
      
      // Set all locations at once after all batches are loaded
      setLocations(allLocations);
      hasLoadedRef.current = true;
      
      // Final progress update
      setProgress(100);
      // Calculate center and zoom for the complete dataset
      if (allLocations.length > 0) {
        const lats = allLocations.map((loc: SentimentLocation) => loc.lat);
        const lngs = allLocations.map((loc: SentimentLocation) => loc.lng);
        
        const minLat = Math.min(...lats);
        const maxLat = Math.max(...lats);
        const minLng = Math.min(...lngs);
        const maxLng = Math.max(...lngs);
        
        const latSpan = maxLat - minLat;
        const lngSpan = maxLng - minLng;
        
        // Find the location with the highest intensity
        const highestIntensityLocation = allLocations.reduce((max, loc) => 
          loc.intensity > max.intensity ? loc : max, allLocations[0]
        );
        
        let centerLat, centerLng;
        let initialZoom = zoom;
        
        if (latSpan > 50 || lngSpan > 50) {
          centerLat = highestIntensityLocation.lat;
          centerLng = highestIntensityLocation.lng;
          initialZoom = 6;
        } else {
          centerLat = highestIntensityLocation.lat;
          centerLng = highestIntensityLocation.lng;
          initialZoom = 8;
        }
        
          setCenter([centerLat, centerLng]);
          setZoom(initialZoom);
        }
        
    } catch (error) {
      console.error('Error in automatic batch loading:', error);
      setError(error instanceof Error ? error.message : 'Failed to load heatmap data');
    } finally {
      isLoadingRef.current = false;
      setLoading(false);
    }
  }, [pollNumber, selectedDate, pollData]);

  // Load data when component mounts or dependencies change
  useEffect(() => {
    // Reset loaded state when dependencies change
    hasLoadedRef.current = false;
    
    // Load data
    loadAllBatches();
  }, [pollNumber, selectedDate]);

  // Handle focus coordinates
  useEffect(() => {
    if (focusCoordinates) {
      setCenter(focusCoordinates);
      setZoom(6); // Zoom in on the focused location
    }
  }, [focusCoordinates]);

  // Update parent component with progress data
  useEffect(() => {
    if (onProgressUpdate) {
      onProgressUpdate({
        progress,
        hasMoreData,
        totalUniqueVoters,
        clusterSize,
        zoom,
        loading,
        loadingMore
      });
    }
  }, [progress, hasMoreData, totalUniqueVoters, clusterSize, zoom, loading, loadingMore, onProgressUpdate]);

  const handleMapTypeChange = (newMapType: 'plain' | 'satellite' | 'terrain') => {
    setMapType(newMapType);
    setMapKey(prev => prev + 1); // Force re-render
  };

  const selectedMapType = MAP_TYPES[mapType];

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center p-8">
        <p className="text-destructive mb-2">{error}</p>
        <button 
          onClick={() => loadAllBatches()}
          className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[600px] rounded-lg overflow-hidden border">
      {/* Map Type Selector - Smaller and moved to top right */}
      <div className="absolute top-2 right-2 z-[1000] bg-white/90 backdrop-blur-sm rounded-md shadow-sm p-1">
        <div className="flex gap-1">
          {Object.entries(MAP_TYPES).map(([key, config]) => (
            <button
              key={key}
              onClick={() => handleMapTypeChange(key as 'plain' | 'satellite' | 'terrain')}
              className={`px-2 py-1 text-xs rounded ${
                mapType === key
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              title={config.name}
            >
              {key === 'plain' ? 'Map' : key === 'satellite' ? 'Sat' : 'Terrain'}
            </button>
          ))}
        </div>
      </div>

      {/* Enhanced Point Size Controls - Bottom right, below legend */}
      <div className="absolute bottom-6 right-4 z-[1000] bg-white/95 backdrop-blur-sm rounded-lg shadow-lg border border-gray-200">
        <div className="flex flex-col p-2">
          <div className="text-xs font-medium text-gray-700 mb-1 text-center">Point Size</div>
          <button
            onClick={() => setPointSizeMultiplier(prev => Math.min(5.0, prev + 0.5))}
            className="w-8 h-8 flex items-center justify-center text-gray-700 hover:bg-blue-100 hover:text-blue-600 border-b border-gray-200 rounded-t-md transition-colors"
            title="Increase point size"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </button>
          <div className="px-2 py-1 text-xs text-center text-gray-600 bg-gray-50 border-b border-gray-200">
            {pointSizeMultiplier === 2.0 ? 'Normal' : 
             pointSizeMultiplier < 2.0 ? `Small (${pointSizeMultiplier.toFixed(1)}x)` :
             `Large (${pointSizeMultiplier.toFixed(1)}x)`}
          </div>
          <button
            onClick={() => setPointSizeMultiplier(prev => Math.max(0.5, prev - 0.5))}
            className="w-8 h-8 flex items-center justify-center text-gray-700 hover:bg-blue-100 hover:text-blue-600 rounded-b-md transition-colors"
            title="Decrease point size"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
          </button>
        </div>
      </div>

      {/* Show map immediately, even if no data yet */}
      <MapContainer
        key={mapKey} // Force re-render when map type changes
        center={center}
        zoom={zoom}
        className="w-full h-full"
        zoomControl={true}
        scrollWheelZoom={true}
        doubleClickZoom={true}
        dragging={true}
        touchZoom={true}
        keyboard={true}
      >
        <TileLayer
          url={useFallback || !useMapbox ? MAP_TYPES[mapType].fallback : selectedMapType.url}
          attribution={selectedMapType.attribution}
          eventHandlers={{
            tileerror: handleMapError,
            tileloadstart: () => setMapError(null)
          }}
        />
        
        {/* Show sentiment heatmap if we have data */}
        {locations.length > 0 && (
          <MapController 
            key={`map-${pointSizeMultiplier}`}
            locations={locations} 
            pollOptions={options.map(opt => ({ option: opt.text, color: opt.color }))} 
            selectedDate={selectedDate}
            pointSizeMultiplier={pointSizeMultiplier}
          />
        )}
      </MapContainer>

      {/* Map Error Message */}
      {mapError && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-[1000]">
          <div className="bg-white p-4 rounded-lg shadow-lg max-w-sm text-center">
            <div className="text-yellow-600 mb-2">
              <svg className="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Map Loading Issue</h3>
            <p className="text-gray-600 mb-4">{mapError}</p>
            <button
              onClick={() => {
                setMapError(null);
                setMapKey(prev => prev + 1); // Force map re-render
              }}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
            >
              Retry
            </button>
            </div>
          </div>
        )}
        
      {/* Subtle Progress Indicator - Moved above legend */}
      {loading && progress < 100 && (
        <div className="absolute bottom-40 left-4 z-[1000] bg-white/90 backdrop-blur-sm rounded-md shadow-sm p-2">
            <div className="flex items-center gap-2">
            <div className="w-4 h-4">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
            </div>
            <div className="text-xs text-gray-700">
              Loading data... {Math.round(progress)}%
            </div>
          </div>
          <div className="mt-1 w-24 h-1 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-500 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
            </div>
          </div>
        )}

      {/* Legend - Show immediately when we have poll options */}
      {options.length > 0 && (
        <div className="absolute bottom-2 left-4 z-[1000] bg-gray-800/95 backdrop-blur-sm rounded-lg shadow-lg p-3 max-w-xs border border-gray-600">
          <div className="text-sm font-medium mb-2 text-white">{t('heatMap.pollOptions')}:</div>
          <div className="space-y-1">
            {options.map((option) => (
              <div key={option.id || `option-${option.text}`} className="flex items-center gap-2 text-xs">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: option.color }}
                />
                <span className="text-gray-200">{option.text}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
} 